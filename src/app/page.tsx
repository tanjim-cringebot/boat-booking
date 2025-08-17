import Link from "next/link";

async function fetchBoats(q?: string) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || process.env.AUTH_URL || "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/boats`, { cache: "no-store" });
  const boats = await res.json();
  return boats.filter((b: any) =>
    q ? (b.location.toLowerCase().includes(q.toLowerCase()) || b.name.toLowerCase().includes(q.toLowerCase())) : true
  );
}

export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const params = await searchParams;
  const boats = await fetchBoats(params.q);
  return (
    <main className="max-w-5xl mx-auto p-6 space-y-8">
      <section className="space-y-4">
        <h1 className="text-3xl font-bold">Find a tour boat</h1>
        <form className="flex gap-2">
          <input name="q" placeholder="Search by location or name" className="border rounded px-3 py-2 flex-1" defaultValue={params.q ?? ""}/>
          <button className="border rounded px-4">Search</button>
        </form>
      </section>

      <ul className="grid md:grid-cols-2 gap-6">
        {boats.map((b: any) => (
          <li key={b.id} className="border rounded overflow-hidden">
            <img src={b.images?.[0]?.url || "/placeholder.jpg"} alt={b.name} className="w-full h-48 object-cover" />
            <div className="p-4 space-y-2">
              <h3 className="text-xl font-semibold">{b.name}</h3>
              <p className="text-sm opacity-80">{b.location} • Up to {b.capacity} people</p>
              <p className="font-medium">${(b.pricePerHour/100).toFixed(2)}/hour</p>
              <Link href={`/boats/${b.id}`} className="inline-block mt-2 border px-3 py-1 rounded">View</Link>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
