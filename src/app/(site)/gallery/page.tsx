import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { getGalleryPhotos } from '@/lib/data'
import { isOptimizable } from '@/lib/image'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Gallery',
  description: 'See the food at Tadka 96 — Butter Chicken, Biryani, Samosa Chaat, and more. Halal Indian Fusion in League City, TX.',
  alternates: { canonical: '/gallery' },
}

export default async function GalleryPage() {
  const photos = await getGalleryPhotos()

  return (
    <div className="min-h-screen pt-16 md:pt-20 page-transition">
      <div className="py-10 px-4 sm:px-6 text-center max-w-3xl mx-auto">
        <p className="text-accent text-sm font-semibold tracking-widest uppercase mb-2">Food Gallery</p>
        <h1 className="font-heading text-4xl sm:text-5xl font-bold text-text-primary mb-3">Our Food</h1>
        <p className="text-text-secondary">Every dish is made fresh to order with 100% Halal certified meat. Come hungry — leave happy.</p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        {photos.length === 0 ? (
          <p className="text-center text-text-secondary py-10">Photos coming soon!</p>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {photos.map((photo, i) => (
              <figure key={photo.src} className="rounded-2xl overflow-hidden border border-white/5 group relative aspect-[4/3]">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  sizes="(max-width: 1024px) 50vw, 33vw"
                  priority={i < 3}
                  unoptimized={!isOptimizable(photo.src)}
                />
                <figcaption className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-dark-bg/90 to-transparent text-white font-semibold text-xs sm:text-sm">
                  {photo.label}
                </figcaption>
              </figure>
            ))}
          </div>
        )}

        <div className="text-center mt-12">
          <p className="text-text-secondary mb-4">Ready to taste it yourself?</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/menu" className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-6 py-3 rounded-full transition-colors">
              View Full Menu
            </Link>
            <Link href="/order" className="inline-flex items-center justify-center gap-2 border border-accent text-accent hover:bg-accent hover:text-dark-bg font-semibold px-6 py-3 rounded-full transition-colors">
              Order Now
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
