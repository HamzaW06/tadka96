// next/image only optimizes local images and hosts listed in next.config.js.
// Any other absolute URL is rendered unoptimized instead of crashing the page.
const OPTIMIZED_HOSTS = ['images.pexels.com']

export function isOptimizable(src: string): boolean {
  if (src.startsWith('/')) return true
  try {
    return OPTIMIZED_HOSTS.includes(new URL(src).hostname)
  } catch {
    return false
  }
}
