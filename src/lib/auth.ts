import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import crypto from "node:crypto";

export function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
}

export function verifyPassword(password: string, storedHashWithSalt: string): boolean {
  const parts = storedHashWithSalt.split(":");
  if (parts.length !== 2) return false;
  const [salt, originalHash] = parts;
  const hash = hashPassword(password, salt);
  return hash === originalHash;
}

export function createPasswordHash(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = hashPassword(password, salt);
  return `${salt}:${hash}`;
}

export const authOptions: NextAuthOptions = {
  // No fallback: signing sessions with a committed string would let anyone
  // forge admin cookies. Crash instead of silently weakening auth.
  secret: (() => {
    const secret = process.env.NEXTAUTH_SECRET;
    if (!secret) {
      throw new Error(
        "NEXTAUTH_SECRET is not set. Add a random 64-char hex value (openssl rand -hex 32) to the environment."
      );
    }
    return secret;
  })(),
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Email & Password",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "you@gmail.com" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required.");
        }

        const email = credentials.email.toLowerCase().trim();
        const adminEmails = (process.env.ADMIN_EMAIL || "")
          .toLowerCase()
          .split(",")
          .map((e) => e.trim())
          .filter(Boolean);
        const adminPassword = process.env.ADMIN_PASSWORD || "";

        // ── ADMIN CREDENTIALS LOGIN ────────────────────────────────────────
        if (adminEmails.includes(email) && adminPassword && credentials.password === adminPassword) {
          return {
            id: "admin",
            email,
            name: "Garden Author",
            image: null,
            role: "admin",
          };
        }

        throw new Error("Invalid admin email or password.");
      },
    }),
  ],

  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;
      return true;
    },

    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role || "member";
      }

      if (token.email) {
        const adminEmails = (process.env.ADMIN_EMAIL || "")
          .toLowerCase()
          .split(",")
          .map((e) => e.trim())
          .filter(Boolean);
        if (adminEmails.includes(token.email.toLowerCase())) {
          token.role = "admin";
        }
      }

      if (trigger === "update" && session?.name) {
        token.name = session.name;
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id as string;
        (session.user as any).role = (token.role as string) || "member";
      }
      return session;
    },
  },

  pages: {
    signIn: "/", // custom modal in-place
  },
};
