import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, unauthorized, badRequest, zodMessage, adminError, isGone } from '@/lib/admin'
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
    return adminError('PUT /api/admin/contacts/[id]', error, 'Failed to update message')
  }
}

export async function DELETE(_req: NextRequest, { params }: Ctx) {
  if (!(await requireAdmin())) return unauthorized()
  const { id } = await params
  try {
    await prisma.contactSubmission.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    if (isGone(error)) return NextResponse.json({ success: true }) // already deleted, e.g. by someone else
    return adminError('DELETE /api/admin/contacts/[id]', error, 'Failed to delete message')
  }
}
