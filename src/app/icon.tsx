import { ImageResponse } from 'next/og'

export function generateImageMetadata() {
  return [
    { id: '32', size: { width: 32, height: 32 }, contentType: 'image/png' },
    { id: '192', size: { width: 192, height: 192 }, contentType: 'image/png' },
    { id: '512', size: { width: 512, height: 512 }, contentType: 'image/png' },
  ]
}

export default async function Icon({ id }: { id: Promise<string | number> | string | number }) {
  const px = Number(await id) || 32
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: px > 64 ? '22%' : '50%',
          background: 'linear-gradient(135deg, #C0392B 0%, #E67E22 60%, #D4A017 100%)',
          color: 'white',
          fontSize: px * 0.46,
          fontWeight: 800,
          letterSpacing: -px * 0.02,
        }}
      >
        96
      </div>
    ),
    { width: px, height: px }
  )
}
