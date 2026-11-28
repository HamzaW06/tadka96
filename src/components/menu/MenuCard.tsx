import Image from 'next/image'
import Badge from '@/components/ui/Badge'
import SpiceIndicator from '@/components/menu/SpiceIndicator'
import MenuItemPlaceholder from '@/components/ui/MenuItemPlaceholder'
import { formatPrice } from '@/lib/utils'
import { isOptimizable } from '@/lib/image'

export interface MenuCardItem {
  id: string
  name: string
  description: string | null
  price: number
  priceSmall: number | null
  priceLarge: number | null
  image: string | null
  isBestSeller: boolean
  isSpicy: boolean
  isVegetarian?: boolean
  isAvailable: boolean
  category?: { slug: string }
}

export default function MenuCard({ item, priority = false }: { item: MenuCardItem; priority?: boolean }) {
  const hasSizes = item.priceSmall !== null && item.priceLarge !== null

  return (
    <article className={`menu-card bg-card-bg rounded-2xl overflow-hidden border border-white/5 flex flex-col h-full ${item.isAvailable ? '' : 'opacity-60'}`}>
      <div className="relative w-full aspect-video bg-card-bg overflow-hidden">
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
            className={`object-cover ${item.isAvailable ? '' : 'grayscale'}`}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
            priority={priority}
            unoptimized={!isOptimizable(item.image)}
          />
        ) : (
          <MenuItemPlaceholder name={item.name} categorySlug={item.category?.slug} />
        )}
        <div className="absolute top-2 left-2 flex gap-1 flex-wrap">
          {!item.isAvailable && <Badge variant="soldout">Sold out today</Badge>}
          {item.isBestSeller && item.isAvailable && <Badge variant="bestseller">⭐ Best Seller</Badge>}
        </div>
      </div>

      <div className="p-3 sm:p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <h3 className="text-text-primary font-semibold text-sm sm:text-base leading-snug">{item.name}</h3>
          <div className="text-right shrink-0">
            {hasSizes ? (
              <div className="text-xs text-text-secondary leading-tight">
                <span className="block">
                  <span className="text-text-secondary/60">Sm </span>
                  <span className="text-secondary font-semibold">{formatPrice(item.priceSmall!)}</span>
                </span>
                <span className="block">
                  <span className="text-text-secondary/60">Lg </span>
                  <span className="text-accent font-semibold">{formatPrice(item.priceLarge!)}</span>
                </span>
              </div>
            ) : (
              <span className="text-accent font-bold text-sm sm:text-base">{formatPrice(item.price)}</span>
            )}
          </div>
        </div>

        {item.description && (
          <p className="text-text-secondary text-xs sm:text-sm leading-relaxed line-clamp-3 flex-1">{item.description}</p>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-1">
          {item.isVegetarian && (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-green-400 bg-green-900/30 border border-green-700/40 px-1.5 py-0.5 rounded-full">
              🌿 Vegetarian
            </span>
          )}
          {item.isSpicy && <SpiceIndicator isSpicy />}
        </div>
      </div>
    </article>
  )
}
