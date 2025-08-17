import NextAuth, { getServerSession, type NextAuthOptions, type DefaultSession } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcrypt";
import { redirect } from "next/navigation";

declare module "next-auth" {
  interface Session extends DefaultSession {
    user: {
      id: string;
      role?: "USER" | "ADMIN";
    } & DefaultSession["user"];
  }
  interface User {
    role?: "USER" | "ADMIN";
  }
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  providers: [
    // Enable later by adding GOOGLE_ID/SECRET in .env
    ...(process.env.GOOGLE_ID && process.env.GOOGLE_SECRET 
      ? [Google({
          clientId: process.env.GOOGLE_ID,
          clientSecret: process.env.GOOGLE_SECRET,
        })]
      : []
    ),
    Credentials({
      name: "Credentials",
      credentials: { email: {}, password: {} },
      async authorize(creds) {
        const email = (creds?.email as string)?.toLowerCase();
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user?.passwordHash) return null;
        const ok = await bcrypt.compare(String(creds?.password), user.passwordHash);
        return ok ? user : null;
      },
    }),
  ],
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user) {
        token.role = (user as any).role ?? "USER";
      }
      return token;
    },
    session: async ({ session, token }) => {
      if (session.user && token.sub) {
        session.user.id = token.sub;
        // @ts-ignore
        session.user.role = token.role ?? "USER";
      }
      return session;
    },
  },
  secret: process.env.AUTH_SECRET,
};

export const auth = () => getServerSession(authOptions);

// Server-action friendly fallbacks for v4
export async function signIn() {
  "use server";
  redirect("/api/auth/signin");
}

export async function signOut() {
  "use server";
  redirect("/api/auth/signout");
}
