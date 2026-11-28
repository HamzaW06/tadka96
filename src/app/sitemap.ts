import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/settings'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: [string, MetadataRoute.Sitemap[number]['changeFrequency'], number][] = [
    ['', 'weekly', 1.0],
    ['/menu', 'weekly', 0.9],
    ['/order', 'weekly', 0.9],
    ['/catering', 'monthly', 0.8],
    ['/gallery', 'monthly', 0.7],
    ['/about', 'monthly', 0.7],
    ['/faq', 'monthly', 0.6],
    ['/contact', 'monthly', 0.6],
  ]
  return pages.map(([path, changeFrequency, priority]) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency,
    priority,
  }))
}
