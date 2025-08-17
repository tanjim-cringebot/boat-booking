import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const b1 = await prisma.boat.create({
    data: {
      name: "Bay Breeze 28",
      description: "Cozy cruiser for small groups.",
      location: "Cox's Bazar",
      capacity: 8,
      pricePerHour: 5000,
      images: { create: [{ url: "/boats/bay-breeze.jpg" }] }
    },
  });
  const b2 = await prisma.boat.create({
    data: {
      name: "Sundarbans Explorer",
      description: "Spacious tour boat for mangrove trips.",
      location: "Khulna",
      capacity: 20,
      pricePerHour: 12000,
      images: { create: [{ url: "/boats/sundarbans.jpg" }] }
    },
  });
  console.log({ b1, b2 });
}
main().finally(() => prisma.$disconnect());
