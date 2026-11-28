import Link from 'next/link'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { getSettings } from '@/lib/settings'
import { OpenStatusPanel } from '@/components/ui/OpenStatus'
import { groupWeekHours } from '@/lib/hours'

export const dynamic = 'force-dynamic'

// Passwords that older versions of the seed script created by default.
const LEGACY_DEFAULTS = ['Tadka96Admin!', 'changeme']
// Each check costs ~0.3 s of CPU, so remember the answer per password hash. Changing the
// password changes the hash, which is then checked again.
const defaultPasswordChecks = new Map<string, boolean>()
async function usesDefaultPassword(hash: string) {
  let result = defaultPasswordChecks.get(hash)
  if (result === undefined) {
    result = (await Promise.all(LEGACY_DEFAULTS.map((p) => bcrypt.compare(p, hash)))).some(Boolean)
    defaultPasswordChecks.set(hash, result)
  }
  return result
}

export default async function AdminDashboardPage() {
  const session = await auth()
  const [settings, unread, newCatering, soldOut, totalItems, activeSpecials, subscribers, recent, user] = await Promise.all([
    getSettings(),
    prisma.contactSubmission.count({ where: { isRead: false } }),
    prisma.contactSubmission.count({ where: { type: 'catering', status: 'new' } }),
    prisma.menuItem.findMany({ where: { isAvailable: false }, select: { id: true, name: true }, take: 8 }),
    prisma.menuItem.count(),
    prisma.special.count({ where: { isActive: true } }),
    prisma.emailSignup.count(),
    prisma.contactSubmission.findMany({ take: 5, orderBy: { createdAt: 'desc' } }),
    session?.user?.id ? prisma.user.findUnique({ where: { id: session.user.id } }) : null,
  ])

  const usingDefaultPassword = user ? await usesDefaultPassword(user.password) : false
  const alerts: { tone: 'red' | 'amber' | 'blue'; text: string; href: string; cta: string }[] = []
  if (usingDefaultPassword)
    alerts.push({ tone: 'red', text: 'You are still using the default password. Anyone who has read the setup guide could sign in.', href: '/admin/account', cta: 'Change password' })
  if (settings.hoursConfig.temporarilyClosed)
    alerts.push({ tone: 'amber', text: 'The website currently shows the restaurant as temporarily closed.', href: '/admin/settings?tab=hours', cta: 'Update' })
  if (settings.announcement.enabled)
    alerts.push({ tone: 'blue', text: `Announcement banner is live: “${settings.announcement.text}”`, href: '/admin/settings?tab=announcement', cta: 'Edit' })
  if (!process.env.RESEND_API_KEY)
    alerts.push({ tone: 'blue', text: 'Email alerts for new messages are off, so check the Inbox regularly (see the owner’s guide to turn them on).', href: '/admin/inbox', cta: 'Open inbox' })

  const toneClass = {
    red: 'bg-red-900/20 border-red-700/40 text-red-200',
    amber: 'bg-amber-900/20 border-amber-600/40 text-amber-100',
    blue: 'bg-blue-900/20 border-blue-700/40 text-blue-100',
  }

  const stats = [
    { label: 'Unread messages', value: unread, href: '/admin/inbox', highlight: unread > 0 },
    { label: 'New catering leads', value: newCatering, href: '/admin/inbox?filter=catering', highlight: newCatering > 0 },
    { label: 'Sold-out items', value: soldOut.length, href: '/admin/menu?filter=soldout', highlight: soldOut.length > 0 },
    { label: 'Menu items', value: totalItems, href: '/admin/menu' },
    { label: 'Active specials', value: activeSpecials, href: '/admin/specials' },
    { label: 'Email subscribers', value: subscribers, href: '/admin/subscribers' },
  ]

  const quickActions = [
    { href: '/admin/menu?filter=soldout', label: 'Mark a dish sold out', icon: '🚫' },
    { href: '/admin/specials', label: 'Post a special', icon: '⭐' },
    { href: '/admin/settings?tab=announcement', label: 'Show an announcement', icon: '📣' },
    { href: '/admin/settings?tab=hours', label: 'Holiday hours / close early', icon: '🗓️' },
    { href: '/admin/menu', label: 'Edit prices & photos', icon: '✏️' },
    { href: '/', label: 'View the website', icon: '👀' },
  ]

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-text-primary mb-1">Dashboard</h1>
        <p className="text-text-secondary text-sm">Welcome back{user?.name ? `, ${user.name}` : ''}! Here&apos;s what&apos;s happening.</p>
      </div>

      {alerts.length > 0 && (
        <div className="space-y-2 mb-6">
          {alerts.map((a) => (
            <div key={a.text} className={`flex flex-wrap items-center justify-between gap-2 border rounded-xl px-4 py-3 text-sm ${toneClass[a.tone]}`}>
              <span>{a.text}</span>
              <Link href={a.href} className="font-semibold underline underline-offset-2 shrink-0">{a.cta}</Link>
            </div>
          ))}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-4 mb-6">
        <div className="bg-card-bg rounded-2xl border border-white/10 p-5 flex flex-col items-center justify-center gap-3">
          <p className="text-text-secondary text-xs uppercase tracking-wider">Website shows</p>
          <OpenStatusPanel config={settings.hoursConfig} />
          <div className="text-xs text-text-secondary text-center">
            {groupWeekHours(settings.hoursConfig.hours).map((g) => (
              <p key={g.label}>{g.label}: {g.value}</p>
            ))}
          </div>
          <Link href="/admin/settings?tab=hours" className="text-accent text-xs hover:underline">Change hours</Link>
        </div>
        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-3">
          {stats.map((s) => (
            <Link
              key={s.label}
              href={s.href}
              className={`rounded-2xl border p-4 transition-colors ${
                s.highlight ? 'bg-accent/10 border-accent/40 hover:border-accent' : 'bg-card-bg border-white/10 hover:border-white/20'
              }`}
            >
              <div className={`text-3xl font-bold mb-1 ${s.highlight ? 'text-accent' : 'text-text-primary'}`}>{s.value}</div>
              <div className="text-text-secondary text-xs">{s.label}</div>
            </Link>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-card-bg rounded-2xl border border-white/10 p-5">
          <h2 className="font-heading text-lg font-bold text-text-primary mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {quickActions.map((a) => (
              <Link
                key={a.label}
                href={a.href}
                target={a.href === '/' ? '_blank' : undefined}
                className="flex items-center gap-2 bg-dark-bg hover:bg-white/5 border border-white/5 hover:border-white/10 rounded-xl px-3 py-3 text-sm text-text-secondary hover:text-text-primary transition-all"
              >
                <span aria-hidden="true">{a.icon}</span>
                {a.label}
              </Link>
            ))}
          </div>
          {soldOut.length > 0 && (
            <div className="mt-4 text-xs text-text-secondary">
              <p className="font-semibold text-text-primary mb-1">Currently sold out:</p>
              <p>{soldOut.map((i) => i.name).join(', ')}</p>
            </div>
          )}
        </div>

        <div className="bg-card-bg rounded-2xl border border-white/10 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-lg font-bold text-text-primary">Recent Messages</h2>
            <Link href="/admin/inbox" className="text-accent text-sm hover:underline">View all</Link>
          </div>
          {recent.length === 0 ? (
            <p className="text-text-secondary text-sm">No messages yet. Contact and catering forms will show up here.</p>
          ) : (
            <ul className="space-y-1">
              {recent.map((c) => (
                <li key={c.id}>
                  <Link href={`/admin/inbox?id=${c.id}`} className="flex items-start gap-3 py-2 px-2 -mx-2 rounded-lg hover:bg-white/5">
                    <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${c.isRead ? 'bg-white/20' : 'bg-accent'}`} />
                    <span className="min-w-0 flex-1">
                      <span className="flex justify-between gap-2">
                        <span className="text-text-primary text-sm font-medium truncate">{c.name}</span>
                        <span className="text-text-secondary/75 text-xs shrink-0">
                          {c.createdAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: settings.hoursConfig.timezone })}
                        </span>
                      </span>
                      <span className="block text-text-secondary text-xs truncate">
                        {c.type === 'catering' && <span className="text-secondary font-semibold">Catering · </span>}
                        {c.subject}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
