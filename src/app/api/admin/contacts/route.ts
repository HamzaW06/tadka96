import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, unauthorized } from '@/lib/admin'

export async function GET() {
  if (!(await requireAdmin())) return unauthorized()
  const submissions = await prisma.contactSubmission.findMany({ orderBy: { createdAt: 'desc' }, take: 500 })
  return NextResponse.json(submissions)
}
