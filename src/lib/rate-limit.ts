import { createHmac } from 'node:crypto'
import { prisma } from '@/lib/prisma'

// Rate-limit counters live in the database so every server instance shares them.
// (On Vercel, back-to-back requests often land on different instances, so counters
// kept in memory would only limit each instance separately.) Keys are hashed, so no
// IP addresses or emails are stored, and rows expire on their own.

const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || 'tadka96-rate-limit'
const hashKey = (key: string) => createHmac('sha256', secret).update(key).digest('base64url')

/**
 * Counts one attempt for `key` and returns true while there have been at most
 * `maxRequests` attempts in the current `windowMs` window. If the database can't be
 * reached the request is allowed: it would fail anyway, and a limiter outage must
 * never lock everyone out.
 */
export async function rateLimit(key: string, maxRequests: number, windowMs: number): Promise<boolean> {
  try {
    const rows = await prisma.$queryRaw<{ count: number }[]>`
      INSERT INTO "RateLimit" ("key", "count", "resetAt")
      VALUES (${hashKey(key)}, 1, now() + ${windowMs}::integer * interval '1 millisecond')
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE WHEN "RateLimit"."resetAt" <= now() THEN 1 ELSE "RateLimit"."count" + 1 END,
        "resetAt" = CASE WHEN "RateLimit"."resetAt" <= now() THEN EXCLUDED."resetAt" ELSE "RateLimit"."resetAt" END
      RETURNING "count"`
    // Now and then, clear out windows that ended more than a day ago.
    if (Math.random() < 0.01) await prisma.$executeRaw`DELETE FROM "RateLimit" WHERE "resetAt" < now() - interval '1 day'`
    return Number(rows[0]?.count ?? 0) <= maxRequests
  } catch (error) {
    console.error('rateLimit: database unavailable, allowing request', error)
    return true
  }
}

/** Forget a key's attempts (e.g. after a successful sign-in). */
export async function clearRateLimit(key: string) {
  try {
    await prisma.$executeRaw`DELETE FROM "RateLimit" WHERE "key" = ${hashKey(key)}`
  } catch (error) {
    console.error('clearRateLimit failed', error)
  }
}

/** Give one attempt back to a key, so that request doesn't count against the limit. */
export async function releaseRateLimit(key: string) {
  try {
    await prisma.$executeRaw`UPDATE "RateLimit" SET "count" = GREATEST("count" - 1, 0) WHERE "key" = ${hashKey(key)}`
  } catch (error) {
    console.error('releaseRateLimit failed', error)
  }
}

export function getClientIp(request: Request): string {
  // On Vercel this header is set by the platform (a client can't fake it).
  const forwarded = request.headers.get('x-forwarded-for')
  return forwarded?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown'
}
