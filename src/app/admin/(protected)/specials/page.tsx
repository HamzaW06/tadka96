import { prisma } from '@/lib/prisma'
import AdminSpecialsClient from '@/components/admin/AdminSpecialsClient'
import { PageHeader } from '@/components/admin/ui'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Specials' }

export default async function AdminSpecialsPage() {
  const specials = await prisma.special.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }] })
  return (
    <div>
      <PageHeader
        title="Specials"
        description="Promote daily or weekend specials on the homepage. Optionally schedule when they start and end."
      />
      <AdminSpecialsClient
        initial={specials.map((s) => ({
          ...s,
          startsAt: s.startsAt?.toISOString() ?? null,
          endsAt: s.endsAt?.toISOString() ?? null,
          createdAt: s.createdAt.toISOString(),
          updatedAt: s.updatedAt.toISOString(),
        }))}
      />
    </div>
  )
}
