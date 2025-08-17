import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export default async function BoatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const boat = await prisma.boat.findUnique({ where: { id }, include: { images: true } });
  if (!boat) return <div className="p-6">Boat not found.</div>;

  return (
    <main className="max-w-4xl mx-auto p-6 space-y-6">
      <img src={boat.images?.[0]?.url || "/placeholder.jpg"} alt={boat.name} className="w-full h-80 object-cover rounded" />
      <h1 className="text-3xl font-bold">{boat.name}</h1>
      <p className="opacity-80">{boat.location} • Capacity {boat.capacity}</p>
      <p>{boat.description}</p>
      <BookingForm boatId={boat.id} pricePerHour={boat.pricePerHour} />
    </main>
  );
}

function BookingForm({ boatId, pricePerHour }: { boatId: string; pricePerHour: number }) {
  async function createCheckout(formData: FormData) {
    "use server";
    const start = formData.get("start");
    const end = formData.get("end");
    const guests = Number(formData.get("guests"));
    const res = await fetch(`${process.env.AUTH_URL}/api/checkout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ boatId, start, end, guests }),
      cache: "no-store",
    });
    if (!res.ok) throw new Error("Checkout failed");
    const data = await res.json();
    redirect(data.url);
  }

  return (
    <form action={createCheckout} className="border rounded p-4 space-y-3">
      <label className="block">Start
        <input type="datetime-local" name="start" className="border rounded px-2 py-1 w-full" required />
      </label>
      <label className="block">End
        <input type="datetime-local" name="end" className="border rounded px-2 py-1 w-full" required />
      </label>
      <label className="block">Guests
        <input type="number" min={1} name="guests" className="border rounded px-2 py-1 w-full" required />
      </label>
      <p className="text-sm opacity-80">Rate: ${(pricePerHour/100).toFixed(2)} per hour</p>
      <button className="border rounded px-4 py-2">Book & Pay</button>
    </form>
  );
}
