import NextAuth from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { rateLimit, clearRateLimit, releaseRateLimit, getClientIp } from '@/lib/rate-limit'
import { authConfig } from '@/lib/auth.config'

const LOGIN_WINDOW_MS = 15 * 60 * 1000
// Password checks are deliberately slow (~0.3 s of CPU each). At most 2 run at once and up to
// 16 more wait their turn (5 s max), so a flood of sign-in attempts can't starve the rest of
// the site while a few people signing in at the same moment still get through.
const MAX_PASSWORD_CHECKS = 2
const MAX_WAITING = 16
let passwordChecks = 0
const waitingForCheck: Array<() => void> = []

function acquirePasswordCheck(): Promise<boolean> {
  if (passwordChecks < MAX_PASSWORD_CHECKS) {
    passwordChecks++
    return Promise.resolve(true)
  }
  if (waitingForCheck.length >= MAX_WAITING) return Promise.resolve(false)
  return new Promise((resolve) => {
    const start = () => {
      clearTimeout(timer)
      passwordChecks++
      resolve(true)
    }
    const timer = setTimeout(() => {
      waitingForCheck.splice(waitingForCheck.indexOf(start), 1)
      resolve(false)
    }, 5000)
    waitingForCheck.push(start)
  })
}

function releasePasswordCheck() {
  passwordChecks--
  waitingForCheck.shift()?.()
}

// A bcrypt hash of random bytes (not a password). Checking against it makes a sign-in for an
// unknown email take as long as a real one, so timing doesn't reveal which emails exist.
const DUMMY_HASH = '$2a$12$.lwMVon60GsKYI3YpC6W4e0AQm8gE2192eSkNctgrF5b3O4QvW.eK'

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials, request) {
        const email = String(credentials?.email ?? '').toLowerCase().trim()
        const password = String(credentials?.password ?? '')
        if (!email || !password) return null

        // Failed sign-ins are limited three ways, per 15 minutes (successful ones don't count):
        // 20 per device whatever email it tries; 10 per device for one email, so a stranger
        // guessing can't lock the owner out of their own phone; and 100 per email across all
        // devices, to slow guessing spread over many machines.
        const ip = request ? getClientIp(request) : 'unknown'
        const ipKey = `login-ip:${ip}`
        const deviceKey = `login:${email}:${ip}`
        const accountKey = `login:${email}`
        if (
          !(await rateLimit(ipKey, 20, LOGIN_WINDOW_MS)) ||
          !(await rateLimit(deviceKey, 10, LOGIN_WINDOW_MS)) ||
          !(await rateLimit(accountKey, 100, LOGIN_WINDOW_MS))
        ) {
          return null
        }
        if (!(await acquirePasswordCheck())) return null
        try {
          const user = await prisma.user.findUnique({ where: { email } })
          if (!user) {
            // Spend similar time as a real check to avoid user enumeration
            await bcrypt.compare(password, DUMMY_HASH)
            return null
          }
          const isValid = await bcrypt.compare(password, user.password)
          if (!isValid) return null
          await Promise.all([releaseRateLimit(ipKey), clearRateLimit(deviceKey), releaseRateLimit(accountKey)])
          return { id: user.id, email: user.email, name: user.name }
        } finally {
          releasePasswordCheck()
        }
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
