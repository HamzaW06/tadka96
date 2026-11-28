import type { NextAuthConfig } from 'next-auth'

// Edge-safe Auth.js config shared by middleware and the full server config.
// Must not import Prisma, bcrypt or other Node-only modules.
export const authConfig = {
  // Required on any host other than Vercel (Replit, Render, a VPS, localhost
  // production builds…). Without it Auth.js rejects every request with
  // "UntrustedHost" and the admin panel loops between /admin and /admin/login.
  trustHost: true,
  secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET,
  pages: { signIn: '/admin/login' },
  session: { strategy: 'jwt', maxAge: 12 * 60 * 60 },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) token.id = user.id
      return token
    },
    async session({ session, token }) {
      if (session.user && token.id) session.user.id = token.id as string
      return session
    },
  },
} satisfies NextAuthConfig
