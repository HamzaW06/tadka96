import { prisma } from '@/lib/prisma'
import AdminInboxClient from '@/components/admin/AdminInboxClient'
import { PageHeader } from '@/components/admin/ui'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Inbox' }

export default async function AdminInboxPage({ searchParams }: { searchParams: Promise<{ filter?: string; id?: string }> }) {
  const { filter, id } = await searchParams
  const messages = await prisma.contactSubmission.findMany({ orderBy: { createdAt: 'desc' }, take: 500 })
  return (
    <div>
      <PageHeader title="Inbox" description="Messages from the contact form and catering requests." />
      <AdminInboxClient
        initial={messages.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() }))}
        initialFilter={filter === 'catering' || filter === 'unread' || filter === 'general' ? filter : 'all'}
        initialId={id}
      />
    </div>
  )
}
