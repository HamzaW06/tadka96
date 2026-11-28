import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import AdminAccountClient from '@/components/admin/AdminAccountClient'
import { PageHeader } from '@/components/admin/ui'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Account & Staff' }

export default async function AdminAccountPage() {
  const session = await auth()
  const users = await prisma.user.findMany({ select: { id: true, email: true, name: true, createdAt: true }, orderBy: { createdAt: 'asc' } })
  return (
    <div>
      <PageHeader title="Account & Staff" description="Change your password and manage who can sign in to this dashboard." />
      <AdminAccountClient
        currentUserId={session?.user?.id || ''}
        initialUsers={users.map((u) => ({ ...u, createdAt: u.createdAt.toISOString() }))}
      />
    </div>
  )
}
