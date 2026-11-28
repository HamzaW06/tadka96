import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// Serves photos uploaded through the admin panel (stored in the database).
export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!/^[a-z0-9]{10,40}$/i.test(id)) return new NextResponse('Not found', { status: 404 })
  try {
    const image = await prisma.image.findUnique({ where: { id } })
    if (!image) return new NextResponse('Not found', { status: 404 })
    return new NextResponse(new Uint8Array(image.data), {
      headers: {
        'Content-Type': image.contentType,
        'Content-Length': String(image.size),
        // Images are immutable: a new upload always gets a new id.
        // s-maxage lets Vercel's CDN keep a copy too, so repeat views skip the database.
        'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
      },
    })
  } catch (error) {
    console.error('GET /media error:', error)
    return new NextResponse('Error', { status: 500 })
  }
}
