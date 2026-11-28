import NextAuth from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { rateLimit } from '@/lib/rate-limit'
import { authConfig } from '@/lib/auth.config'

let dummyHash: string | null = null
const getDummyHash = () => (dummyHash ??= bcrypt.hashSync('timing-equalizer-not-a-password', 12))

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const email = String(credentials?.email ?? '').toLowerCase().trim()
        const password = String(credentials?.password ?? '')
        if (!email || !password) return null

        // 10 attempts per 15 minutes per email address
        if (!rateLimit(`login:${email}`, 10, 15 * 60 * 1000)) return null

        const user = await prisma.user.findUnique({ where: { email } })
        if (!user) {
          // Spend similar time as a real check to avoid user enumeration
          await bcrypt.compare(password, getDummyHash())
          return null
        }
        const isValid = await bcrypt.compare(password, user.password)
        if (!isValid) return null
        return { id: user.id, email: user.email, name: user.name }
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user }) {
      if (user?.id) {
        token.id = user.id
        return token
      }
      // Revoke sessions for staff accounts that have been removed.
      if (token.id) {
        try {
          const exists = await prisma.user.findUnique({ where: { id: token.id as string }, select: { id: true } })
          if (!exists) return null
        } catch {
          // Database blip: keep the session rather than logging everyone out.
        }
      }
      return token
    },
  },
})
