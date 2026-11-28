import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, unauthorized, badRequest, zodMessage, revalidateSite, adminError, isGone } from '@/lib/admin'
import { categorySchema } from '@/lib/validations'

type Ctx = { params: Promise<{ id: string }> }

export async function PUT(request: NextRequest, { params }: Ctx) {
  if (!(await requireAdmin())) return unauthorized()
  const { id } = await params
  try {
    const parsed = categorySchema.partial().safeParse(await request.json())
    if (!parsed.success) return badRequest(zodMessage(parsed.error))
    // The slug stays the same so existing links (/menu#category-…) keep working.
    const category = await prisma.category.update({
      where: { id },
      data: parsed.data,
      include: { _count: { select: { items: true } } },
    })
    revalidateSite('menu')
    return NextResponse.json(category)
  } catch (error) {
    return adminError('PUT /api/admin/categories/[id]', error, 'Failed to update category')
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  if (!(await requireAdmin())) return unauthorized()
  const { id } = await params
  try {
    const count = await prisma.menuItem.count({ where: { categoryId: id } })
    if (count > 0) {
      return badRequest(`This category still has ${count} item(s). Move or delete them first.`)
    }
    await prisma.category.delete({ where: { id } })
    revalidateSite('menu')
    return NextResponse.json({ success: true })
  } catch (error) {
    if (isGone(error)) return NextResponse.json({ success: true }) // already deleted, e.g. by someone else
    return adminError('DELETE /api/admin/categories/[id]', error, 'Failed to delete category', { related: 'This category still has items. Move or delete them first.' })
  }
}
