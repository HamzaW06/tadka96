import 'server-only'
import { unstable_cache } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { DEFAULT_SETTINGS, DEFAULT_REVIEWS, type ReviewEntry } from '@/lib/settings-defaults'
import { parseSpecialDates, parseWeekHours, type HoursConfig } from '@/lib/hours'

export interface SiteSettings {
  name: string
  address: string
  addressLine1: string
  addressLine2: string
  phone: string
  phoneHref: string
  email: string
  notificationEmail: string
  instagramUrl: string
  instagramHandle: string
  facebookUrl: string
  tiktokUrl: string
  hoursConfig: HoursConfig
  announcement: { enabled: boolean; text: string; link: string; style: 'info' | 'warning' | 'promo' }
  taglineShort: string
  taglineMain: string
  taglineHindi: string
  aboutText: string
  cateringEnabled: boolean
  cateringText: string
  gratuityNote: string
  menuNote: string
  onlineOrderUrl: string
  doordashUrl: string
  ubereatsUrl: string
  grubhubUrl: string
  mapsUrl: string
  mapsEmbedUrl: string
  reviewUrl: string
  googleRating: string
  googleReviewCount: string
  reviews: ReviewEntry[]
  siteUrl: string
}

function resolveSiteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL
  // On Vercel these are set automatically; the production URL follows any custom
  // domain added later, so nothing needs updating when tadka96.com goes live.
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`
  return 'http://localhost:3000'
}

// trim(): values pasted into hosting dashboards often carry a trailing newline
export const SITE_URL = resolveSiteUrl().trim().replace(/\/$/, '')

const loadRawSettings = unstable_cache(
  async () => {
    const rows = await prisma.setting.findMany()
    return Object.fromEntries(rows.map((r) => [r.key, r.value])) as Record<string, string>
  },
  ['site-settings'],
  { tags: ['settings'], revalidate: 300 }
)

function telHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, '')
  if (!digits) return ''
  if (digits.startsWith('+')) return `tel:${digits}`
  if (digits.length === 10) return `tel:+1${digits}`
  if (digits.length === 11 && digits.startsWith('1')) return `tel:+${digits}`
  return `tel:${digits}`
}

function parseReviews(raw: string | undefined): ReviewEntry[] {
  try {
    const arr = raw ? JSON.parse(raw) : DEFAULT_REVIEWS
    if (!Array.isArray(arr)) return DEFAULT_REVIEWS
    return arr
      .filter((r) => r && typeof r.name === 'string' && typeof r.text === 'string' && r.text.trim())
      .map((r) => ({
        name: r.name,
        text: r.text,
        rating: Math.min(5, Math.max(1, Number(r.rating) || 5)),
        source: typeof r.source === 'string' ? r.source : undefined,
        date: typeof r.date === 'string' ? r.date : undefined,
      }))
  } catch {
    return DEFAULT_REVIEWS
  }
}

export function parseSettings(stored: Record<string, string>): SiteSettings {
  // Stored values win; blank strings for optional links are respected.
  const raw = { ...DEFAULT_SETTINGS, ...stored }
  const get = (k: string) => (raw[k] ?? '').trim()

  const address = get('address')
  const commaIdx = address.indexOf(',')
  const addressLine1 = commaIdx > 0 ? address.slice(0, commaIdx).trim() : address
  const addressLine2 = commaIdx > 0 ? address.slice(commaIdx + 1).trim() : ''
  const encodedAddress = encodeURIComponent(`Tadka 96, ${address}`)
  const style = get('announcement_style')

  let name = get('restaurant_name') || 'Tadka 96'
  // Older databases stored the long form; keep the brand name short for display.
  name = name.split(' — ')[0].trim() || 'Tadka 96'

  return {
    name,
    address,
    addressLine1,
    addressLine2,
    phone: get('phone'),
    phoneHref: telHref(get('phone')),
    email: get('email'),
    notificationEmail: get('notification_email') || get('email'),
    instagramUrl: get('instagram'),
    instagramHandle: get('instagram_handle'),
    facebookUrl: get('facebook'),
    tiktokUrl: get('tiktok_url'),
    hoursConfig: {
      hours: parseWeekHours(raw.hours),
      specialDates: parseSpecialDates(raw.special_hours),
      temporarilyClosed: get('temporarily_closed') === 'true',
      closedMessage: get('closed_message'),
      timezone: get('timezone') || 'America/Chicago',
    },
    announcement: {
      enabled: get('announcement_enabled') === 'true' && !!get('announcement_text'),
      text: get('announcement_text'),
      link: get('announcement_link'),
      style: style === 'info' || style === 'warning' ? style : 'promo',
    },
    taglineShort: get('tagline_short'),
    taglineMain: get('tagline_main'),
    taglineHindi: get('tagline_hindi'),
    aboutText: get('about_text'),
    cateringEnabled: get('catering_available') !== 'false',
    cateringText: get('catering_text'),
    gratuityNote: get('gratuity_note'),
    menuNote: get('menu_note'),
    onlineOrderUrl: get('online_order_url'),
    doordashUrl: get('doordash_url'),
    ubereatsUrl: get('ubereats_url'),
    grubhubUrl: get('grubhub_url'),
    mapsUrl: get('google_maps_url') || `https://maps.google.com/?q=${encodedAddress}`,
    mapsEmbedUrl: `https://www.google.com/maps?q=${encodedAddress}&output=embed`,
    reviewUrl: get('google_review_url') || get('google_maps_url'),
    googleRating: get('google_rating'),
    googleReviewCount: get('google_review_count'),
    reviews: parseReviews(raw.reviews),
    siteUrl: SITE_URL,
  }
}

/**
 * Site settings merged over defaults. Never throws: if the database is
 * unreachable the site still renders with the default content.
 */
export async function getSettings(): Promise<SiteSettings> {
  try {
    return parseSettings(await loadRawSettings())
  } catch (error) {
    console.error('[settings] Falling back to defaults:', error)
    return parseSettings({})
  }
}

/** Uncached raw settings for the admin editor. */
export async function getRawSettingsForAdmin(): Promise<Record<string, string>> {
  const rows = await prisma.setting.findMany()
  return { ...DEFAULT_SETTINGS, ...Object.fromEntries(rows.map((r) => [r.key, r.value])) }
}
