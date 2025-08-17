import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const buf = await req.arrayBuffer();
  const sig = (await headers()).get("stripe-signature")!;
  let event;
  try {
    event = stripe.webhooks.constructEvent(
      Buffer.from(buf),
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook error: ${err.message}` }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const s = event.data.object as any;
    const bookingId = s.metadata?.bookingId as string | undefined;
    if (bookingId) {
      await prisma.booking.update({
        where: { id: bookingId },
        data: { status: "CONFIRMED", paymentIntentId: s.payment_intent as string },
      });
    }
  }
  if (event.type === "checkout.session.expired") {
    const s = event.data.object as any;
    const bookingId = s.metadata?.bookingId as string | undefined;
    if (bookingId) {
      await prisma.booking.update({
        where: { id: bookingId },
        data: { status: "CANCELED" },
      });
    }
  }

  return NextResponse.json({ received: true });
}
