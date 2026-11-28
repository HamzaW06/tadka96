import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, unauthorized, badRequest, adminError, isGone } from '@/lib/admin'

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin()
  if (!session) return unauthorized()
  const { id } = await params
  if (id === session.user!.id) return badRequest("You can't remove your own account while signed in.")
  if (!(await prisma.user.findUnique({ where: { id }, select: { id: true } }))) return NextResponse.json({ success: true })
  if ((await prisma.user.count()) <= 1) return badRequest('At least one admin account is required.')
  try {
    await prisma.user.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    if (isGone(error)) return NextResponse.json({ success: true }) // already removed, e.g. by someone else
    return adminError('DELETE /api/admin/users/[id]', error, 'Failed to remove account')
  }
}
