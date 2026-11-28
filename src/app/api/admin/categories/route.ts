import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, unauthorized, badRequest, zodMessage, revalidateSite } from '@/lib/admin'
import { categorySchema } from '@/lib/validations'
import { slugify } from '@/lib/utils'

export async function GET() {
  if (!(await requireAdmin())) return unauthorized()
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: 'asc' },
    include: { _count: { select: { items: true } } },
  })
  return NextResponse.json(categories)
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin())) return unauthorized()
  try {
    const parsed = categorySchema.safeParse(await request.json())
    if (!parsed.success) return badRequest(zodMessage(parsed.error))

    const base = slugify(parsed.data.name) || 'category'
    let slug = base
    for (let i = 2; await prisma.category.findUnique({ where: { slug } }); i++) slug = `${base}-${i}`

    const last = await prisma.category.findFirst({ orderBy: { sortOrder: 'desc' }, select: { sortOrder: true } })
    const category = await prisma.category.create({
      data: { name: parsed.data.name, note: parsed.data.note, slug, sortOrder: (last?.sortOrder ?? 0) + 1 },
      include: { _count: { select: { items: true } } },
    })
    revalidateSite('menu')
    return NextResponse.json(category, { status: 201 })
  } catch (error) {
    console.error('POST /api/admin/categories error:', error)
    return NextResponse.json({ error: 'Failed to create category' }, { status: 500 })
  }
}
