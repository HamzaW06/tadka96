import { NextRequest, NextResponse } from 'next/server'
import sharp from 'sharp'
import { prisma } from '@/lib/prisma'
import { requireAdmin, unauthorized, adminError } from '@/lib/admin'
import { rateLimit } from '@/lib/rate-limit'

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/avif'])
// The browser shrinks photos before upload, so real uploads are far smaller. 10 MB is
// also the most the server reads of a request body (Vercel itself allows ~4.5 MB).
const MAX_SIZE = 10 * 1024 * 1024
const tooLarge = () => NextResponse.json({ error: 'That photo is too large (max 10 MB). Please try a smaller one.' }, { status: 413 })

export async function POST(request: NextRequest) {
  const session = await requireAdmin()
  if (!session) return unauthorized()

  if (!(await rateLimit(`upload:${session.user!.id}`, 60, 60 * 60 * 1000))) {
    return NextResponse.json({ error: 'Too many uploads. Try again later.' }, { status: 429 })
  }

  if (Number(request.headers.get('content-length') || 0) > MAX_SIZE + 64 * 1024) return tooLarge()

  try {
    let formData: FormData
    try {
      formData = await request.formData()
    } catch {
      return NextResponse.json({ error: 'That photo could not be uploaded. Please try again or pick a smaller one.' }, { status: 400 })
    }
    const file = formData.get('file')
    if (!(file instanceof File)) return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    if (file.type && !ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ error: 'Please upload a JPG, PNG, WebP or HEIC photo.' }, { status: 400 })
    }
    if (file.size > MAX_SIZE) return tooLarge()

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
    return adminError('POST /api/admin/upload', error, 'Upload failed. Please try again.')
  }
}
