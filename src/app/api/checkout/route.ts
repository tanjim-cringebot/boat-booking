import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  boatId: z.string().cuid(),
  start: z.string().datetime(),
  end: z.string().datetime(),
  guests: z.number().int().positive(),
});

function overlaps(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date) {
  return aStart < bEnd && bStart < aEnd;
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid" }, { status: 400 });

  const { boatId, start, end, guests } = parsed.data;
  const s = new Date(start), e = new Date(end);
  if (e <= s) return NextResponse.json({ error: "Bad dates" }, { status: 400 });

  const boat = await prisma.boat.findUnique({ where: { id: boatId } });
  if (!boat) return NextResponse.json({ error: "Boat not found" }, { status: 404 });
  if (guests > boat.capacity) return NextResponse.json({ error: "Over capacity" }, { status: 400 });

  // availability check
  const existing = await prisma.booking.findMany({
    where: { boatId, status: { in: ["PENDING", "CONFIRMED"] } },
  });
  const clash = existing.some(b => overlaps(s, e, b.start, b.end));
  if (clash) return NextResponse.json({ error: "Not available" }, { status: 409 });

  // price calc (ceil hours)
  const hours = Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60));
  const total = hours * boat.pricePerHour;

  // create a *pending* booking before redirecting to Stripe
  const pending = await prisma.booking.create({
    data: {
      userId: session.user.id,
      boatId,
      start: s,
      end: e,
      guests,
      totalAmount: total,
      status: "PENDING",
    },
  });

  const checkout = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",      // change to "bdt" if you’ve enabled it in Stripe
          unit_amount: total,
          product_data: {
            name: `${boat.name} (${hours} hour${hours>1?"s":""})`,
            description: `${boat.location} • ${guests} guest(s)`,
          },
        },
      },
    ],
    metadata: { bookingId: pending.id, boatId: boat.id },
    success_url: `${process.env.AUTH_URL}/booking/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.AUTH_URL}/booking/cancel`,
  });

  await prisma.booking.update({
    where: { id: pending.id },
    data: { stripeSessionId: checkout.id },
  });

  return NextResponse.json({ url: checkout.url });
}
