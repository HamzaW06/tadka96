import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, unauthorized, badRequest, zodMessage, revalidateSite } from '@/lib/admin'
import { reorderSchema } from '@/lib/validations'

// Body: { ids: string[] } — the items of one category in their new order.
export async function PUT(request: NextRequest) {
  if (!(await requireAdmin())) return unauthorized()
  try {
    const parsed = reorderSchema.safeParse(await request.json())
    if (!parsed.success) return badRequest(zodMessage(parsed.error))
    await prisma.$transaction(
      parsed.data.ids.map((id, index) => prisma.menuItem.update({ where: { id }, data: { sortOrder: index + 1 } }))
    )
    revalidateSite('menu')
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('PUT /api/admin/menu/reorder error:', error)
    return NextResponse.json({ error: 'Failed to reorder' }, { status: 500 })
  }
}
