import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { requireAdmin, unauthorized, badRequest, zodMessage, adminError } from '@/lib/admin'
import { newUserSchema } from '@/lib/validations'

const select = { id: true, email: true, name: true, createdAt: true }

export async function GET() {
  if (!(await requireAdmin())) return unauthorized()
  return NextResponse.json(await prisma.user.findMany({ select, orderBy: { createdAt: 'asc' } }))
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin())) return unauthorized()
  const parsed = newUserSchema.safeParse(await request.json().catch(() => ({})))
  if (!parsed.success) return badRequest(zodMessage(parsed.error))
  const exists = await prisma.user.findUnique({ where: { email: parsed.data.email } })
  if (exists) return badRequest('An account with that email already exists')
  try {
    const user = await prisma.user.create({
      data: {
        email: parsed.data.email,
        name: parsed.data.name || null,
        password: await bcrypt.hash(parsed.data.password, 12),
      },
      select,
    })
    return NextResponse.json(user, { status: 201 })
  } catch (error) {
    // Two people adding the same email at the same moment.
    if ((error as { code?: string }).code === 'P2002') return badRequest('An account with that email already exists')
    return adminError('POST /api/admin/users', error, 'Failed to add account')
  }
}
