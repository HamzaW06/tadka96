import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, unauthorized, badRequest, zodMessage, revalidateSite, adminError, isGone } from '@/lib/admin'
import { menuItemUpdateSchema } from '@/lib/validations'

type Ctx = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Ctx) {
  if (!(await requireAdmin())) return unauthorized()
  const { id } = await params
  const item = await prisma.menuItem.findUnique({ where: { id }, include: { category: true } })
  if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(item)
}

export async function PUT(request: NextRequest, { params }: Ctx) {
  if (!(await requireAdmin())) return unauthorized()
  const { id } = await params
  try {
    const parsed = menuItemUpdateSchema.safeParse(await request.json())
    if (!parsed.success) return badRequest(zodMessage(parsed.error))
    const item = await prisma.menuItem.update({
      where: { id },
      data: parsed.data,
      include: { category: { select: { id: true, name: true, slug: true } } },
    })
    revalidateSite('menu')
    return NextResponse.json(item)
  } catch (error) {
    return adminError('PUT /api/admin/menu/[id]', error, 'Failed to update item')
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  if (!(await requireAdmin())) return unauthorized()
  const { id } = await params
  try {
    await prisma.menuItem.delete({ where: { id } })
    revalidateSite('menu')
    return NextResponse.json({ success: true })
  } catch (error) {
    if (isGone(error)) return NextResponse.json({ success: true }) // already deleted, e.g. by someone else
    return adminError('DELETE /api/admin/menu/[id]', error, 'Failed to delete item')
  }
}
