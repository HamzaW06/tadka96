/** @type {import('next').NextConfig} */
const isDev = process.env.NODE_ENV !== 'production'
// Vercel adds its comment toolbar to preview links; allow it there only, so
// the live site keeps the strict policy.
const toolbar = (sources) => (process.env.VERCEL_ENV === 'preview' ? ` ${sources}` : '')

const csp = [
  "default-src 'self'",
  // Next.js needs 'unsafe-eval' only in development (fast refresh).
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://va.vercel-scripts.com${toolbar('https://vercel.live')}`,
  `style-src 'self' 'unsafe-inline'${toolbar('https://vercel.live')}`,
  `font-src 'self' data:${toolbar('https://vercel.live https://assets.vercel.com')}`,
  "img-src 'self' data: blob: https:",
  `connect-src 'self' https:${toolbar('wss://ws-us3.pusher.com')}`,
  `frame-src https://www.google.com https://maps.google.com${toolbar('https://vercel.live')}`,
  "worker-src 'self' blob:",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
].join('; ')

const nextConfig = {
  serverExternalPackages: ['@prisma/client', 'bcryptjs', 'sharp'],
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    // SVGs are never optimized (security); other remote hosts render unoptimized.
    dangerouslyAllowSVG: false,
    remotePatterns: [{ protocol: 'https', hostname: 'images.pexels.com' }],
    minimumCacheTTL: 60 * 60 * 24,
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Content-Security-Policy', value: csp },
        ],
      },
      {
        source: '/admin/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ]
  },
}

module.exports = nextConfig
