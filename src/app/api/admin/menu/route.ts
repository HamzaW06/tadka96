import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, unauthorized, badRequest, zodMessage, revalidateSite } from '@/lib/admin'
import { menuItemSchema } from '@/lib/validations'

export async function GET() {
  if (!(await requireAdmin())) return unauthorized()
  const items = await prisma.menuItem.findMany({
    orderBy: [{ category: { sortOrder: 'asc' } }, { sortOrder: 'asc' }],
    include: { category: { select: { id: true, name: true, slug: true } } },
  })
  return NextResponse.json(items)
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin())) return unauthorized()
  try {
    const parsed = menuItemSchema.safeParse(await request.json())
    if (!parsed.success) return badRequest(zodMessage(parsed.error))

    // New items go to the end of their category.
    const last = await prisma.menuItem.findFirst({
      where: { categoryId: parsed.data.categoryId },
      orderBy: { sortOrder: 'desc' },
      select: { sortOrder: true },
    })
    const item = await prisma.menuItem.create({
      data: { ...parsed.data, sortOrder: (last?.sortOrder ?? 0) + 1 },
      include: { category: { select: { id: true, name: true, slug: true } } },
    })
    revalidateSite('menu')
    return NextResponse.json(item, { status: 201 })
  } catch (error) {
    console.error('POST /api/admin/menu error:', error)
    return NextResponse.json({ error: 'Failed to create item' }, { status: 500 })
  }
}
