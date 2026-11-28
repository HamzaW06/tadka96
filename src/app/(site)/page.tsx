import Hero from '@/components/home/Hero'
import InfoBar from '@/components/home/InfoBar'
import SpecialsSection from '@/components/home/SpecialsSection'
import FeaturedItems from '@/components/home/FeaturedItems'
import ReviewsSection from '@/components/home/ReviewsSection'
import AboutSnippet from '@/components/home/AboutSnippet'
import CateringBanner from '@/components/home/CateringBanner'
import InstagramSection from '@/components/home/InstagramSection'
import { getSettings } from '@/lib/settings'
import { getActiveSpecials, getBestSellers } from '@/lib/data'
import { groupWeekHours } from '@/lib/hours'

export const revalidate = 300

export default async function HomePage() {
  const [s, bestSellers, specials] = await Promise.all([getSettings(), getBestSellers(6), getActiveSpecials()])
  const hoursLines = groupWeekHours(s.hoursConfig.hours)
  const hoursSummary = hoursLines
    .filter((l) => !l.closed)
    .map((l) => `${l.label}: ${l.value}`)
    .join(' · ')

  return (
    <div className="page-transition">
      <Hero
        taglineShort={s.taglineShort}
        taglineHindi={s.taglineHindi}
        googleRating={s.googleRating}
        reviewUrl={s.reviewUrl}
        hoursSummary={hoursSummary}
        phone={s.phone}
        phoneHref={s.phoneHref}
      />
      <InfoBar
        hoursConfig={s.hoursConfig}
        hoursLines={hoursLines}
        addressLine1={s.addressLine1}
        addressLine2={s.addressLine2}
        mapsUrl={s.mapsUrl}
        phone={s.phone}
        phoneHref={s.phoneHref}
      />
      <SpecialsSection specials={specials} />
      <FeaturedItems items={bestSellers} />
      <ReviewsSection reviews={s.reviews} rating={s.googleRating} reviewCount={s.googleReviewCount} reviewUrl={s.reviewUrl} />
      <AboutSnippet aboutText={s.aboutText} tagline={s.taglineMain} />
      {s.cateringEnabled && <CateringBanner text={s.cateringText} phone={s.phone} phoneHref={s.phoneHref} />}
      <InstagramSection handle={s.instagramHandle} instagramUrl={s.instagramUrl} facebookUrl={s.facebookUrl} />
    </div>
  )
}
