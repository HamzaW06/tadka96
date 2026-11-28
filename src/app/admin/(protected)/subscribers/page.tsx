import { prisma } from '@/lib/prisma'
import AdminSubscribersClient from '@/components/admin/AdminSubscribersClient'
import { PageHeader } from '@/components/admin/ui'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Subscribers' }

export default async function AdminSubscribersPage() {
  // The list shows the newest few hundred; "Copy all" and the CSV download include everyone.
  const [total, subscribers] = await Promise.all([
    prisma.emailSignup.count(),
    prisma.emailSignup.findMany({ orderBy: { createdAt: 'desc' }, take: 500 }),
  ])
  return (
    <div>
      <PageHeader
        title="Email Subscribers"
        description="People who signed up for updates in the website footer. Download the list to use with Mailchimp, Gmail, etc."
        actions={
          total > 0 ? (
            // File download from an API route — a plain link is intended here.
            // eslint-disable-next-line @next/next/no-html-link-for-pages
            <a href="/api/admin/subscribers?format=csv" className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-5 py-2.5 rounded-full text-sm">
              Download CSV
            </a>
          ) : null
        }
      />
      <AdminSubscribersClient total={total} initial={subscribers.map((s) => ({ ...s, createdAt: s.createdAt.toISOString() }))} />
    </div>
  )
}
