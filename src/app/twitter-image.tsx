import { ImageResponse } from 'next/og'

export const alt = 'Tadka 96 — Indian Fusion Restaurant in League City, TX'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'radial-gradient(circle at 30% 20%, #2C2C44 0%, #1A1A2E 60%)',
          color: '#FAFAFA',
          fontFamily: 'Georgia, serif',
        }}
      >
        <div
          style={{
            width: 150,
            height: 150,
            borderRadius: 75,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #C0392B 0%, #E67E22 60%, #D4A017 100%)',
            fontSize: 64,
            fontWeight: 800,
            marginBottom: 36,
          }}
        >
          96
        </div>
        <div style={{ fontSize: 92, fontWeight: 800, display: 'flex' }}>
          Tadka&nbsp;<span style={{ color: '#E67E22' }}>96</span>
        </div>
        <div style={{ fontSize: 36, color: '#C8C8C8', marginTop: 8 }}>Indian Fusion Restaurant · League City, TX</div>
        <div style={{ fontSize: 34, color: '#D4A017', marginTop: 28, fontStyle: 'italic' }}>
          “Where Flavor and Heart Meet” · 100% Halal
        </div>
      </div>
    ),
    size
  )
}
