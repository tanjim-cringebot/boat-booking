import "./globals.css";
import Link from "next/link";
import { auth, signIn, signOut } from "@/lib/auth";

export const metadata = { title: "Boat Booking", description: "Book tour boats with ease" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  return (
    <html lang="en">
      <body className="min-h-screen">
        <header className="border-b">
          <nav className="max-w-5xl mx-auto flex items-center justify-between p-4">
            <Link href="/" className="font-bold">BoatBooking</Link>
            <div className="flex items-center gap-3">
              <Link href="/dashboard">Dashboard</Link>
              <Link href="/admin">Admin</Link>
              {session?.user ? (
                <form action={async () => { "use server"; await signOut(); }}>
                  <button className="border rounded px-3 py-1">Sign out</button>
                </form>
              ) : (
                <form action={async () => { "use server"; await signIn(); }}>
                  <button className="border rounded px-3 py-1">Sign in</button>
                </form>
              )}
            </div>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}