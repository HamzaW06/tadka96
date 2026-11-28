import { prisma } from '@/lib/prisma'
import AdminMenuClient from '@/components/admin/AdminMenuClient'
import { PageHeader } from '@/components/admin/ui'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Menu' }

export default async function AdminMenuPage({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
  const { filter } = await searchParams
  const [categories, items] = await Promise.all([
    prisma.category.findMany({ orderBy: { sortOrder: 'asc' }, include: { _count: { select: { items: true } } } }),
    prisma.menuItem.findMany({
      orderBy: [{ category: { sortOrder: 'asc' } }, { sortOrder: 'asc' }],
      include: { category: { select: { id: true, name: true, slug: true } } },
    }),
  ])

  return (
    <div>
      <PageHeader
        title="Menu"
        description="Update dishes, prices and photos. Changes appear on the website right away."
      />
      <AdminMenuClient initialCategories={categories} initialItems={items} initialFilter={filter === 'soldout' ? 'soldout' : 'all'} />
    </div>
  )
}
