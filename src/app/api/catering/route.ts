import { NextRequest, NextResponse, after } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cateringSchema } from '@/lib/validations'
import { rateLimit, getClientIp } from '@/lib/rate-limit'
import { notifyNewSubmission } from '@/lib/notify'
import { getSettings } from '@/lib/settings'

export async function POST(request: NextRequest) {
  if (!(await rateLimit(`catering:${getClientIp(request)}`, 5, 60 * 60 * 1000))) {
    return NextResponse.json({ error: 'Too many submissions. Please try again later or give us a call.' }, { status: 429 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const parsed = cateringSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid input' }, { status: 400 })
  }
  const d = parsed.data
  if (d.website) return NextResponse.json({ success: true }, { status: 201 })

  const message = [
    d.dietaryNotes ? `Dietary needs: ${d.dietaryNotes}` : null,
    d.message ? d.message : null,
  ]
    .filter(Boolean)
    .join('\n\n') || '(No additional notes)'

  try {
    const record = await prisma.contactSubmission.create({
      data: {
        type: 'catering',
        name: d.name,
        email: d.email,
        phone: d.phone,
        subject: `${d.eventType} · ${d.guestCount} guests${d.eventDate ? ` · ${d.eventDate}` : ""}`,
        message,
        eventType: d.eventType,
        eventDate: d.eventDate || null,
        guestCount: d.guestCount,
        venue: d.venue || null,
      },
    })
    after(async () => {
      const settings = await getSettings()
      await notifyNewSubmission(record, settings.notificationEmail)
    })
    return NextResponse.json({ success: true }, { status: 201 })
  } catch (error) {
    console.error('POST /api/catering error:', error)
    return NextResponse.json({ error: 'Sorry — we could not send your inquiry. Please call us instead.' }, { status: 500 })
  }
}
