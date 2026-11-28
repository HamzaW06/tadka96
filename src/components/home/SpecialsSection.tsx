import Image from 'next/image'
import Link from 'next/link'
import { isOptimizable } from '@/lib/image'

interface Special {
  id: string
  title: string
  description: string | null
  price: string | null
  badge: string | null
  image: string | null
}

export default function SpecialsSection({ specials }: { specials: Special[] }) {
  if (specials.length === 0) return null
  return (
    <section className="py-16 px-4 sm:px-6 max-w-7xl mx-auto" aria-labelledby="specials-heading">
      <div className="text-center mb-10">
        <p className="text-accent text-sm font-semibold tracking-widest uppercase mb-2">Don&apos;t Miss Out</p>
        <h2 id="specials-heading" className="font-heading text-3xl sm:text-4xl font-bold text-text-primary">
          Today&apos;s Specials
        </h2>
      </div>
      <div className={`grid gap-5 ${specials.length === 1 ? 'max-w-xl mx-auto' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
        {specials.map((s) => (
          <article
            key={s.id}
            className="relative bg-gradient-to-br from-primary/15 via-card-bg to-card-bg rounded-2xl border border-accent/30 overflow-hidden flex flex-col"
          >
            {s.image && (
              <div className="relative aspect-video">
                <Image
                  src={s.image}
                  alt={s.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, 33vw"
                  unoptimized={!isOptimizable(s.image)}
                />
              </div>
            )}
            <div className="p-5 flex flex-col gap-2 flex-1">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-heading text-xl font-bold text-text-primary">{s.title}</h3>
                {s.price && <span className="text-accent font-bold shrink-0">{s.price}</span>}
              </div>
              {s.badge && (
                <span className="self-start text-xs font-semibold bg-secondary/20 border border-secondary/40 text-secondary px-2 py-0.5 rounded-full">
                  {s.badge}
                </span>
              )}
              {s.description && <p className="text-text-secondary text-sm leading-relaxed">{s.description}</p>}
            </div>
          </article>
        ))}
      </div>
      <p className="text-center mt-6">
        <Link href="/order" className="text-accent hover:text-secondary font-semibold text-sm">Order now →</Link>
      </p>
    </section>
  )
}
