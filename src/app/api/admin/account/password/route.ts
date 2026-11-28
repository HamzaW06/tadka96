import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { requireAdmin, unauthorized, badRequest, zodMessage } from '@/lib/admin'
import { passwordChangeSchema } from '@/lib/validations'
import { rateLimit } from '@/lib/rate-limit'

export async function PUT(request: NextRequest) {
  const session = await requireAdmin()
  if (!session) return unauthorized()
  const userId = session.user!.id!
  if (!(await rateLimit(`pwchange:${userId}`, 10, 15 * 60 * 1000))) {
    return NextResponse.json({ error: 'Too many attempts. Try again in 15 minutes.' }, { status: 429 })
  }
  const parsed = passwordChangeSchema.safeParse(await request.json().catch(() => ({})))
  if (!parsed.success) return badRequest(zodMessage(parsed.error))

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user || !(await bcrypt.compare(parsed.data.currentPassword, user.password))) {
    return badRequest('Current password is incorrect')
  }
  await prisma.user.update({ where: { id: userId }, data: { password: await bcrypt.hash(parsed.data.newPassword, 12) } })
  return NextResponse.json({ success: true })
}
