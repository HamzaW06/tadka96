'use client'

import { useMemo, useState, type FormEvent } from 'react'
import MenuItemForm, { type EditableItem } from '@/components/admin/MenuItemForm'
import { api, btnDanger, btnPrimary, btnSecondary, cardClass, Field, inputClass, Modal, useToast } from '@/components/admin/ui'
import { formatPrice } from '@/lib/utils'

interface Category {
  id: string
  name: string
  slug: string
  note: string | null
  sortOrder: number
  _count?: { items: number }
}

interface MenuItem {
  id: string
  name: string
  description: string | null
  price: number
  priceSmall: number | null
  priceLarge: number | null
  image: string | null
  categoryId: string
  isBestSeller: boolean
  isSpicy: boolean
  isVegetarian: boolean
  isAvailable: boolean
  sortOrder: number
  category: { id: string; name: string; slug: string }
}

interface Props {
  initialCategories: Category[]
  initialItems: MenuItem[]
  initialFilter: 'all' | 'soldout'
}

const toEditable = (i: MenuItem): Partial<EditableItem> => ({
  id: i.id,
  name: i.name,
  description: i.description || '',
  price: String(i.price),
  priceSmall: i.priceSmall?.toString() || '',
  priceLarge: i.priceLarge?.toString() || '',
  categoryId: i.categoryId,
  image: i.image || '',
  isBestSeller: i.isBestSeller,
  isSpicy: i.isSpicy,
  isVegetarian: i.isVegetarian,
  isAvailable: i.isAvailable,
})

function ArrowButtons({ onUp, onDown, disabledUp, disabledDown, label }: { onUp: () => void; onDown: () => void; disabledUp: boolean; disabledDown: boolean; label: string }) {
  const cls = 'w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-20 disabled:hover:bg-white/5 text-text-secondary flex items-center justify-center'
  return (
    <div className="flex flex-col gap-1">
      <button type="button" onClick={onUp} disabled={disabledUp} className={cls} aria-label={`Move ${label} up`}>▲</button>
      <button type="button" onClick={onDown} disabled={disabledDown} className={cls} aria-label={`Move ${label} down`}>▼</button>
    </div>
  )
}

export default function AdminMenuClient({ initialCategories, initialItems, initialFilter }: Props) {
  const toast = useToast()
  const [tab, setTab] = useState<'items' | 'categories'>('items')
  const [items, setItems] = useState<MenuItem[]>(initialItems)
  const [categories, setCategories] = useState<Category[]>(initialCategories)
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'soldout'>(initialFilter)
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<Partial<EditableItem> | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [editingCategory, setEditingCategory] = useState<Partial<Category> | null>(null)

  const sortedCategories = useMemo(() => [...categories].sort((a, b) => a.sortOrder - b.sortOrder), [categories])
  const itemsByCategory = useMemo(() => {
    const map = new Map<string, MenuItem[]>()
    for (const c of sortedCategories) map.set(c.id, [])
    for (const i of items) map.get(i.categoryId)?.push(i)
    map.forEach((list) => list.sort((a, b) => a.sortOrder - b.sortOrder))
    return map
  }, [items, sortedCategories])

  const q = search.trim().toLowerCase()
  const filtering = q !== '' || statusFilter !== 'all'
  const matches = (i: MenuItem) =>
    (statusFilter === 'all' || !i.isAvailable) && (!q || i.name.toLowerCase().includes(q) || (i.description || '').toLowerCase().includes(q))

  // ── Item actions ─────────────────────────────────────────────────────────
  const patchItem = async (item: MenuItem, data: Partial<MenuItem>, message: string) => {
    setBusyId(item.id)
    const before = items
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, ...data } : i)))
    try {
      await api(`/api/admin/menu/${item.id}`, { method: 'PUT', body: data })
      toast(message)
    } catch (e) {
      setItems(before)
      toast(e instanceof Error ? e.message : 'Update failed', 'error')
    } finally {
      setBusyId(null)
    }
  }

  const deleteItem = async (item: MenuItem) => {
    if (!confirm(`Delete “${item.name}” from the menu? This can't be undone.\n\nTip: to hide it temporarily, mark it Sold out instead.`)) return
    setBusyId(item.id)
    try {
      await api(`/api/admin/menu/${item.id}`, { method: 'DELETE' })
      setItems((prev) => prev.filter((i) => i.id !== item.id))
      toast(`Deleted ${item.name}`)
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Delete failed', 'error')
    } finally {
      setBusyId(null)
    }
  }

  const moveItem = async (categoryId: string, index: number, dir: -1 | 1) => {
    const list = [...(itemsByCategory.get(categoryId) || [])]
    const target = index + dir
    if (target < 0 || target >= list.length) return
    ;[list[index], list[target]] = [list[target], list[index]]
    const order = new Map(list.map((i, idx) => [i.id, idx + 1]))
    const before = items
    setItems((prev) => prev.map((i) => (order.has(i.id) ? { ...i, sortOrder: order.get(i.id)! } : i)))
    try {
      await api('/api/admin/menu/reorder', { method: 'PUT', body: { ids: list.map((i) => i.id) } })
    } catch (e) {
      setItems(before)
      toast(e instanceof Error ? e.message : 'Reorder failed', 'error')
    }
  }

  const onItemSaved = (saved: unknown) => {
    const item = saved as MenuItem
    setItems((prev) => (prev.some((i) => i.id === item.id) ? prev.map((i) => (i.id === item.id ? item : i)) : [...prev, item]))
    toast(editing?.id ? `Saved ${item.name}` : `Added ${item.name}`)
    setEditing(null)
  }

  // ── Category actions ────────────────────────────────────────────────────
  const saveCategory = async (e: FormEvent) => {
    e.preventDefault()
    if (!editingCategory) return
    try {
      const body = { name: editingCategory.name || '', note: editingCategory.note || '' }
      const saved = editingCategory.id
        ? await api<Category>(`/api/admin/categories/${editingCategory.id}`, { method: 'PUT', body })
        : await api<Category>('/api/admin/categories', { method: 'POST', body })
      setCategories((prev) => (prev.some((c) => c.id === saved.id) ? prev.map((c) => (c.id === saved.id ? saved : c)) : [...prev, saved]))
      // keep item category labels in sync
      setItems((prev) => prev.map((i) => (i.categoryId === saved.id ? { ...i, category: { ...i.category, name: saved.name } } : i)))
      toast(editingCategory.id ? 'Category saved' : 'Category added')
      setEditingCategory(null)
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to save category', 'error')
    }
  }

  const deleteCategory = async (cat: Category) => {
    const count = itemsByCategory.get(cat.id)?.length || 0
    if (count > 0) {
      toast(`Move or delete the ${count} item(s) in “${cat.name}” first.`, 'error')
      return
    }
    if (!confirm(`Delete the “${cat.name}” category?`)) return
    try {
      await api(`/api/admin/categories/${cat.id}`, { method: 'DELETE' })
      setCategories((prev) => prev.filter((c) => c.id !== cat.id))
      toast('Category deleted')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Delete failed', 'error')
    }
  }

  const moveCategory = async (index: number, dir: -1 | 1) => {
    const list = [...sortedCategories]
    const target = index + dir
    if (target < 0 || target >= list.length) return
    ;[list[index], list[target]] = [list[target], list[index]]
    const before = categories
    setCategories(list.map((c, i) => ({ ...c, sortOrder: i + 1 })))
    try {
      await api('/api/admin/categories/reorder', { method: 'PUT', body: { ids: list.map((c) => c.id) } })
    } catch (err) {
      setCategories(before)
      toast(err instanceof Error ? err.message : 'Reorder failed', 'error')
    }
  }

  // ── Render helpers ──────────────────────────────────────────────────────
  const renderItem = (item: MenuItem, index: number, list: MenuItem[], showCategory: boolean) => (
    <li key={item.id} className={`flex items-center gap-3 p-3 ${busyId === item.id ? 'opacity-60' : ''}`}>
      {!filtering && (
        <ArrowButtons
          label={item.name}
          onUp={() => moveItem(item.categoryId, index, -1)}
          onDown={() => moveItem(item.categoryId, index, 1)}
          disabledUp={index === 0}
          disabledDown={index === list.length - 1}
        />
      )}
      <button
        type="button"
        onClick={() => setEditing(toEditable(item))}
        className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden bg-dark-bg border border-white/10 shrink-0"
        aria-label={`Edit ${item.name}`}
      >
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.image} alt="" className={`w-full h-full object-cover ${item.isAvailable ? '' : 'grayscale'}`} loading="lazy" />
        ) : (
          <span className="text-text-secondary/75 text-[10px]">No photo</span>
        )}
      </button>
      <div className="min-w-0 flex-1">
        <button type="button" onClick={() => setEditing(toEditable(item))} className="text-left">
          <p className={`font-medium text-sm sm:text-base ${item.isAvailable ? 'text-text-primary' : 'text-text-secondary line-through'}`}>{item.name}</p>
        </button>
        <p className="text-xs text-text-secondary flex flex-wrap gap-x-2 gap-y-0.5 items-center">
          <span className="text-accent font-semibold">
            {item.priceSmall != null && item.priceLarge != null
              ? `${formatPrice(item.priceSmall)} / ${formatPrice(item.priceLarge)}`
              : formatPrice(item.price)}
          </span>
          {showCategory && <span>{item.category.name}</span>}
          {item.isVegetarian && <span title="Vegetarian">🌿</span>}
          {item.isSpicy && <span title="Spicy">🌶️</span>}
          {!item.image && <span className="text-amber-400/80">needs photo</span>}
        </p>
      </div>
      <div className="flex flex-col sm:flex-row items-end sm:items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => patchItem(item, { isAvailable: !item.isAvailable }, item.isAvailable ? `${item.name} marked sold out` : `${item.name} is back on`)}
          disabled={busyId === item.id}
          className={`text-xs px-3 py-1.5 rounded-full font-semibold border transition-colors ${
            item.isAvailable
              ? 'bg-green-900/30 border-green-700/40 text-green-400 hover:bg-green-900/50'
              : 'bg-red-900/30 border-red-700/40 text-red-300 hover:bg-red-900/50'
          }`}
          title="Tap to toggle"
        >
          {item.isAvailable ? 'Available' : 'Sold out'}
        </button>
        <button
          type="button"
          onClick={() => patchItem(item, { isBestSeller: !item.isBestSeller }, item.isBestSeller ? 'Removed from best sellers' : 'Added to best sellers')}
          disabled={busyId === item.id}
          className={`text-xs px-2.5 py-1.5 rounded-full border ${item.isBestSeller ? 'bg-secondary/20 border-secondary/40 text-secondary' : 'border-white/10 text-text-secondary/75 hover:text-text-secondary'}`}
          aria-pressed={item.isBestSeller}
          title="Best seller (shown on homepage)"
        >
          ⭐
        </button>
        <div className="hidden sm:flex">
          <button type="button" onClick={() => setEditing(toEditable(item))} className="text-accent hover:text-secondary text-xs font-medium px-2 py-1.5">Edit</button>
          <button type="button" onClick={() => deleteItem(item)} className="text-red-400 hover:text-red-300 text-xs font-medium px-2 py-1.5">Delete</button>
        </div>
      </div>
    </li>
  )

  const visibleCategories = activeCategory === 'all' ? sortedCategories : sortedCategories.filter((c) => c.id === activeCategory)

  return (
    <div>
      <div className="flex gap-1 mb-5 bg-card-bg rounded-2xl border border-white/10 p-1 w-fit" role="tablist">
        {(['items', 'categories'] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-colors ${tab === t ? 'bg-primary text-white' : 'text-text-secondary hover:text-text-primary'}`}
          >
            {t === 'items' ? `Dishes (${items.length})` : `Categories (${categories.length})`}
          </button>
        ))}
      </div>

      {tab === 'items' ? (
        <>
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <input
              type="search"
              placeholder="Search dishes…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`${inputClass} flex-1 min-w-[180px]`}
            />
            <button
              type="button"
              onClick={() => setStatusFilter(statusFilter === 'soldout' ? 'all' : 'soldout')}
              aria-pressed={statusFilter === 'soldout'}
              className={statusFilter === 'soldout' ? `${btnSecondary} !border-red-700/60 !text-red-300` : btnSecondary}
            >
              Sold out only ({items.filter((i) => !i.isAvailable).length})
            </button>
            <button
              type="button"
              onClick={() => setEditing({ categoryId: activeCategory !== 'all' ? activeCategory : sortedCategories[0]?.id })}
              className={btnPrimary}
              disabled={categories.length === 0}
            >
              + Add Dish
            </button>
          </div>

          <div className="flex gap-2 overflow-x-auto category-tabs pb-3 mb-2">
            {[{ id: 'all', name: 'All' }, ...sortedCategories].map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveCategory(c.id)}
                className={`shrink-0 text-xs font-medium px-3 py-1.5 rounded-full transition-colors ${
                  activeCategory === c.id ? 'bg-primary text-white' : 'bg-white/5 text-text-secondary hover:bg-white/10'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          {!filtering && <p className="text-xs text-text-secondary/70 mb-3">Use ▲ ▼ to change the order dishes appear on the menu.</p>}

          <div className="space-y-4">
            {visibleCategories.map((cat) => {
              const list = itemsByCategory.get(cat.id) || []
              const shown = list.filter(matches)
              if (filtering && shown.length === 0) return null
              return (
                <section key={cat.id} className={cardClass}>
                  <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                    <h2 className="font-semibold text-text-primary">
                      {cat.name} <span className="text-text-secondary text-sm font-normal">({list.length})</span>
                    </h2>
                    <button type="button" onClick={() => setEditing({ categoryId: cat.id })} className="text-accent text-xs font-medium hover:underline">
                      + Add here
                    </button>
                  </div>
                  {shown.length === 0 ? (
                    <p className="p-4 text-sm text-text-secondary">No dishes yet.</p>
                  ) : (
                    <ul className="divide-y divide-white/5">
                      {(filtering ? shown : list).map((item, idx, arr) => renderItem(item, idx, arr, false))}
                    </ul>
                  )}
                </section>
              )
            })}
            {filtering && !visibleCategories.some((c) => (itemsByCategory.get(c.id) || []).some(matches)) && (
              <p className="text-center text-text-secondary py-10">No dishes match.</p>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="flex justify-between items-center mb-4 gap-3">
            <p className="text-sm text-text-secondary">Categories are the sections of your menu. Use ▲ ▼ to reorder them.</p>
            <button type="button" onClick={() => setEditingCategory({ name: '', note: '' })} className={btnPrimary}>
              + Add Category
            </button>
          </div>
          <ul className={`${cardClass} divide-y divide-white/5`}>
            {sortedCategories.map((cat, idx) => (
              <li key={cat.id} className="flex items-center gap-3 p-3">
                <ArrowButtons
                  label={cat.name}
                  onUp={() => moveCategory(idx, -1)}
                  onDown={() => moveCategory(idx, 1)}
                  disabledUp={idx === 0}
                  disabledDown={idx === sortedCategories.length - 1}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-text-primary font-medium">
                    {cat.name} <span className="text-text-secondary text-sm font-normal">· {itemsByCategory.get(cat.id)?.length || 0} dishes</span>
                  </p>
                  {cat.note && <p className="text-text-secondary text-xs truncate">{cat.note}</p>}
                </div>
                <button type="button" onClick={() => setEditingCategory(cat)} className="text-accent text-xs font-medium px-2 py-1.5">Edit</button>
                <button type="button" onClick={() => deleteCategory(cat)} className={btnDanger}>Delete</button>
              </li>
            ))}
          </ul>
        </>
      )}

      {editing && (
        <Modal title={editing.id ? `Edit ${editing.name}` : 'Add a Dish'} onClose={() => setEditing(null)}>
          <MenuItemForm categories={sortedCategories} initial={editing} onSaved={onItemSaved} onCancel={() => setEditing(null)} />
          {editing.id && (
            <button
              type="button"
              onClick={() => {
                const item = items.find((i) => i.id === editing.id)
                if (item) {
                  setEditing(null)
                  deleteItem(item)
                }
              }}
              className={`${btnDanger} w-full mt-3`}
            >
              Delete this dish
            </button>
          )}
        </Modal>
      )}

      {editingCategory && (
        <Modal title={editingCategory.id ? 'Edit Category' : 'Add Category'} onClose={() => setEditingCategory(null)}>
          <form onSubmit={saveCategory} className="space-y-4">
            <Field label="Name *">
              <input
                required
                value={editingCategory.name || ''}
                onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                className={inputClass}
                placeholder="e.g. Tadka Bites"
              />
            </Field>
            <Field label="Note (optional)" hint="Shown under the category heading, e.g. “All entrees served with rice and naan”.">
              <input
                value={editingCategory.note || ''}
                onChange={(e) => setEditingCategory({ ...editingCategory, note: e.target.value })}
                className={inputClass}
              />
            </Field>
            <div className="flex gap-3">
              <button type="button" onClick={() => setEditingCategory(null)} className={`${btnSecondary} flex-1`}>Cancel</button>
              <button type="submit" className={`${btnPrimary} flex-1`}>Save</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
