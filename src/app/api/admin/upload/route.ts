import { NextRequest, NextResponse } from 'next/server'
import sharp from 'sharp'
import { prisma } from '@/lib/prisma'
import { requireAdmin, unauthorized } from '@/lib/admin'
import { rateLimit } from '@/lib/rate-limit'

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/avif'])
const MAX_SIZE = 15 * 1024 * 1024 // phone photos can be large; we shrink them below

export async function POST(request: NextRequest) {
  const session = await requireAdmin()
  if (!session) return unauthorized()

  if (!rateLimit(`upload:${session.user!.id}`, 60, 60 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many uploads. Try again later.' }, { status: 429 })
  }

  try {
    const formData = await request.formData()
    const file = formData.get('file')
    if (!(file instanceof File)) return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    if (file.type && !ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ error: 'Please upload a JPG, PNG, WebP or HEIC photo.' }, { status: 400 })
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: 'That photo is too large (max 15 MB).' }, { status: 400 })
    }

    const input = Buffer.from(await file.arrayBuffer())
    let result: { data: Buffer; info: { width: number; height: number } }
    try {
      // Auto-rotate from EXIF, strip metadata (incl. GPS), resize and convert to WebP.
      result = await sharp(input, { limitInputPixels: 80_000_000 })
        .rotate()
        .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer({ resolveWithObject: true })
    } catch {
      return NextResponse.json({ error: 'That file could not be read as an image.' }, { status: 400 })
    }

    const image = await prisma.image.create({
      data: {
        data: result.data,
        contentType: 'image/webp',
        width: result.info.width,
        height: result.info.height,
        size: result.data.length,
      },
      select: { id: true },
    })
    return NextResponse.json({ url: `/media/${image.id}` }, { status: 201 })
  } catch (error) {
    console.error('POST /api/admin/upload error:', error)
    return NextResponse.json({ error: 'Upload failed. Please try again.' }, { status: 500 })
  }
}
