export function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str
  return str.slice(0, maxLength) + '...'
}

/** A page on this site (/menu) or an http(s) web address — never javascript:, data: or //other-site. */
export const isSafeLink = (v: string) => /^\/(?![/\\])\S*$/.test(v) || /^https?:\/\/\S+$/i.test(v)
