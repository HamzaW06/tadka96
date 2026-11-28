// Simple in-memory fixed-window limiter. Good enough for a single server
// instance; on serverless each instance keeps its own window.
const buckets = new Map<string, { count: number; reset: number }>()
let lastSweep = Date.now()

function sweepExpired(now: number) {
  const expired: string[] = []
  buckets.forEach((v, k) => {
    if (now > v.reset) expired.push(k)
  })
  expired.forEach((k) => buckets.delete(k))
  lastSweep = now
}

export function rateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now()
  if (now - lastSweep > 60_000) sweepExpired(now)
  const record = buckets.get(key)
  if (!record || now > record.reset) {
    buckets.set(key, { count: 1, reset: now + windowMs })
    return true
  }
  if (record.count >= maxRequests) return false
  record.count++
  return true
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  return forwarded?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown'
}
