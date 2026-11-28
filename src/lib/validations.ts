import { z } from 'zod'
import { SETTING_KEYS } from '@/lib/settings-defaults'
import { isSafeLink } from '@/lib/utils'

const trimmed = (max: number) => z.string().trim().max(max)
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => (v ? v : null))

/** Accepts a site-relative path (/images/…, /media/…) or an http(s) URL. */
const imageRef = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => v === '' || v.startsWith('/') || /^https?:\/\//i.test(v), 'Image must be an uploaded photo or a web link starting with https://')
  .optional()
  .nullable()
  .transform((v) => (v ? v : null))

// Note: z.coerce.number() turns "" into 0, so blanks are handled explicitly.
const isBlank = (v: unknown) => v === '' || v === null || v === undefined || (typeof v === 'string' && !v.trim())
const toNumber = (v: unknown) => (typeof v === 'string' ? Number(v.trim()) : v)

const money = z.preprocess(
  (v) => (isBlank(v) ? undefined : toNumber(v)),
  z.number({ error: 'Price is required' }).min(0, 'Price must be positive').max(9999.99, 'Price is too high')
)
const optionalMoney = z.preprocess(
  (v) => (isBlank(v) ? null : toNumber(v)),
  z.number({ error: 'Size prices must be numbers' }).min(0).max(9999.99).nullable()
)

/** Honeypot: real visitors never fill this hidden field. */
const honeypot = z.string().max(500).optional()

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name too long')
    .refine((v) => !/[<>{};=]/.test(v), 'Name contains invalid characters'),
  email: z.string().trim().toLowerCase().email('Please enter a valid email address').max(200),
  phone: trimmed(40).optional(),
  subject: z.string().trim().min(2, 'Subject must be at least 2 characters').max(200),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(3000),
  website: honeypot,
})

export const cateringSchema = z.object({
  name: contactSchema.shape.name,
  email: contactSchema.shape.email,
  phone: z.string().trim().min(7, 'Please enter a phone number so we can reach you').max(40),
  eventType: z.string().trim().min(1, 'Please choose an event type').max(80),
  guestCount: z.string().trim().min(1, 'Please choose a guest count').max(40),
  eventDate: trimmed(20).optional(),
  venue: trimmed(300).optional(),
  dietaryNotes: trimmed(500).optional(),
  message: trimmed(3000).optional(),
  website: honeypot,
})

const menuItemBase = z.object({
  name: z.string().trim().min(1, 'Name is required').max(200),
  description: optionalText(600),
  price: money,
  priceSmall: optionalMoney,
  priceLarge: optionalMoney,
  image: imageRef,
  categoryId: z.string().min(1, 'Category is required'),
  isBestSeller: z.boolean(),
  isSpicy: z.boolean(),
  isVegetarian: z.boolean(),
  isAvailable: z.boolean(),
})

export const menuItemSchema = menuItemBase.extend({
  isBestSeller: z.boolean().default(false),
  isSpicy: z.boolean().default(false),
  isVegetarian: z.boolean().default(false),
  isAvailable: z.boolean().default(true),
})

// No defaults here: zod v4 applies defaults inside .partial(), which would
// reset other flags when toggling a single field.
export const menuItemUpdateSchema = menuItemBase.partial()

export const categorySchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  note: optionalText(500),
})

export const reorderSchema = z.object({
  ids: z.array(z.string().min(1)).min(1).max(1000),
})

export const specialSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(150),
  description: optionalText(600),
  price: optionalText(40),
  badge: optionalText(40),
  image: imageRef,
  isActive: z.boolean(),
  startsAt: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v ? new Date(v) : null))
    .refine((d) => d === null || !isNaN(d.getTime()), 'Invalid start date'),
  endsAt: z
    .string()
    .optional()
    .nullable()
    .transform((v) => (v ? new Date(v) : null))
    .refine((d) => d === null || !isNaN(d.getTime()), 'Invalid end date'),
})

export const specialUpdateSchema = specialSchema.partial()

export const inquiryUpdateSchema = z.object({
  isRead: z.boolean().optional(),
  status: z.enum(['new', 'contacted', 'booked', 'closed']).optional(),
  notes: z.string().max(5000).optional().nullable(),
})

const URL_KEYS = new Set([
  'instagram',
  'facebook',
  'tiktok_url',
  'online_order_url',
  'doordash_url',
  'ubereats_url',
  'grubhub_url',
  'google_maps_url',
  'google_review_url',
])
const EMAIL_KEYS = new Set(['email', 'notification_email'])
/** Links that may point to a page on this site (/menu) or another website (https://…). */
const LINK_KEYS = new Set(['announcement_link'])
const LONG_KEYS = new Set(['hours', 'special_hours', 'reviews', 'about_text'])

/**
 * Validates a partial settings update. Unknown keys are rejected with a clear
 * message instead of being silently dropped, and optional links/emails may be
 * left blank.
 */
export function validateSettings(input: unknown): { data: Record<string, string> } | { error: string } {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { error: 'Invalid settings payload' }
  const out: Record<string, string> = {}
  for (const [key, rawValue] of Object.entries(input as Record<string, unknown>)) {
    if (!SETTING_KEYS.includes(key)) continue // ignore legacy/unknown keys from older forms
    if (rawValue === null || rawValue === undefined) continue
    const value = typeof rawValue === 'string' ? rawValue.trim() : String(rawValue)
    const max = LONG_KEYS.has(key) ? 20000 : 1000
    if (value.length > max) return { error: `${key.replace(/_/g, ' ')} is too long` }
    if (value && URL_KEYS.has(key) && !/^https?:\/\/\S+$/i.test(value)) {
      return { error: `${key.replace(/_/g, ' ')} must be a full link starting with https://` }
    }
    if (value && LINK_KEYS.has(key) && !isSafeLink(value)) {
      return { error: `${key.replace(/_/g, ' ')} must be a page like /menu or a full link starting with https://` }
    }
    if (value && EMAIL_KEYS.has(key) && !z.string().email().safeParse(value).success) {
      return { error: `${key.replace(/_/g, ' ')} is not a valid email address` }
    }
    if (['hours', 'special_hours', 'reviews'].includes(key)) {
      try {
        JSON.parse(value || 'null')
      } catch {
        return { error: `${key} is not valid` }
      }
    }
    out[key] = value
  }
  return { data: out }
}

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: z.string().min(10, 'New password must be at least 10 characters').max(200),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] })

export const newUserSchema = z.object({
  name: trimmed(100).optional(),
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password: z.string().min(10, 'Password must be at least 10 characters').max(200),
})

export type MenuItemInput = z.infer<typeof menuItemSchema>
