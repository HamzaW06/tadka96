import type { Metadata } from 'next'
import Link from 'next/link'
import MapEmbed from '@/components/ui/MapEmbed'
import { getSettings } from '@/lib/settings'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'The story behind Tadka 96 — a family-founded Indian Fusion restaurant in League City, TX, started by a mother-son duo.',
  alternates: { canonical: '/about' },
}

const features = [
  { icon: '👩‍🍳', title: 'Family-Founded', desc: 'A mother-son duo bringing authentic home cooking to League City, TX.' },
  { icon: '🌿', title: '100% Halal Certified', desc: 'All meat served at Tadka 96 is Halal certified, so everyone in our community can enjoy it.' },
  { icon: '🍽️', title: 'Indian Fusion', desc: 'Traditional Indian recipes with creative fusion twists — the best of both worlds on one plate.' },
  { icon: '🌶️', title: 'Your Spice, Your Way', desc: 'Choose Mild, Medium, or Spicy. We customize every dish to your preference.' },
]

export default async function AboutPage() {
  const s = await getSettings()
  const paragraphs = s.aboutText.split(/\n\s*\n/).filter(Boolean)

  return (
    <div className="min-h-screen pt-16 md:pt-20 page-transition">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <div className="text-center mb-12">
          <p className="text-accent text-sm font-semibold tracking-widest uppercase mb-2">Our Story</p>
          <h1 className="font-heading text-4xl sm:text-5xl font-bold text-text-primary mb-4">About Tadka 96</h1>
          {s.taglineShort && <p className="font-heading text-xl text-secondary italic">&ldquo;{s.taglineShort}&rdquo;</p>}
        </div>

        <div className="grid md:grid-cols-2 gap-10 mb-14">
          <div>
            <h2 className="font-heading text-2xl font-bold text-text-primary mb-4">The Mother-Son Story</h2>
            <div className="space-y-4 text-text-secondary leading-relaxed">
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              <p>
                Every dish we serve carries a story — a memory of family gatherings, of spices carefully selected, of
                love poured into every pot. Food is more than sustenance; it&apos;s a connection to culture, to family,
                and to community.
              </p>
              <p>
                The &ldquo;96&rdquo; in our name is a tribute to a year that inspired us and the memories we hold dear.
                And the flame? That&apos;s the Tadka — the tempering, the final flourish that elevates every dish from
                good to extraordinary.
              </p>
              {s.taglineMain && (
                <blockquote className="border-l-4 border-accent pl-4 italic text-text-primary">&ldquo;{s.taglineMain}&rdquo;</blockquote>
              )}
            </div>
          </div>

          <div className="space-y-4">
            {features.map((f) => (
              <div key={f.title} className="flex items-start gap-3 bg-card-bg rounded-xl p-4 border border-white/10">
                <span className="text-2xl mt-0.5" aria-hidden="true">{f.icon}</span>
                <div>
                  <p className="text-text-primary font-semibold">{f.title}</p>
                  <p className="text-text-secondary text-sm">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {s.cateringEnabled && (
          <div className="bg-gradient-to-r from-primary/10 via-accent/5 to-secondary/10 rounded-2xl border border-white/10 p-6 sm:p-8 mb-10">
            <h2 className="font-heading text-2xl font-bold text-text-primary mb-2">Catering Services</h2>
            <p className="text-text-secondary mb-4">
              {s.cateringText} Whether it&apos;s a wedding, birthday, corporate event, or family gathering, we bring
              the flavors of Tadka 96 right to your venue.
            </p>
            <Link
              href="/catering"
              className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-6 py-3 rounded-full text-sm transition-colors"
            >
              Plan Your Event
            </Link>
          </div>
        )}

        <div className="mb-10">
          <h2 className="font-heading text-2xl font-bold text-text-primary mb-4">Find Us</h2>
          <MapEmbed src={s.mapsEmbedUrl} title="Map showing Tadka 96's location" />
          <p className="text-text-secondary text-sm mt-2 text-center">
            <a href={s.mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
              {s.address}
            </a>
          </p>
        </div>

        <div className="text-center">
          <p className="text-text-secondary mb-4">Have questions? We&apos;d love to hear from you.</p>
          <Link href="/contact" className="inline-flex items-center gap-2 bg-accent hover:bg-accent-dark text-dark-bg font-semibold px-6 py-3 rounded-full transition-colors">
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  )
}
