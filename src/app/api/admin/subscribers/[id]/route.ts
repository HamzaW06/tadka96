import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, unauthorized, adminError, isGone } from '@/lib/admin'

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) return unauthorized()
  const { id } = await params
  try {
    await prisma.emailSignup.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    if (isGone(error)) return NextResponse.json({ success: true }) // already removed, e.g. by someone else
    return adminError('DELETE /api/admin/subscribers/[id]', error, 'Failed to remove subscriber')
  }
}
