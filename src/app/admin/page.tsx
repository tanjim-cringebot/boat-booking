import { auth } from "@/lib/auth";

export default async function Admin() {
  const session = await auth();
  // @ts-ignore
  if (!session?.user || session.user.role !== "ADMIN") return <div className="p-6">Admins only.</div>;

  async function addBoat(formData: FormData) {
    "use server";
    const payload = {
      name: formData.get("name"),
      description: formData.get("description"),
      location: formData.get("location"),
      capacity: Number(formData.get("capacity")),
      pricePerHour: Number(formData.get("pricePerHour")),
      images: String(formData.get("images") || "")
        .split(",")
        .map(s => s.trim())
        .filter(Boolean),
    };
    const res = await fetch(`${process.env.AUTH_URL}/api/boats`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    if (!res.ok) throw new Error("Failed to add boat");
  }

  return (
    <main className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Add a Boat</h1>
      <form action={addBoat} className="grid gap-3">
        <input name="name" placeholder="Name" className="border rounded px-2 py-1" required/>
        <input name="location" placeholder="Location" className="border rounded px-2 py-1" required/>
        <input name="capacity" type="number" placeholder="Capacity" className="border rounded px-2 py-1" required/>
        <input name="pricePerHour" type="number" placeholder="Price per hour (cents)" className="border rounded px-2 py-1" required/>
        <textarea name="description" placeholder="Description" className="border rounded px-2 py-1" required/>
        <input name="images" placeholder="Image URLs (comma-separated)" className="border rounded px-2 py-1"/>
        <button className="border rounded px-3 py-2">Save</button>
      </form>
    </main>
  );
}
