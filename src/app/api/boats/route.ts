import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";

export async function GET() {
  const boats = await prisma.boat.findMany({ include: { images: true } });
  return NextResponse.json(boats);
}

const schema = z.object({
  name: z.string().min(2),
  description: z.string().min(10),
  location: z.string().min(2),
  capacity: z.number().int().positive(),
  pricePerHour: z.number().int().positive(),
  images: z.array(z.string().url()).default([]),
});

export async function POST(req: Request) {
  const session = await auth();
  // @ts-ignore
  if (!session?.user || session.user.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid" }, { status: 400 });

  const { images, ...data } = parsed.data;
  const boat = await prisma.boat.create({
    data: { ...data, images: { create: images.map(url => ({ url })) } },
  });
  return NextResponse.json(boat, { status: 201 });
}
