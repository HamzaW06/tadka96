'use client'

import { useState, type FormEvent } from 'react'
import { api, btnDanger, btnPrimary, btnSecondary, cardClass, Field, ImageUploader, inputClass, Modal, Toggle, useToast } from '@/components/admin/ui'

interface Special {
  id: string
  title: string
  description: string | null
  price: string | null
  badge: string | null
  image: string | null
  isActive: boolean
  startsAt: string | null
  endsAt: string | null
}

type Draft = Omit<Special, 'id' | 'description' | 'price' | 'badge' | 'image'> & {
  id?: string
  description: string
  price: string
  badge: string
  image: string
}

const emptyDraft: Draft = { title: '', description: '', price: '', badge: '', image: '', isActive: true, startsAt: null, endsAt: null }

// <input type="datetime-local"> wants local "YYYY-MM-DDTHH:mm"
const toLocalInput = (iso: string | null) => {
  if (!iso) return ''
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}
const fromLocalInput = (v: string) => (v ? new Date(v).toISOString() : null)

function scheduleLabel(s: Special): { text: string; live: boolean } {
  const now = Date.now()
  if (!s.isActive) return { text: 'Hidden', live: false }
  if (s.startsAt && new Date(s.startsAt).getTime() > now)
    return { text: `Starts ${new Date(s.startsAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}`, live: false }
  if (s.endsAt && new Date(s.endsAt).getTime() < now) return { text: 'Ended', live: false }
  return {
    text: s.endsAt ? `Live until ${new Date(s.endsAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}` : 'Live on homepage',
    live: true,
  }
}

export default function AdminSpecialsClient({ initial }: { initial: Special[] }) {
  const toast = useToast()
  const [specials, setSpecials] = useState(initial)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [saving, setSaving] = useState(false)

  const save = async (e: FormEvent) => {
    e.preventDefault()
    if (!draft) return
    setSaving(true)
    try {
      const body = { ...draft, id: undefined }
      const saved = draft.id
        ? await api<Special>(`/api/admin/specials/${draft.id}`, { method: 'PUT', body })
        : await api<Special>('/api/admin/specials', { method: 'POST', body })
      setSpecials((prev) => (prev.some((s) => s.id === saved.id) ? prev.map((s) => (s.id === saved.id ? saved : s)) : [saved, ...prev]))
      toast(draft.id ? 'Special saved' : 'Special added')
      setDraft(null)
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed', 'error')
    } finally {
      setSaving(false)
    }
  }

  const toggle = async (s: Special) => {
    try {
      const saved = await api<Special>(`/api/admin/specials/${s.id}`, { method: 'PUT', body: { isActive: !s.isActive } })
      setSpecials((prev) => prev.map((x) => (x.id === s.id ? saved : x)))
      toast(saved.isActive ? 'Special is now showing' : 'Special hidden')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Update failed', 'error')
    }
  }

  const remove = async (s: Special) => {
    if (!confirm(`Delete “${s.title}”?`)) return
    try {
      await api(`/api/admin/specials/${s.id}`, { method: 'DELETE' })
      setSpecials((prev) => prev.filter((x) => x.id !== s.id))
      toast('Special deleted')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Delete failed', 'error')
    }
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button type="button" onClick={() => setDraft(emptyDraft)} className={btnPrimary}>+ Add Special</button>
      </div>

      {specials.length === 0 ? (
        <div className={`${cardClass} p-10 text-center`}>
          <p className="text-text-primary font-semibold mb-1">No specials yet</p>
          <p className="text-text-secondary text-sm mb-4">Add one to show a “Today&apos;s Specials” section on the homepage.</p>
          <button type="button" onClick={() => setDraft(emptyDraft)} className={btnPrimary}>Add your first special</button>
        </div>
      ) : (
        <ul className="grid sm:grid-cols-2 gap-4">
          {specials.map((s) => {
            const status = scheduleLabel(s)
            return (
              <li key={s.id} className={`${cardClass} overflow-hidden flex flex-col`}>
                {s.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.image} alt="" className="w-full aspect-video object-cover" />
                )}
                <div className="p-4 flex flex-col gap-2 flex-1">
                  <div className="flex justify-between gap-2">
                    <h2 className="font-semibold text-text-primary">{s.title}</h2>
                    {s.price && <span className="text-accent font-semibold text-sm shrink-0">{s.price}</span>}
                  </div>
                  {s.description && <p className="text-text-secondary text-sm line-clamp-2">{s.description}</p>}
                  <p className={`text-xs font-medium ${status.live ? 'text-green-400' : 'text-text-secondary'}`}>● {status.text}</p>
                  <div className="flex items-center gap-2 mt-auto pt-2">
                    <Toggle checked={s.isActive} onChange={() => toggle(s)} label={s.isActive ? 'Showing' : 'Hidden'} />
                    <span className="flex-1" />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          id: s.id,
                          title: s.title,
                          description: s.description || '',
                          price: s.price || '',
                          badge: s.badge || '',
                          image: s.image || '',
                          isActive: s.isActive,
                          startsAt: s.startsAt,
                          endsAt: s.endsAt,
                        })
                      }
                      className="text-accent text-xs font-medium px-2 py-1.5"
                    >
                      Edit
                    </button>
                    <button type="button" onClick={() => remove(s)} className={btnDanger}>Delete</button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {draft && (
        <Modal title={draft.id ? 'Edit Special' : 'Add Special'} onClose={() => setDraft(null)}>
          <form onSubmit={save} className="space-y-4">
            <Field label="Title *">
              <input required value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className={inputClass} placeholder="e.g. Goat Biryani Weekend" />
            </Field>
            <Field label="Description">
              <textarea rows={3} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} className={`${inputClass} resize-none`} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Price (text)" hint="e.g. $18.96 or 2 for $25">
                <input value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} className={inputClass} />
              </Field>
              <Field label="Label" hint="e.g. Fri–Sun Only">
                <input value={draft.badge} onChange={(e) => setDraft({ ...draft, badge: e.target.value })} className={inputClass} />
              </Field>
            </div>
            <div>
              <span className="block text-text-secondary text-xs font-medium mb-1.5">Photo</span>
              <ImageUploader value={draft.image} onChange={(url) => setDraft({ ...draft, image: url })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Start showing (optional)">
                <input type="datetime-local" value={toLocalInput(draft.startsAt)} onChange={(e) => setDraft({ ...draft, startsAt: fromLocalInput(e.target.value) })} className={inputClass} />
              </Field>
              <Field label="Stop showing (optional)">
                <input type="datetime-local" value={toLocalInput(draft.endsAt)} onChange={(e) => setDraft({ ...draft, endsAt: fromLocalInput(e.target.value) })} className={inputClass} />
              </Field>
            </div>
            <Toggle checked={draft.isActive} onChange={(v) => setDraft({ ...draft, isActive: v })} label="Show on website" />
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setDraft(null)} className={`${btnSecondary} flex-1`}>Cancel</button>
              <button type="submit" disabled={saving} className={`${btnPrimary} flex-1`}>{saving ? 'Saving…' : 'Save'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
