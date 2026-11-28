import 'server-only'
import { unstable_cache } from 'next/cache'
import { prisma } from '@/lib/prisma'

// All public data loaders are cached and tagged so admin edits can refresh
// them instantly (see revalidateSite in lib/admin.ts). They never throw:
// a database hiccup degrades to empty content instead of a 500 page.

async function safe<T>(label: string, fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn()
  } catch (error) {
    console.error(`[data] ${label} failed:`, error)
    return fallback
  }
}

const itemSelect = {
  id: true,
  name: true,
  description: true,
  price: true,
  priceSmall: true,
  priceLarge: true,
  image: true,
  isBestSeller: true,
  isSpicy: true,
  isVegetarian: true,
  isAvailable: true,
  sortOrder: true,
} as const

const loadMenu = unstable_cache(
  () =>
    prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        slug: true,
        note: true,
        items: { orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }], select: itemSelect },
      },
    }),
  ['public-menu'],
  { tags: ['menu'], revalidate: 300 }
)

export type PublicCategory = Awaited<ReturnType<typeof loadMenu>>[number]
export type PublicMenuItem = PublicCategory['items'][number]

export async function getMenu(): Promise<PublicCategory[]> {
  const categories = await safe('menu', loadMenu, [])
  return categories.filter((c) => c.items.length > 0)
}

export async function getBestSellers(limit = 6) {
  const menu = await getMenu()
  return menu
    .flatMap((c) => c.items.filter((i) => i.isBestSeller && i.isAvailable).map((i) => ({ ...i, category: { slug: c.slug } })))
    .slice(0, limit)
}

export async function getGalleryPhotos() {
  const menu = await getMenu()
  const seen = new Set<string>()
  const photos: { src: string; label: string; alt: string }[] = []
  for (const cat of menu) {
    for (const item of cat.items) {
      if (!item.image || seen.has(item.image)) continue
      seen.add(item.image)
      photos.push({
        src: item.image,
        label: item.name,
        alt: item.description ? `${item.name} — ${item.description}` : item.name,
      })
    }
  }
  return photos
}

const loadSpecials = unstable_cache(
  () =>
    prisma.special.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    }),
  ['public-specials'],
  { tags: ['specials'], revalidate: 300 }
)

export async function getActiveSpecials() {
  const specials = await safe('specials', loadSpecials, [])
  const now = Date.now()
  return specials.filter(
    (s) =>
      (!s.startsAt || new Date(s.startsAt).getTime() <= now) &&
      (!s.endsAt || new Date(s.endsAt).getTime() >= now)
  )
}
