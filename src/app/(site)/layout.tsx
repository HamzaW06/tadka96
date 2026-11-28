import type { CSSProperties } from 'react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import MobileBottomNav from '@/components/layout/MobileBottomNav'
import AnnouncementBanner from '@/components/layout/AnnouncementBanner'
import { getSettings } from '@/lib/settings'
import { toOpeningHoursSpec } from '@/lib/hours'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings()
  const banner = s.announcement.enabled ? s.announcement : null

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: s.name,
    description: `Indian Fusion Restaurant — ${s.taglineShort}. Halal.`,
    url: s.siteUrl,
    telephone: s.phoneHref.replace('tel:', ''),
    email: s.email || undefined,
    image: `${s.siteUrl}/opengraph-image`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: s.addressLine1,
      addressLocality: 'League City',
      addressRegion: 'TX',
      postalCode: s.address.match(/\b\d{5}\b/)?.[0],
      addressCountry: 'US',
    },
    geo: { '@type': 'GeoCoordinates', latitude: 29.5077, longitude: -95.0833 },
    openingHoursSpecification: toOpeningHoursSpec(s.hoursConfig.hours),
    servesCuisine: ['Indian', 'Indian Fusion', 'Halal'],
    priceRange: '$$',
    hasMenu: `${s.siteUrl}/menu`,
    acceptsReservations: false,
    sameAs: [s.instagramUrl, s.facebookUrl, s.tiktokUrl].filter(Boolean),
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ '--banner-h': banner ? '2.5rem' : '0px' } as CSSProperties}
    >
      <script
        type="application/ld+json"
        // Escape "<" so settings text can never break out of the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <Navbar
        hoursConfig={s.hoursConfig}
        phone={s.phone}
        phoneHref={s.phoneHref}
        banner={banner ? <AnnouncementBanner text={banner.text} link={banner.link} style={banner.style} /> : null}
      />
      <main id="main-content" className="flex-1 pb-16 md:pb-0 with-banner-offset">
        {children}
      </main>
      <Footer settings={{
        name: s.name,
        addressLine1: s.addressLine1,
        addressLine2: s.addressLine2,
        mapsUrl: s.mapsUrl,
        phone: s.phone,
        phoneHref: s.phoneHref,
        email: s.email,
        instagramUrl: s.instagramUrl,
        facebookUrl: s.facebookUrl,
        tiktokUrl: s.tiktokUrl,
        taglineShort: s.taglineShort,
        taglineHindi: s.taglineHindi,
        hoursConfig: s.hoursConfig,
      }} />
      <MobileBottomNav phoneHref={s.phoneHref} />
    </div>
  )
}
