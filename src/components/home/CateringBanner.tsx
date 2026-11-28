import Link from 'next/link'
import { PhoneIcon } from '@/components/ui/Icons'

export default function CateringBanner({ text, phone, phoneHref }: { text: string; phone: string; phoneHref: string }) {
  return (
    <section className="relative py-14 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-accent/10 to-secondary/20 border-y border-white/5" />
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <p className="text-accent text-sm font-semibold tracking-widest uppercase mb-3">Hosting an Event?</p>
        <h2 className="font-heading text-3xl sm:text-4xl font-bold text-text-primary mb-4">
          Make Your Party <span className="gradient-text">Unforgettable</span>
        </h2>
        <p className="text-text-secondary text-lg mb-6 max-w-2xl mx-auto">
          {text || 'Ask about our catering!'} We bring the authentic flavors of Tadka 96 to weddings, birthdays,
          corporate events, and more.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/catering"
            className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-accent text-white font-semibold px-8 py-4 rounded-full transition-all hover:shadow-lg hover:shadow-primary/30 hover:-translate-y-0.5"
          >
            Request a Catering Quote
          </Link>
          {phoneHref && (
            <a
              href={phoneHref}
              className="inline-flex items-center justify-center gap-2 border border-white/20 hover:border-accent text-text-primary font-semibold px-8 py-4 rounded-full transition-colors"
            >
              <PhoneIcon className="w-5 h-5" />
              {phone}
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
