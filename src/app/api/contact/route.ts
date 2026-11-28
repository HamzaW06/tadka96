import { NextRequest, NextResponse, after } from 'next/server'
import { prisma } from '@/lib/prisma'
import { contactSchema } from '@/lib/validations'
import { rateLimit, getClientIp } from '@/lib/rate-limit'
import { notifyNewSubmission } from '@/lib/notify'
import { getSettings } from '@/lib/settings'

export async function POST(request: NextRequest) {
  // 5 submissions per hour per IP
  if (!(await rateLimit(`contact:${getClientIp(request)}`, 5, 60 * 60 * 1000))) {
    return NextResponse.json({ error: 'Too many submissions. Please try again later or give us a call.' }, { status: 429 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const parsed = contactSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid input' }, { status: 400 })
  }
  // Honeypot filled in → almost certainly a bot. Pretend success.
  if (parsed.data.website) return NextResponse.json({ success: true }, { status: 201 })

  const { name, email, phone, subject, message } = parsed.data
  try {
    const record = await prisma.contactSubmission.create({
      data: { type: 'general', name, email, phone: phone || null, subject, message },
    })
    after(async () => {
      const settings = await getSettings()
      await notifyNewSubmission(record, settings.notificationEmail)
    })
    return NextResponse.json({ success: true }, { status: 201 })
  } catch (error) {
    console.error('POST /api/contact error:', error)
    return NextResponse.json({ error: 'Sorry — we could not send your message. Please call us instead.' }, { status: 500 })
  }
}
