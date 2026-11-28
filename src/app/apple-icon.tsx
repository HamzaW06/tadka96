import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #C0392B 0%, #E67E22 60%, #D4A017 100%)',
          color: 'white',
          fontSize: 84,
          fontWeight: 800,
        }}
      >
        96
      </div>
    ),
    size
  )
}
