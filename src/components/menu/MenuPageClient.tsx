'use client'

import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import MenuSection from '@/components/menu/MenuSection'
import { SearchIcon } from '@/components/ui/Icons'
import type { MenuCardItem } from '@/components/menu/MenuCard'

interface Category {
  id: string
  name: string
  slug: string
  note: string | null
  items: MenuCardItem[]
}

type Filter = 'veg' | 'spicy' | 'best'

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'veg', label: '🌿 Vegetarian' },
  { id: 'spicy', label: '🌶️ Spicy' },
  { id: 'best', label: '⭐ Best Sellers' },
]

export default function MenuPageClient({ categories }: { categories: Category[] }) {
  const [activeSlug, setActiveSlug] = useState(categories[0]?.slug || '')
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState<Set<Filter>>(new Set())
  const barRef = useRef<HTMLDivElement>(null)

  const toggleFilter = (f: Filter) =>
    setFilters((prev) => {
      const next = new Set(prev)
      if (next.has(f)) next.delete(f)
      else next.add(f)
      return next
    })

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return categories
      .map((cat) => ({
        ...cat,
        items: cat.items.filter((item) => {
          if (filters.has('veg') && !item.isVegetarian) return false
          if (filters.has('spicy') && !item.isSpicy) return false
          if (filters.has('best') && !item.isBestSeller) return false
          if (!q) return true
          return item.name.toLowerCase().includes(q) || (item.description || '').toLowerCase().includes(q)
        }),
      }))
      .filter((cat) => cat.items.length > 0)
  }, [categories, query, filters])

  const totalVisible = visible.reduce((n, c) => n + c.items.length, 0)
  const filtering = query.trim() !== '' || filters.size > 0

  const stickyOffset = useCallback(() => {
    const header = document.querySelector('header')?.getBoundingClientRect().height ?? 80
    const bar = barRef.current?.getBoundingClientRect().height ?? 60
    return header + bar + 8
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      const offset = stickyOffset()
      for (const cat of visible) {
        const el = document.getElementById(`category-${cat.slug}`)
        if (!el) continue
        const rect = el.getBoundingClientRect()
        if (rect.top <= offset + 4 && rect.bottom > offset) {
          setActiveSlug(cat.slug)
          break
        }
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [visible, stickyOffset])

  const jumpTo = (slug: string) => {
    setActiveSlug(slug)
    const el = document.getElementById(`category-${slug}`)
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - stickyOffset(), behavior: 'smooth' })
  }

  return (
    <>
      <div
        ref={barRef}
        className="sticky top-[calc(4rem+var(--banner-h,0px))] md:top-[calc(5rem+var(--banner-h,0px))] z-30 bg-dark-bg/95 backdrop-blur-md border-b border-white/10 py-3 no-print"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
            <label className="relative flex-1">
              <span className="sr-only">Search the menu</span>
              <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search dishes (e.g. paneer, biryani)…"
                className="w-full bg-card-bg border border-white/10 focus:border-accent rounded-full pl-9 pr-4 py-2 text-sm text-text-primary outline-none"
              />
            </label>
            <div className="flex gap-2 overflow-x-auto category-tabs" role="group" aria-label="Dietary filters">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  onClick={() => toggleFilter(f.id)}
                  aria-pressed={filters.has(f.id)}
                  className={`shrink-0 text-xs font-medium px-3 py-2 rounded-full border transition-colors ${
                    filters.has(f.id)
                      ? 'bg-accent text-dark-bg border-accent'
                      : 'bg-white/5 text-text-secondary border-white/10 hover:text-text-primary'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2 overflow-x-auto category-tabs pb-0.5">
            {visible.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => jumpTo(cat.slug)}
                className={`shrink-0 text-sm font-medium px-4 py-1.5 rounded-full transition-all duration-200 ${
                  activeSlug === cat.slug
                    ? 'bg-primary text-white shadow-lg shadow-primary/25'
                    : 'bg-white/5 text-text-secondary hover:bg-white/10 hover:text-text-primary'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 divide-y divide-white/5">
        {filtering && (
          <p className="pt-6 text-sm text-text-secondary" aria-live="polite">
            {totalVisible} dish{totalVisible === 1 ? '' : 'es'} found.{' '}
            <button
              onClick={() => {
                setQuery('')
                setFilters(new Set())
              }}
              className="text-accent underline underline-offset-2 hover:text-secondary"
            >
              Clear filters
            </button>
          </p>
        )}
        {visible.length === 0 ? (
          <p className="py-16 text-center text-text-secondary">No dishes match your search.</p>
        ) : (
          visible.map((cat) => <MenuSection key={cat.id} category={cat} items={cat.items} />)
        )}
      </div>
    </>
  )
}
