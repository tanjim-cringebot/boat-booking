import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function Dashboard() {
  const session = await auth();
  if (!session?.user) return <div className="p-6">Please sign in.</div>;

  const bookings = await prisma.booking.findMany({
    where: { userId: session.user.id },
    include: { boat: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="max-w-4xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">My Bookings</h1>
      <ul className="space-y-3">
        {bookings.map(b => (
          <li key={b.id} className="border rounded p-3">
            <div className="font-medium">{b.boat.name}</div>
            <div className="text-sm opacity-80">{new Date(b.start).toLocaleString()} → {new Date(b.end).toLocaleString()}</div>
            <div className="text-sm">Status: {b.status}</div>
            <div className="text-sm">Paid: {(b.totalAmount/100).toFixed(2)}</div>
          </li>
        ))}
      </ul>
      <Link href="/" className="inline-block border px-3 py-1 rounded">Book more</Link>
    </main>
  );
}
