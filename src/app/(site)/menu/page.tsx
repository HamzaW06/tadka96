import type { Metadata } from 'next'
import Link from 'next/link'
import MenuPageClient from '@/components/menu/MenuPageClient'
import { getMenu } from '@/lib/data'
import { getSettings } from '@/lib/settings'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Menu',
  description:
    'The full Tadka 96 menu — Halal Indian fusion classics: chicken curries, vegetarian dishes, wraps, appetizers, weekend biryani, drinks & desserts.',
  alternates: { canonical: '/menu' },
}

export default async function MenuPage() {
  const [categories, s] = await Promise.all([getMenu(), getSettings()])

  return (
    <div className="min-h-screen pt-16 md:pt-20 page-transition">
      <div className="py-10 px-4 sm:px-6 text-center max-w-3xl mx-auto">
        <p className="text-accent text-sm font-semibold tracking-widest uppercase mb-2">Explore</p>
        <h1 className="font-heading text-4xl sm:text-5xl font-bold text-text-primary mb-3">Our Menu</h1>
        {s.menuNote && <p className="text-text-secondary">{s.menuNote}</p>}
      </div>

      {categories.length === 0 ? (
        <div className="max-w-xl mx-auto px-4 text-center py-16">
          <p className="text-text-secondary mb-4">Our menu is being updated — please check back shortly or give us a call.</p>
          {s.phoneHref && (
            <a href={s.phoneHref} className="inline-block bg-primary text-white font-semibold px-6 py-3 rounded-full">
              Call {s.phone}
            </a>
          )}
        </div>
      ) : (
        <MenuPageClient categories={categories} />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="bg-card-bg rounded-xl p-4 border border-white/10 text-center text-text-secondary text-sm space-y-1">
          <p>🌶️ Spice preference? Just let us know — Mild, Medium, or Spicy — when you order.</p>
          {s.gratuityNote && <p>{s.gratuityNote}</p>}
          <p>
            Ready to eat?{' '}
            <Link href="/order" className="text-accent underline underline-offset-2 hover:text-secondary font-medium">Order pickup or delivery →</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
