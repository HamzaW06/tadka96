import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, unauthorized, badRequest, zodMessage, revalidateSite } from '@/lib/admin'
import { specialUpdateSchema } from '@/lib/validations'

type Ctx = { params: Promise<{ id: string }> }

export async function PUT(request: NextRequest, { params }: Ctx) {
  if (!(await requireAdmin())) return unauthorized()
  const { id } = await params
  try {
    const parsed = specialUpdateSchema.safeParse(await request.json())
    if (!parsed.success) return badRequest(zodMessage(parsed.error))
    const special = await prisma.special.update({ where: { id }, data: parsed.data })
    revalidateSite('specials')
    return NextResponse.json(special)
  } catch (error) {
    console.error('PUT /api/admin/specials/[id] error:', error)
    return NextResponse.json({ error: 'Failed to update special' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  if (!(await requireAdmin())) return unauthorized()
  const { id } = await params
  try {
    await prisma.special.delete({ where: { id } })
    revalidateSite('specials')
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('DELETE /api/admin/specials/[id] error:', error)
    return NextResponse.json({ error: 'Failed to delete special' }, { status: 500 })
  }
}
