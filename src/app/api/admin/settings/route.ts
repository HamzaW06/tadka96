import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, unauthorized, badRequest, revalidateSite, adminError } from '@/lib/admin'
import { getRawSettingsForAdmin } from '@/lib/settings'
import { validateSettings } from '@/lib/validations'

export async function GET() {
  if (!(await requireAdmin())) return unauthorized()
  return NextResponse.json(await getRawSettingsForAdmin())
}

export async function PUT(request: NextRequest) {
  if (!(await requireAdmin())) return unauthorized()
  try {
    const result = validateSettings(await request.json())
    if ('error' in result) return badRequest(result.error)

    await prisma.$transaction(
      Object.entries(result.data).map(([key, value]) =>
        prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } })
      )
    )
    revalidateSite('settings')
    return NextResponse.json({ success: true, saved: Object.keys(result.data).length })
  } catch (error) {
    return adminError('PUT /api/admin/settings', error, 'Failed to save settings')
  }
}
