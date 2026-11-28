import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, unauthorized, badRequest, zodMessage, revalidateSite } from '@/lib/admin'
import { specialSchema } from '@/lib/validations'

export async function GET() {
  if (!(await requireAdmin())) return unauthorized()
  return NextResponse.json(await prisma.special.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }] }))
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin())) return unauthorized()
  try {
    const parsed = specialSchema.safeParse(await request.json())
    if (!parsed.success) return badRequest(zodMessage(parsed.error))
    const last = await prisma.special.findFirst({ orderBy: { sortOrder: 'desc' }, select: { sortOrder: true } })
    const special = await prisma.special.create({ data: { ...parsed.data, sortOrder: (last?.sortOrder ?? 0) + 1 } })
    revalidateSite('specials')
    return NextResponse.json(special, { status: 201 })
  } catch (error) {
    console.error('POST /api/admin/specials error:', error)
    return NextResponse.json({ error: 'Failed to create special' }, { status: 500 })
  }
}
