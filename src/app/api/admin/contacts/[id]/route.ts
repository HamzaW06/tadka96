import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, unauthorized, badRequest, zodMessage } from '@/lib/admin'
import { inquiryUpdateSchema } from '@/lib/validations'

type Ctx = { params: Promise<{ id: string }> }

export async function PUT(request: NextRequest, { params }: Ctx) {
  if (!(await requireAdmin())) return unauthorized()
  const { id } = await params
  try {
    const parsed = inquiryUpdateSchema.safeParse(await request.json())
    if (!parsed.success) return badRequest(zodMessage(parsed.error))
    const updated = await prisma.contactSubmission.update({ where: { id }, data: parsed.data })
    return NextResponse.json(updated)
  } catch (error) {
    console.error('PUT /api/admin/contacts/[id] error:', error)
    return NextResponse.json({ error: 'Failed to update message' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  if (!(await requireAdmin())) return unauthorized()
  const { id } = await params
  try {
    await prisma.contactSubmission.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('DELETE /api/admin/contacts/[id] error:', error)
    return NextResponse.json({ error: 'Failed to delete message' }, { status: 500 })
  }
}
