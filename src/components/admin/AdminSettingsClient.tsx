'use client'

import { useMemo, useState, type FormEvent } from 'react'
import { api, btnDanger, btnPrimary, btnSecondary, cardClass, Field, inputClass, Toggle, useToast, useUnsavedWarning } from '@/components/admin/ui'
import { OpenStatusPanel } from '@/components/ui/OpenStatus'
import {
  DAYS,
  formatDateLabel,
  parseSpecialDates,
  parseWeekHours,
  type DayKey,
  type SpecialDate,
  type WeekHours,
} from '@/lib/hours'
import { SETTING_KEYS, type ReviewEntry } from '@/lib/settings-defaults'

type Tab = 'basics' | 'hours' | 'announcement' | 'ordering' | 'content' | 'reviews'

const TABS: { id: Tab; label: string }[] = [
  { id: 'basics', label: 'Contact Info' },
  { id: 'hours', label: 'Hours & Closures' },
  { id: 'announcement', label: 'Announcement' },
  { id: 'ordering', label: 'Ordering & Social' },
  { id: 'content', label: 'Website Text' },
  { id: 'reviews', label: 'Reviews' },
]

function parseReviews(raw: string): ReviewEntry[] {
  try {
    const arr = JSON.parse(raw || '[]')
    return Array.isArray(arr) ? arr : []
  } catch {
    return []
  }
}

const group = `${cardClass} p-5 mb-4`
const h3 = 'font-heading text-base font-bold text-text-primary mb-1'
const sub = 'text-text-secondary text-xs mb-4'

export default function AdminSettingsClient({ initialSettings, initialTab }: { initialSettings: Record<string, string>; initialTab: Tab }) {
  const toast = useToast()
  const [tab, setTab] = useState<Tab>(initialTab)
  const [settings, setSettings] = useState(initialSettings)
  const [hours, setHours] = useState<WeekHours>(() => parseWeekHours(initialSettings.hours))
  const [specialDates, setSpecialDates] = useState<SpecialDate[]>(() => parseSpecialDates(initialSettings.special_hours))
  const [reviews, setReviews] = useState<ReviewEntry[]>(() => parseReviews(initialSettings.reviews))
  const [saving, setSaving] = useState(false)
  const [newDate, setNewDate] = useState<SpecialDate>({ date: '', closed: true, openTime: '12:15', closeTime: '20:00', note: '' })

  const buildPayload = (s: Record<string, string>, h: WeekHours, sd: SpecialDate[], r: ReviewEntry[]) => {
    const payload: Record<string, string> = {}
    for (const key of SETTING_KEYS) payload[key] = s[key] ?? ''
    payload.hours = JSON.stringify(h)
    payload.special_hours = JSON.stringify(sd)
    payload.reviews = JSON.stringify(r.filter((x) => x.text.trim() && x.name.trim()))
    return payload
  }

  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    JSON.stringify(
      buildPayload(initialSettings, parseWeekHours(initialSettings.hours), parseSpecialDates(initialSettings.special_hours), parseReviews(initialSettings.reviews))
    )
  )
  const payload = useMemo(() => buildPayload(settings, hours, specialDates, reviews), [settings, hours, specialDates, reviews])
  const dirty = JSON.stringify(payload) !== savedSnapshot
  useUnsavedWarning(dirty)

  const set = (key: string, value: string) => setSettings((prev) => ({ ...prev, [key]: value }))
  const bool = (key: string) => settings[key] === 'true'
  const setDay = (day: DayKey, patch: Partial<WeekHours[DayKey]>) => setHours((prev) => ({ ...prev, [day]: { ...prev[day], ...patch } }))

  const previewConfig = useMemo(
    () => ({
      hours,
      specialDates,
      temporarilyClosed: bool('temporarily_closed'),
      closedMessage: settings.closed_message || '',
      timezone: settings.timezone || 'America/Chicago',
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hours, specialDates, settings.temporarily_closed, settings.closed_message, settings.timezone]
  )

  const handleSave = async (e?: FormEvent) => {
    e?.preventDefault()
    for (const day of DAYS) {
      const h = hours[day]
      if (h.open && h.openTime === h.closeTime) {
        toast(`${day[0].toUpperCase() + day.slice(1)}: opening and closing times are the same`, 'error')
        setTab('hours')
        return
      }
    }
    setSaving(true)
    try {
      await api('/api/admin/settings', { method: 'PUT', body: payload })
      setSavedSnapshot(JSON.stringify(payload))
      toast('Saved — the website is updated')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to save', 'error')
    } finally {
      setSaving(false)
    }
  }

  const addSpecialDate = () => {
    if (!newDate.date) {
      toast('Pick a date first', 'error')
      return
    }
    const entry: SpecialDate = newDate.closed
      ? { date: newDate.date, closed: true, note: newDate.note || undefined }
      : { date: newDate.date, closed: false, openTime: newDate.openTime, closeTime: newDate.closeTime, note: newDate.note || undefined }
    setSpecialDates((prev) => [...prev.filter((d) => d.date !== entry.date), entry].sort((a, b) => a.date.localeCompare(b.date)))
    setNewDate({ date: '', closed: true, openTime: '12:15', closeTime: '20:00', note: '' })
  }

  const today = new Date().toISOString().slice(0, 10)
  const text = (key: string, label: string, opts: { hint?: string; placeholder?: string; type?: string; className?: string } = {}) => (
    <Field label={label} hint={opts.hint} className={opts.className}>
      <input
        type={opts.type || 'text'}
        value={settings[key] || ''}
        onChange={(e) => set(key, e.target.value)}
        className={inputClass}
        placeholder={opts.placeholder}
      />
    </Field>
  )

  return (
    <form onSubmit={handleSave} className="pb-24">
      <div className="flex gap-1 mb-6 bg-card-bg rounded-2xl border border-white/10 p-1 overflow-x-auto category-tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
              tab === t.id ? 'bg-primary text-white' : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'basics' && (
        <>
          <div className={group}>
            <h3 className={h3}>Contact Info</h3>
            <p className={sub}>Shown in the header, footer, contact page and Google search results.</p>
            <div className="grid sm:grid-cols-2 gap-4">
              {text('restaurant_name', 'Restaurant name')}
              {text('phone', 'Phone number', { type: 'tel', placeholder: '(281) 339-7449' })}
              {text('email', 'Public email', { type: 'email' })}
              {text('address', 'Address', { hint: 'Street, City, State ZIP — used for the map and directions.' })}
            </div>
          </div>
          <div className={group}>
            <h3 className={h3}>Notifications</h3>
            <p className={sub}>Where new contact messages and catering requests are emailed (requires email alerts to be set up — see the owner&apos;s guide).</p>
            {text('notification_email', 'Send alerts to', {
              hint: 'Leave blank to use the public email above. Separate multiple addresses with commas.',
              placeholder: settings.email,
            })}
          </div>
        </>
      )}

      {tab === 'hours' && (
        <>
          <div className="grid lg:grid-cols-3 gap-4 mb-4">
            <div className={`${cardClass} p-5 lg:col-span-2`}>
              <h3 className={h3}>Weekly Hours</h3>
              <p className={sub}>Your regular schedule. The “Open now / Closed” badge on the website updates automatically.</p>
              <div className="space-y-3">
                {DAYS.map((day) => {
                  const h = hours[day]
                  return (
                    <div key={day} className="flex flex-wrap items-center gap-3">
                      <div className="w-24 text-text-primary text-sm capitalize">{day}</div>
                      <Toggle checked={h.open} onChange={(v) => setDay(day, { open: v })} label={h.open ? 'Open' : 'Closed'} />
                      {h.open && (
                        <div className="flex items-center gap-2">
                          <input
                            type="time"
                            aria-label={`${day} opening time`}
                            value={h.openTime}
                            onChange={(e) => setDay(day, { openTime: e.target.value })}
                            className="bg-dark-bg border border-white/10 rounded-lg px-2 py-1.5 text-text-primary text-sm outline-none focus:border-accent"
                          />
                          <span className="text-text-secondary text-sm">to</span>
                          <input
                            type="time"
                            aria-label={`${day} closing time`}
                            value={h.closeTime}
                            onChange={(e) => setDay(day, { closeTime: e.target.value })}
                            className="bg-dark-bg border border-white/10 rounded-lg px-2 py-1.5 text-text-primary text-sm outline-none focus:border-accent"
                          />
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
              <button
                type="button"
                className="text-xs text-accent mt-4 hover:underline"
                onClick={() => {
                  const src = DAYS.map((d) => hours[d]).find((h) => h.open)
                  if (!src) return
                  setHours((prev) => {
                    const next = { ...prev }
                    for (const d of DAYS) if (next[d].open) next[d] = { ...next[d], openTime: src.openTime, closeTime: src.closeTime }
                    return next
                  })
                }}
              >
                Copy the first open day&apos;s times to all open days
              </button>
            </div>
            <div className={`${cardClass} p-5 flex flex-col items-center justify-center gap-2`}>
              <p className="text-text-secondary text-xs uppercase tracking-wider">Preview right now</p>
              <OpenStatusPanel config={previewConfig} />
              {dirty && <p className="text-amber-300 text-xs text-center">Save to publish these changes.</p>}
            </div>
          </div>

          <div className={group}>
            <h3 className={h3}>Holiday Hours & Special Dates</h3>
            <p className={sub}>Close for a holiday or change hours for a single day. Upcoming dates are listed on the website automatically.</p>
            {specialDates.length > 0 && (
              <ul className="divide-y divide-white/5 mb-4 border border-white/10 rounded-xl">
                {specialDates.map((d) => (
                  <li key={d.date} className={`flex items-center gap-3 px-3 py-2 text-sm ${d.date < today ? 'opacity-50' : ''}`}>
                    <span className="text-text-primary w-28 shrink-0">{formatDateLabel(d.date)}</span>
                    <span className={`flex-1 ${d.closed ? 'text-red-400' : 'text-green-400'}`}>
                      {d.closed ? 'Closed' : `${d.openTime} – ${d.closeTime}`}
                      {d.note && <span className="text-text-secondary"> · {d.note}</span>}
                      {d.date < today && <span className="text-text-secondary"> (past)</span>}
                    </span>
                    <button type="button" onClick={() => setSpecialDates((prev) => prev.filter((x) => x.date !== d.date))} className={btnDanger}>
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
              <Field label="Date">
                <input type="date" min={today} value={newDate.date} onChange={(e) => setNewDate({ ...newDate, date: e.target.value })} className={inputClass} />
              </Field>
              <Field label="Reason (optional)">
                <input value={newDate.note} onChange={(e) => setNewDate({ ...newDate, note: e.target.value })} className={inputClass} placeholder="e.g. Eid, Thanksgiving" />
              </Field>
              <div className="pb-2">
                <Toggle checked={newDate.closed} onChange={(v) => setNewDate({ ...newDate, closed: v })} label={newDate.closed ? 'Closed all day' : 'Special hours'} />
              </div>
              {!newDate.closed && (
                <div className="flex items-center gap-2 pb-1">
                  <input type="time" aria-label="Opening time" value={newDate.openTime} onChange={(e) => setNewDate({ ...newDate, openTime: e.target.value })} className="bg-dark-bg border border-white/10 rounded-lg px-2 py-2 text-text-primary text-sm" />
                  <span className="text-text-secondary text-sm">to</span>
                  <input type="time" aria-label="Closing time" value={newDate.closeTime} onChange={(e) => setNewDate({ ...newDate, closeTime: e.target.value })} className="bg-dark-bg border border-white/10 rounded-lg px-2 py-2 text-text-primary text-sm" />
                </div>
              )}
            </div>
            <button type="button" onClick={addSpecialDate} className={`${btnSecondary} mt-3`}>+ Add date</button>
            {specialDates.some((d) => d.date < today) && (
              <button type="button" onClick={() => setSpecialDates((prev) => prev.filter((d) => d.date >= today))} className="text-xs text-text-secondary hover:text-accent ml-3">
                Clear past dates
              </button>
            )}
          </div>

          <div className={group}>
            <h3 className={h3}>Temporarily Closed</h3>
            <p className={sub}>For unexpected closures (power outage, staff emergency, renovation). Overrides your regular hours until you turn it off.</p>
            <Toggle checked={bool('temporarily_closed')} onChange={(v) => set('temporarily_closed', String(v))} label="Show the restaurant as closed" />
            {bool('temporarily_closed') && (
              <div className="mt-3">
                {text('closed_message', 'Message for customers', { placeholder: 'Closed today due to a power outage — back tomorrow!' })}
              </div>
            )}
          </div>
        </>
      )}

      {tab === 'announcement' && (
        <div className={group}>
          <h3 className={h3}>Announcement Banner</h3>
          <p className={sub}>A colored strip across the top of every page — great for holiday closures, new dishes, or promotions.</p>
          <div className="space-y-4">
            <Toggle checked={bool('announcement_enabled')} onChange={(v) => set('announcement_enabled', String(v))} label="Show the banner" />
            {text('announcement_text', 'Message', { placeholder: 'Goat Biryani is back this weekend! 🎉', hint: 'Keep it short — one line on phones.' })}
            {text('announcement_link', 'Link (optional)', { placeholder: '/menu or https://…', hint: 'Where the banner goes when tapped, e.g. /menu, /order, /catering.' })}
            <Field label="Style">
              <select value={settings.announcement_style || 'promo'} onChange={(e) => set('announcement_style', e.target.value)} className={inputClass}>
                <option value="promo">Promotion (orange gradient)</option>
                <option value="info">Information (blue)</option>
                <option value="warning">Important (yellow)</option>
              </select>
            </Field>
            {settings.announcement_text && (
              <div>
                <p className="text-text-secondary text-xs mb-1.5">Preview</p>
                <div
                  className={`h-10 flex items-center justify-center px-4 text-sm font-semibold rounded-lg ${
                    settings.announcement_style === 'info'
                      ? 'bg-blue-900 text-blue-50'
                      : settings.announcement_style === 'warning'
                        ? 'bg-amber-500 text-dark-bg'
                        : 'bg-gradient-to-r from-primary via-accent to-secondary text-white'
                  }`}
                >
                  <span className="truncate">{settings.announcement_text}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'ordering' && (
        <>
          <div className={group}>
            <h3 className={h3}>Online Ordering Links</h3>
            <p className={sub}>Buttons on the Order page. Leave a link blank to hide that button.</p>
            <div className="grid sm:grid-cols-2 gap-4">
              {text('online_order_url', 'Direct online ordering (Toast, Square, Clover…)', { placeholder: 'https://…' })}
              {text('doordash_url', 'DoorDash', { placeholder: 'https://www.doordash.com/store/…' })}
              {text('ubereats_url', 'Uber Eats', { placeholder: 'https://www.ubereats.com/store/…' })}
              {text('grubhub_url', 'Grubhub', { placeholder: 'https://www.grubhub.com/restaurant/…' })}
            </div>
          </div>
          <div className={group}>
            <h3 className={h3}>Google</h3>
            <p className={sub}>Your Google rating is shown on the homepage. Update it occasionally from your Google Business Profile.</p>
            <div className="grid sm:grid-cols-2 gap-4">
              {text('google_rating', 'Google rating', { placeholder: '4.8', hint: 'Leave blank to hide the rating badge.' })}
              {text('google_review_count', 'Number of Google reviews', { placeholder: 'e.g. 120' })}
              {text('google_review_url', '“Leave a review” link', { placeholder: 'https://g.page/r/…/review' })}
              {text('google_maps_url', 'Google Maps link (directions)', { placeholder: 'https://maps.google.com/…' })}
            </div>
          </div>
          <div className={group}>
            <h3 className={h3}>Social Media</h3>
            <div className="grid sm:grid-cols-2 gap-4 mt-3">
              {text('instagram', 'Instagram link', { placeholder: 'https://instagram.com/…' })}
              {text('instagram_handle', 'Instagram handle', { placeholder: '@official.tadka96' })}
              {text('facebook', 'Facebook link', { placeholder: 'https://facebook.com/…' })}
              {text('tiktok_url', 'TikTok link', { placeholder: 'https://www.tiktok.com/@…' })}
            </div>
          </div>
        </>
      )}

      {tab === 'content' && (
        <>
          <div className={group}>
            <h3 className={h3}>Taglines</h3>
            <div className="space-y-4 mt-3">
              {text('tagline_short', 'Main tagline', { hint: 'Shown on the homepage and footer.' })}
              {text('tagline_main', 'Secondary tagline')}
              {text('tagline_hindi', 'Hindi tagline')}
            </div>
          </div>
          <div className={group}>
            <h3 className={h3}>Our Story</h3>
            <p className={sub}>Shown on the About page; the first paragraph also appears on the homepage. Leave a blank line between paragraphs.</p>
            <textarea rows={7} value={settings.about_text || ''} onChange={(e) => set('about_text', e.target.value)} className={`${inputClass} resize-y`} />
          </div>
          <div className={group}>
            <h3 className={h3}>Menu & Catering Notes</h3>
            <div className="space-y-4 mt-3">
              {text('menu_note', 'Menu page intro')}
              {text('gratuity_note', 'Gratuity note', { hint: 'Shown on the menu and order pages. Leave blank to hide.' })}
              <Toggle checked={settings.catering_available !== 'false'} onChange={(v) => set('catering_available', String(v))} label="Promote catering on the homepage" />
              {text('catering_text', 'Catering headline')}
            </div>
          </div>
        </>
      )}

      {tab === 'reviews' && (
        <div className={group}>
          <h3 className={h3}>Featured Reviews</h3>
          <p className={sub}>Copy a few favorite reviews from Google so visitors see them on the homepage (up to 6 are shown).</p>
          <div className="space-y-4">
            {reviews.map((r, i) => (
              <div key={i} className="border border-white/10 rounded-xl p-4 space-y-3">
                <div className="grid sm:grid-cols-3 gap-3">
                  <Field label="Name">
                    <input value={r.name} onChange={(e) => setReviews((prev) => prev.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} className={inputClass} />
                  </Field>
                  <Field label="Stars">
                    <select value={r.rating} onChange={(e) => setReviews((prev) => prev.map((x, j) => (j === i ? { ...x, rating: Number(e.target.value) } : x)))} className={inputClass}>
                      {[5, 4, 3].map((n) => <option key={n} value={n}>{'★'.repeat(n)} ({n})</option>)}
                    </select>
                  </Field>
                  <Field label="Date (optional)">
                    <input value={r.date || ''} onChange={(e) => setReviews((prev) => prev.map((x, j) => (j === i ? { ...x, date: e.target.value } : x)))} className={inputClass} placeholder="e.g. March 2026" />
                  </Field>
                </div>
                <Field label="Review">
                  <textarea rows={3} value={r.text} onChange={(e) => setReviews((prev) => prev.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} className={`${inputClass} resize-y`} />
                </Field>
                <div className="flex gap-2">
                  <button type="button" disabled={i === 0} onClick={() => setReviews((prev) => { const n = [...prev]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; return n })} className={btnSecondary}>▲ Up</button>
                  <button type="button" disabled={i === reviews.length - 1} onClick={() => setReviews((prev) => { const n = [...prev]; [n[i + 1], n[i]] = [n[i], n[i + 1]]; return n })} className={btnSecondary}>▼ Down</button>
                  <span className="flex-1" />
                  <button type="button" onClick={() => setReviews((prev) => prev.filter((_, j) => j !== i))} className={btnDanger}>Remove</button>
                </div>
              </div>
            ))}
            <button type="button" onClick={() => setReviews((prev) => [...prev, { name: '', text: '', rating: 5, source: 'Google' }])} className={btnSecondary}>
              + Add review
            </button>
          </div>
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 md:left-64 z-30 p-3 sm:p-4 bg-dark-bg/90 backdrop-blur border-t border-white/10">
        <div className="max-w-6xl flex items-center gap-3">
          <p className={`text-sm flex-1 ${dirty ? 'text-amber-300' : 'text-text-secondary'}`}>
            {dirty ? '● You have unsaved changes' : 'All changes saved'}
          </p>
          {dirty && (
            <button
              type="button"
              className={btnSecondary}
              onClick={() => {
                if (!confirm('Discard your unsaved changes?')) return
                const snap = JSON.parse(savedSnapshot) as Record<string, string>
                setSettings((prev) => ({ ...prev, ...snap }))
                setHours(parseWeekHours(snap.hours))
                setSpecialDates(parseSpecialDates(snap.special_hours))
                setReviews(parseReviews(snap.reviews))
              }}
            >
              Discard
            </button>
          )}
          <button type="submit" disabled={saving || !dirty} className={btnPrimary}>
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>
    </form>
  )
}
