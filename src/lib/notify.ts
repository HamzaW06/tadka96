import 'server-only'

interface Submission {
  type: string
  name: string
  email: string
  phone?: string | null
  subject: string
  message: string
  eventType?: string | null
  eventDate?: string | null
  guestCount?: string | null
  venue?: string | null
}

/**
 * Emails the restaurant when a message or catering inquiry arrives.
 * Optional: only runs when RESEND_API_KEY is configured (https://resend.com).
 */
export async function notifyNewSubmission(sub: Submission, to: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey || !to) return

  const from = process.env.NOTIFY_FROM || 'Tadka 96 Website <onboarding@resend.dev>'
  const site = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '')
  const isCatering = sub.type === 'catering'
  const lines = [
    isCatering ? 'New catering inquiry from the website' : 'New message from the website',
    '',
    `Name:  ${sub.name}`,
    `Email: ${sub.email}`,
    sub.phone ? `Phone: ${sub.phone}` : null,
    isCatering
      ? `Event: ${sub.eventType || '-'} · ${sub.guestCount || '-'} guests · ${sub.eventDate || 'date TBD'}`
      : null,
    isCatering && sub.venue ? `Venue: ${sub.venue}` : null,
    '',
    sub.message,
    '',
    site ? `Open the inbox: ${site}/admin/inbox` : null,
    'Reply to this email to respond directly to the customer.',
  ].filter((l) => l !== null)

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: to
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        reply_to: sub.email,
        subject: isCatering ? `Catering inquiry: ${sub.name}` : `${sub.subject} — ${sub.name}`,
        text: lines.join('\n'),
      }),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) console.error('[notify] Resend error', res.status, await res.text())
  } catch (error) {
    console.error('[notify] Failed to send notification', error)
  }
}
