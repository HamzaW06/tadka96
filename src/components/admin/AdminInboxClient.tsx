'use client'

import { useEffect, useMemo, useState } from 'react'
import { api, btnDanger, btnSecondary, cardClass, inputClass, useToast } from '@/components/admin/ui'

interface Message {
  id: string
  type: string
  name: string
  email: string
  phone: string | null
  subject: string
  message: string
  eventType: string | null
  eventDate: string | null
  guestCount: string | null
  venue: string | null
  status: string
  notes: string | null
  isRead: boolean
  createdAt: string
}

type Filter = 'all' | 'unread' | 'catering' | 'general'

const STATUSES = [
  { id: 'new', label: 'New', cls: 'bg-accent/20 text-orange-200 border-accent/40' },
  { id: 'contacted', label: 'Contacted', cls: 'bg-blue-900/30 text-blue-300 border-blue-700/40' },
  { id: 'booked', label: 'Booked', cls: 'bg-green-900/30 text-green-300 border-green-700/40' },
  { id: 'closed', label: 'Closed', cls: 'bg-white/5 text-text-secondary border-white/10' },
]
const statusMeta = (id: string) => STATUSES.find((s) => s.id === id) || STATUSES[0]

const fmtDate = (iso: string, withTime = false) =>
  new Date(iso).toLocaleString('en-US', withTime ? { dateStyle: 'medium', timeStyle: 'short' } : { month: 'short', day: 'numeric' })

const fmtEventDate = (d: string | null) => {
  if (!d) return 'Not set'
  const [y, m, day] = d.split('-').map(Number)
  if (!y || !m || !day) return d
  return new Date(Date.UTC(y, m - 1, day)).toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}

export default function AdminInboxClient({ initial, initialFilter, initialId }: { initial: Message[]; initialFilter: Filter; initialId?: string }) {
  const toast = useToast()
  const [messages, setMessages] = useState(initial)
  const [filter, setFilter] = useState<Filter>(initialFilter)
  const [selectedId, setSelectedId] = useState<string | null>(initialId && initial.some((m) => m.id === initialId) ? initialId : null)
  const [notes, setNotes] = useState('')
  const selected = messages.find((m) => m.id === selectedId) || null

  const counts = useMemo(
    () => ({
      all: messages.length,
      unread: messages.filter((m) => !m.isRead).length,
      catering: messages.filter((m) => m.type === 'catering').length,
      general: messages.filter((m) => m.type !== 'catering').length,
    }),
    [messages]
  )

  const filtered = messages.filter((m) =>
    filter === 'all' ? true : filter === 'unread' ? !m.isRead : filter === 'catering' ? m.type === 'catering' : m.type !== 'catering'
  )

  const update = async (id: string, data: Partial<Message>, successMessage?: string) => {
    const before = messages
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...data } : m)))
    try {
      await api(`/api/admin/contacts/${id}`, { method: 'PUT', body: data })
      if (successMessage) toast(successMessage)
    } catch (e) {
      setMessages(before)
      toast(e instanceof Error ? e.message : 'Update failed', 'error')
    }
  }

  useEffect(() => {
    if (!selected) return
    setNotes(selected.notes || '')
    if (!selected.isRead) update(selected.id, { isRead: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId])

  const remove = async (m: Message) => {
    if (!confirm(`Delete the message from ${m.name}?`)) return
    try {
      await api(`/api/admin/contacts/${m.id}`, { method: 'DELETE' })
      setMessages((prev) => prev.filter((x) => x.id !== m.id))
      setSelectedId(null)
      toast('Message deleted')
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Delete failed', 'error')
    }
  }

  const tabs: { id: Filter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'unread', label: 'Unread' },
    { id: 'catering', label: 'Catering' },
    { id: 'general', label: 'Messages' },
  ]

  return (
    <div className="grid md:grid-cols-5 gap-4 md:h-[calc(100vh-11rem)]">
      {/* List */}
      <div className={`md:col-span-2 ${cardClass} flex flex-col overflow-hidden ${selected ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-3 border-b border-white/10 flex gap-1.5 flex-wrap">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setFilter(t.id)}
              className={`text-xs px-3 py-1.5 rounded-full transition-colors ${filter === t.id ? 'bg-primary text-white' : 'bg-white/5 text-text-secondary hover:bg-white/10'}`}
            >
              {t.label} ({counts[t.id]})
            </button>
          ))}
        </div>
        <ul className="flex-1 overflow-y-auto">
          {filtered.length === 0 ? (
            <li className="text-center text-text-secondary text-sm p-8">Nothing here yet.</li>
          ) : (
            filtered.map((m) => (
              <li key={m.id}>
                <button
                  onClick={() => setSelectedId(m.id)}
                  className={`w-full text-left p-4 border-b border-white/5 transition-colors hover:bg-white/5 ${
                    selectedId === m.id ? 'bg-primary/10 border-l-2 border-l-primary' : ''
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${m.isRead ? 'bg-transparent' : 'bg-accent'}`} aria-label={m.isRead ? undefined : 'Unread'} />
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between items-start gap-2">
                        <p className={`text-sm truncate ${m.isRead ? 'text-text-secondary' : 'text-text-primary font-semibold'}`}>{m.name}</p>
                        <span className="text-text-secondary/75 text-xs shrink-0">{fmtDate(m.createdAt)}</span>
                      </div>
                      <p className="text-text-secondary text-xs truncate">{m.subject}</p>
                      {m.type === 'catering' && (
                        <span className={`inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${statusMeta(m.status).cls}`}>
                          Catering · {statusMeta(m.status).label}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>

      {/* Detail */}
      <div className={`md:col-span-3 ${cardClass} flex flex-col overflow-hidden ${selected ? 'flex' : 'hidden md:flex'}`}>
        {!selected ? (
          <div className="flex-1 flex items-center justify-center text-text-secondary text-sm p-10">Select a message to read it.</div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            <div className="p-5 border-b border-white/10">
              <button onClick={() => setSelectedId(null)} className="md:hidden text-accent text-sm mb-3">← Back to inbox</button>
              <h2 className="text-text-primary font-semibold text-lg">{selected.subject}</h2>
              <p className="text-text-secondary text-sm">
                {selected.name} · <a className="text-accent underline underline-offset-2 break-all" href={`mailto:${selected.email}`}>{selected.email}</a>
                {selected.phone && (
                  <>
                    {' '}· <a className="text-accent underline underline-offset-2" href={`tel:${selected.phone}`}>{selected.phone}</a>
                  </>
                )}
              </p>
              <p className="text-text-secondary/75 text-xs mt-0.5">Received {fmtDate(selected.createdAt, true)}</p>

              <div className="flex flex-wrap gap-2 mt-4">
                <a
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}&body=${encodeURIComponent(`Hi ${selected.name.split(' ')[0]},\n\nThank you for reaching out to Tadka 96!\n\n`)}`}
                  className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-4 py-2 rounded-full text-sm"
                >
                  Reply by email
                </a>
                {selected.phone && <a href={`tel:${selected.phone}`} className={btnSecondary}>Call</a>}
                <button onClick={() => update(selected.id, { isRead: !selected.isRead }, selected.isRead ? 'Marked unread' : 'Marked read')} className={btnSecondary}>
                  Mark {selected.isRead ? 'unread' : 'read'}
                </button>
                <button onClick={() => remove(selected)} className={btnDanger}>Delete</button>
              </div>
            </div>

            {selected.type === 'catering' && (
              <div className="p-5 border-b border-white/10 space-y-4">
                <dl className="grid grid-cols-2 gap-3 text-sm">
                  {[
                    ['Event', selected.eventType || '—'],
                    ['Guests', selected.guestCount || '—'],
                    ['Date', fmtEventDate(selected.eventDate)],
                    ['Venue', selected.venue || '—'],
                  ].map(([k, v]) => (
                    <div key={k} className="bg-dark-bg rounded-xl p-3">
                      <dt className="text-text-secondary text-xs">{k}</dt>
                      <dd className="text-text-primary">{v}</dd>
                    </div>
                  ))}
                </dl>
                <div>
                  <p className="text-text-secondary text-xs mb-1.5">Status</p>
                  <div className="flex flex-wrap gap-2">
                    {STATUSES.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => update(selected.id, { status: s.id }, `Marked ${s.label.toLowerCase()}`)}
                        aria-pressed={selected.status === s.id}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-opacity ${s.cls} ${selected.status === s.id ? 'ring-2 ring-white/30' : 'opacity-50 hover:opacity-100'}`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="p-5 border-b border-white/10">
              <p className="text-text-secondary leading-relaxed whitespace-pre-wrap text-sm">{selected.message}</p>
            </div>

            <div className="p-5">
              <label className="block">
                <span className="text-text-secondary text-xs">Staff notes (private — only visible here)</span>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className={`${inputClass} mt-1.5 resize-y`}
                  placeholder="e.g. Called 3/14, sent quote for 60 people…"
                />
              </label>
              <button
                onClick={() => update(selected.id, { notes }, 'Notes saved')}
                disabled={notes === (selected.notes || '')}
                className={`${btnSecondary} mt-2`}
              >
                Save notes
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
