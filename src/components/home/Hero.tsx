import Image from 'next/image'
import Link from 'next/link'
import { CheckCircleIcon, ClockIcon, MapPinIcon, PhoneIcon, StarIcon, MenuIcon, BagIcon } from '@/components/ui/Icons'

interface HeroProps {
  taglineShort: string
  taglineHindi: string
  googleRating: string
  reviewUrl: string
  hoursSummary: string
  phone: string
  phoneHref: string
}

export default function Hero({ taglineShort, taglineHindi, googleRating, reviewUrl, hoursSummary, phone, phoneHref }: HeroProps) {
  return (
    <section className="relative min-h-[100svh] flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0">
        <Image
          src="/images/menu/butter chicken.jpg"
          alt="Signature Butter Chicken at Tadka 96"
          fill
          className="object-cover object-center"
          priority
          sizes="100vw"
          quality={80}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-dark-bg/80 via-dark-bg/70 to-dark-bg" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center pt-28 pb-20">
        <div className="flex flex-wrap items-center justify-center gap-2 mb-7">
          <div className="inline-flex items-center gap-1.5 bg-green-900/50 border border-green-700/50 text-green-400 text-xs font-medium px-3 py-1.5 rounded-full backdrop-blur-sm">
            <CheckCircleIcon className="w-3.5 h-3.5" />
            100% Halal Certified
          </div>
          {googleRating && (
            <a
              href={reviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-white/10 border border-white/20 text-white text-xs font-medium px-3 py-1.5 rounded-full backdrop-blur-sm hover:bg-white/15"
            >
              <StarIcon className="w-3.5 h-3.5 text-yellow-400" />
              <span className="text-yellow-400 font-bold">{googleRating}</span>
              <span className="text-white/70">on Google</span>
            </a>
          )}
          <div className="inline-flex items-center gap-1.5 bg-white/10 border border-white/20 text-white/80 text-xs font-medium px-3 py-1.5 rounded-full backdrop-blur-sm">
            Indian Fusion · League City, TX
          </div>
        </div>

        <div className="flex items-center justify-center mb-5">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary via-accent to-secondary flex items-center justify-center shadow-2xl shadow-primary/40 ring-2 ring-white/10">
              <span className="text-white font-heading font-bold text-2xl">96</span>
            </div>
            <span className="absolute -top-1 -right-1 text-2xl" role="img" aria-label="flame">🔥</span>
          </div>
        </div>

        <h1
          className="font-heading font-bold text-white mb-3 leading-tight drop-shadow-lg"
          style={{ fontSize: 'clamp(2.5rem, 8vw, 4.5rem)' }}
        >
          Tadka <span className="gradient-text">96</span>
        </h1>
        <p className="text-white/80 text-lg sm:text-xl mb-4 font-medium tracking-wide">Indian Fusion Restaurant</p>
        {taglineShort && (
          <p className="font-heading text-white italic mb-2" style={{ fontSize: 'clamp(1.1rem, 3.5vw, 1.875rem)' }}>
            &ldquo;{taglineShort}&rdquo;
          </p>
        )}
        {taglineHindi && <p className="text-secondary text-sm sm:text-base mb-10">{taglineHindi}</p>}

        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-12">
          <Link
            href="/menu"
            className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-8 py-4 rounded-full text-base transition-all duration-200 shadow-lg hover:shadow-primary/40 hover:-translate-y-0.5"
          >
            <MenuIcon className="w-4 h-4" />
            View Our Menu
          </Link>
          <Link
            href="/order"
            className="inline-flex items-center justify-center gap-2 bg-white/10 backdrop-blur-sm border-2 border-accent text-accent hover:bg-accent hover:text-dark-bg font-semibold px-8 py-4 rounded-full text-base transition-all duration-200 hover:-translate-y-0.5"
          >
            <BagIcon className="w-4 h-4" />
            Order Now
          </Link>
        </div>

        <div className="flex flex-wrap justify-center gap-4 sm:gap-6 text-sm text-white/75">
          {hoursSummary && (
            <div className="flex items-center gap-1.5">
              <ClockIcon className="w-4 h-4 text-accent" />
              {hoursSummary}
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <MapPinIcon className="w-4 h-4 text-accent" />
            League City, TX
          </div>
          {phoneHref && (
            <a href={phoneHref} className="flex items-center gap-1.5 hover:text-accent transition-colors">
              <PhoneIcon className="w-4 h-4 text-accent" />
              {phone}
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
