import Link from 'next/link'
import { ArrowRightIcon } from '@/components/ui/Icons'

const highlights = [
  { icon: '👩‍🍳', title: 'Mother-Son Duo', text: 'Family-founded, community-loved' },
  { icon: '🌿', title: '100% Halal Certified', text: 'All meat is Halal certified' },
  { icon: '🌶️', title: 'Spice Levels', text: 'Mild · Medium · Spicy — your choice!' },
  { icon: '🍽️', title: 'Indian Fusion', text: 'Traditional recipes, modern twists' },
]

export default function AboutSnippet({ aboutText, tagline }: { aboutText: string; tagline: string }) {
  const firstParagraph = aboutText.split(/\n\s*\n/)[0]
  return (
    <section className="py-16 px-4 sm:px-6 bg-warm-cream/5">
      <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-10 items-center">
        <div>
          <p className="text-accent text-sm font-semibold tracking-widest uppercase mb-3">Our Story</p>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-text-primary mb-4">Founded with Love &amp; Legacy</h2>
          {firstParagraph && <p className="text-text-secondary leading-relaxed mb-4">{firstParagraph}</p>}
          {tagline && (
            <p className="leading-relaxed mb-6 italic font-heading text-lg text-text-primary/80">&ldquo;{tagline}&rdquo;</p>
          )}
          <Link href="/about" className="inline-flex items-center gap-2 text-accent hover:text-secondary font-semibold transition-colors">
            Read Our Full Story
            <ArrowRightIcon className="w-4 h-4" />
          </Link>
        </div>
        <div className="bg-card-bg rounded-2xl p-6 border border-white/10 divide-y divide-white/10">
          {highlights.map((h) => (
            <div key={h.title} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <span className="text-3xl" aria-hidden="true">{h.icon}</span>
              <div>
                <p className="text-text-primary font-semibold">{h.title}</p>
                <p className="text-text-secondary text-sm">{h.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
