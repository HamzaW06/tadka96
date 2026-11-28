import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, unauthorized, badRequest, zodMessage, revalidateSite, adminError } from '@/lib/admin'
import { reorderSchema } from '@/lib/validations'

// Body: { ids: string[] } — the items of one category in their new order.
export async function PUT(request: NextRequest) {
  if (!(await requireAdmin())) return unauthorized()
  try {
    const parsed = reorderSchema.safeParse(await request.json())
    if (!parsed.success) return badRequest(zodMessage(parsed.error))
    // Rows are updated in id order (not display order) so two overlapping saves —
    // quick drags, or two people at once — wait for each other instead of deadlocking.
    const positions = parsed.data.ids.map((id, index) => ({ id, sortOrder: index + 1 }))
    positions.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    await prisma.$transaction(
      positions.map(({ id, sortOrder }) => prisma.menuItem.update({ where: { id }, data: { sortOrder } }))
    )
    revalidateSite('menu')
    return NextResponse.json({ success: true })
  } catch (error) {
    return adminError('PUT /api/admin/menu/reorder', error, 'Failed to reorder', { notFound: 'Some of these items were changed by someone else. Refresh the page.' })
  }
}
