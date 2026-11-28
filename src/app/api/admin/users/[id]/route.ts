import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, unauthorized, badRequest } from '@/lib/admin'

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdmin()
  if (!session) return unauthorized()
  const { id } = await params
  if (id === session.user!.id) return badRequest("You can't remove your own account while signed in.")
  if ((await prisma.user.count()) <= 1) return badRequest('At least one admin account is required.')
  try {
    await prisma.user.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to remove account' }, { status: 500 })
  }
}
