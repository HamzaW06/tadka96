import { GoogleIcon, StarIcon, ExternalIcon } from '@/components/ui/Icons'
import type { ReviewEntry } from '@/lib/settings-defaults'

function StarRating({ count, size = 'w-4 h-4' }: { count: number; size?: string }) {
  return (
    <div className="flex gap-0.5" role="img" aria-label={`${count} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <StarIcon key={i} className={`${size} ${i < Math.round(count) ? 'text-yellow-400' : 'text-white/20'}`} />
      ))}
    </div>
  )
}

interface Props {
  reviews: ReviewEntry[]
  rating: string
  reviewCount: string
  reviewUrl: string
}

export default function ReviewsSection({ reviews, rating, reviewCount, reviewUrl }: Props) {
  if (reviews.length === 0) return null
  return (
    <section className="py-16 px-4 sm:px-6 bg-card-bg/30" aria-labelledby="reviews-heading">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-accent text-sm font-semibold tracking-widest uppercase mb-2">Reviews</p>
          <h2 id="reviews-heading" className="font-heading text-3xl sm:text-4xl font-bold text-text-primary mb-3">
            What Our Guests Say
          </h2>
          {rating && reviewUrl && (
            <a
              href={reviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full px-4 py-2 transition-colors"
            >
              <GoogleIcon />
              <StarRating count={Number(rating) || 5} size="w-3.5 h-3.5" />
              <span className="text-white font-bold text-sm">{rating}</span>
              <span className="text-text-secondary text-xs">
                on Google{reviewCount ? ` · ${reviewCount} reviews` : ''}
              </span>
              <ExternalIcon className="w-3.5 h-3.5 text-text-secondary" />
            </a>
          )}
        </div>

        <div className={`grid gap-5 mb-8 ${reviews.length >= 3 ? 'md:grid-cols-3' : reviews.length === 2 ? 'md:grid-cols-2 max-w-4xl mx-auto' : 'max-w-xl mx-auto'}`}>
          {reviews.slice(0, 6).map((review, i) => (
            <figure key={`${review.name}-${i}`} className="bg-card-bg rounded-2xl border border-white/10 p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shrink-0">
                  <span className="text-white font-bold text-sm">{review.name[0]?.toUpperCase()}</span>
                </div>
                {(!review.source || review.source.toLowerCase() === 'google') && <GoogleIcon className="w-5 h-5 mt-0.5" />}
              </div>
              <StarRating count={review.rating} />
              <blockquote className="text-text-secondary text-sm leading-relaxed flex-1">&ldquo;{review.text}&rdquo;</blockquote>
              <figcaption className="text-text-primary font-semibold text-sm">
                {review.name}
                {review.date && <span className="text-text-secondary/75 font-normal text-xs"> · {review.date}</span>}
              </figcaption>
            </figure>
          ))}
        </div>

        {reviewUrl && (
          <div className="text-center">
            <a
              href={reviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-white/20 hover:border-accent text-text-secondary hover:text-accent text-sm font-medium px-5 py-2.5 rounded-full transition-colors"
            >
              Leave Us a Review on Google
              <ExternalIcon className="w-4 h-4" />
            </a>
          </div>
        )}
      </div>
    </section>
  )
}
