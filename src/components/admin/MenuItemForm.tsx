'use client'

import { useState, type FormEvent } from 'react'
import { api, btnPrimary, btnSecondary, Field, ImageUploader, inputClass, Toggle } from '@/components/admin/ui'

export interface EditableItem {
  id?: string
  name: string
  description: string
  price: string
  priceSmall: string
  priceLarge: string
  categoryId: string
  image: string
  isBestSeller: boolean
  isSpicy: boolean
  isVegetarian: boolean
  isAvailable: boolean
}

interface Props {
  categories: { id: string; name: string }[]
  initial?: Partial<EditableItem>
  onSaved: (item: unknown) => void
  onCancel: () => void
}

export default function MenuItemForm({ categories, initial, onSaved, onCancel }: Props) {
  const [form, setForm] = useState<EditableItem>({
    name: '',
    description: '',
    price: '',
    priceSmall: '',
    priceLarge: '',
    categoryId: categories[0]?.id || '',
    image: '',
    isBestSeller: false,
    isSpicy: false,
    isVegetarian: false,
    isAvailable: true,
    ...initial,
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [showSizes, setShowSizes] = useState(!!(initial?.priceSmall || initial?.priceLarge))
  const isEdit = !!initial?.id
  const set = <K extends keyof EditableItem>(k: K, v: EditableItem[K]) => setForm((f) => ({ ...f, [k]: v }))

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const saved = await api(isEdit ? `/api/admin/menu/${initial!.id}` : '/api/admin/menu', {
        method: isEdit ? 'PUT' : 'POST',
        body: {
          name: form.name,
          description: form.description,
          price: form.price,
          priceSmall: showSizes ? form.priceSmall : '',
          priceLarge: showSizes ? form.priceLarge : '',
          categoryId: form.categoryId,
          image: form.image,
          isBestSeller: form.isBestSeller,
          isSpicy: form.isSpicy,
          isVegetarian: form.isVegetarian,
          isAvailable: form.isAvailable,
        },
      })
      onSaved(saved)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="bg-red-900/20 border border-red-700/40 text-red-400 text-sm px-4 py-3 rounded-xl" role="alert">{error}</div>}

      <Field label="Dish name *">
        <input required value={form.name} onChange={(e) => set('name', e.target.value)} className={inputClass} placeholder="e.g. Butter Chicken" />
      </Field>

      <Field label="Description" hint="One or two sentences customers will see under the name.">
        <textarea rows={2} value={form.description} onChange={(e) => set('description', e.target.value)} className={`${inputClass} resize-none`} />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Price *">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary text-sm">$</span>
            <input
              type="number"
              inputMode="decimal"
              required
              step="0.01"
              min="0"
              value={form.price}
              onChange={(e) => set('price', e.target.value)}
              className={`${inputClass} pl-7`}
              placeholder="19.96"
            />
          </div>
        </Field>
        <Field label="Category *">
          <select required value={form.categoryId} onChange={(e) => set('categoryId', e.target.value)} className={inputClass}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </Field>
      </div>

      <div>
        <Toggle checked={showSizes} onChange={setShowSizes} label="Comes in small & large sizes" description="Shows both prices on the menu (e.g. drinks, ice cream)." />
        {showSizes && (
          <div className="grid grid-cols-2 gap-4 mt-3">
            <Field label="Small price">
              <input type="number" inputMode="decimal" step="0.01" min="0" value={form.priceSmall} onChange={(e) => set('priceSmall', e.target.value)} className={inputClass} />
            </Field>
            <Field label="Large price">
              <input type="number" inputMode="decimal" step="0.01" min="0" value={form.priceLarge} onChange={(e) => set('priceLarge', e.target.value)} className={inputClass} />
            </Field>
          </div>
        )}
      </div>

      <div>
        <span className="block text-text-secondary text-xs font-medium mb-1.5">Photo</span>
        <ImageUploader value={form.image} onChange={(url) => set('image', url)} />
      </div>

      <div className="grid sm:grid-cols-2 gap-3 pt-1">
        <Toggle checked={form.isAvailable} onChange={(v) => set('isAvailable', v)} label="Available today" description="Turn off to show “Sold out”." />
        <Toggle checked={form.isBestSeller} onChange={(v) => set('isBestSeller', v)} label="⭐ Best seller" description="Featured on the homepage." />
        <Toggle checked={form.isVegetarian} onChange={(v) => set('isVegetarian', v)} label="🌿 Vegetarian" />
        <Toggle checked={form.isSpicy} onChange={(v) => set('isSpicy', v)} label="🌶️ Spicy" />
      </div>

      <div className="flex gap-3 pt-2 sticky bottom-0 bg-card-bg pb-1">
        <button type="button" onClick={onCancel} className={`${btnSecondary} flex-1`}>Cancel</button>
        <button type="submit" disabled={saving} className={`${btnPrimary} flex-1`}>
          {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Dish'}
        </button>
      </div>
    </form>
  )
}
