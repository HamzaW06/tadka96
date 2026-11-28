import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { Analytics } from '@vercel/analytics/next'
import '@/styles/globals.css'
import { SITE_URL } from '@/lib/settings'

// Brand fonts are bundled from npm (@fontsource-variable) rather than fetched
// from Google Fonts during the build — a Google hiccup once failed a deploy.
const playfair = localFont({
  src: [
    {
      path: '../../node_modules/@fontsource-variable/playfair-display/files/playfair-display-latin-wght-normal.woff2',
      weight: '400 900',
      style: 'normal',
    },
    {
      path: '../../node_modules/@fontsource-variable/playfair-display/files/playfair-display-latin-wght-italic.woff2',
      weight: '400 900',
      style: 'italic',
    },
  ],
  variable: '--font-playfair',
  display: 'swap',
  fallback: ['Georgia', 'serif'],
  adjustFontFallback: 'Times New Roman',
})

const dmSans = localFont({
  src: [
    {
      path: '../../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2',
      weight: '100 1000',
      style: 'normal',
    },
  ],
  variable: '--font-dm-sans',
  display: 'swap',
  fallback: ['system-ui', 'sans-serif'],
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Tadka 96 — Indian Fusion Restaurant | League City, TX',
    template: '%s | Tadka 96',
  },
  description:
    'Halal Indian fusion in League City, TX. Butter chicken, biryani, paneer, wraps and more. Dine-in, takeout, delivery and catering.',
  keywords: [
    'Indian restaurant League City',
    'Halal restaurant League City',
    'Indian fusion food',
    'Tadka 96',
    'butter chicken',
    'biryani',
    'Indian catering Houston',
    'Indian food near me',
  ],
  applicationName: 'Tadka 96',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: 'Tadka 96',
    title: 'Tadka 96 — Indian Fusion Restaurant',
    description: 'Where Flavor and Heart Meet. Halal Indian Fusion in League City, TX.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tadka 96 — Indian Fusion Restaurant',
    description: 'Where Flavor and Heart Meet. Halal Indian Fusion in League City, TX.',
  },
  robots: { index: true, follow: true },
  alternates: { canonical: '/' },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#1A1A2E',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${dmSans.variable} scroll-smooth`}>
      <body className="bg-dark-bg text-text-primary min-h-screen">
        {children}
        {/* Vercel Analytics only works on Vercel; elsewhere its script would 404. */}
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  )
}
