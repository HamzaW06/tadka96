import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { rateLimit, getClientIp } from '@/lib/rate-limit'

const schema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email address').max(200),
  source: z.string().max(40).optional().default('footer'),
  website: z.string().max(500).optional(),
})

export async function POST(req: NextRequest) {
  if (!(await rateLimit(`signup:${getClientIp(req)}`, 5, 60 * 60 * 1000))) {
    return NextResponse.json({ error: 'Too many requests. Try again later.' }, { status: 429 })
  }
  try {
    const parsed = schema.safeParse(await req.json())
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid email' }, { status: 400 })
    }
    if (parsed.data.website) return NextResponse.json({ success: true })
    await prisma.emailSignup.upsert({
      where: { email: parsed.data.email },
      update: {},
      create: { email: parsed.data.email, source: parsed.data.source },
    })
    return NextResponse.json({ success: true })
  } catch (err) {
    if (err instanceof SyntaxError) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    // The same address signing up twice at the same moment: they're subscribed either way.
    if ((err as { code?: string }).code === 'P2002') return NextResponse.json({ success: true })
    console.error('POST /api/email-signup error:', err)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
