'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { CheckIcon, PhoneIcon } from '@/components/ui/Icons'

const eventTypes = ['Wedding', 'Birthday', 'Corporate Event', 'Family Gathering', 'School/University Event', 'Religious Event', 'Other']
const guestRanges = ['Under 25', '25–50', '50–100', '100–200', '200+']

const inputClass =
  'w-full bg-dark-bg border border-white/10 focus:border-accent rounded-xl px-4 py-3 text-text-primary text-sm outline-none transition-colors input-focus'

interface Props {
  phone: string
  phoneHref: string
  cateringText: string
}

const empty = {
  name: '',
  email: '',
  phone: '',
  eventType: '',
  guestCount: '',
  eventDate: '',
  venue: '',
  dietaryNotes: '',
  message: '',
  website: '',
}

export default function CateringClient({ phone, phoneHref, cateringText }: Props) {
  const [form, setForm] = useState(empty)
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const today = new Date().toISOString().slice(0, 10)

  const set = (field: keyof typeof empty, value: string) => setForm((f) => ({ ...f, [field]: value }))

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setStatus('loading')
    setErrorMsg('')
    try {
      const res = await fetch('/api/catering', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed to send')
      setStatus('success')
      setForm(empty)
    } catch (err) {
      setErrorMsg(
        err instanceof Error && err.message !== 'Failed to send'
          ? err.message
          : `Something went wrong. Please call us directly${phone ? ` at ${phone}` : ''}.`
      )
      setStatus('error')
    }
  }

  return (
    <div className="min-h-screen pt-16 md:pt-20 page-transition">
      <div className="relative py-14 overflow-hidden bg-gradient-to-r from-primary/20 via-accent/10 to-secondary/20 border-b border-white/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-accent text-sm font-semibold tracking-widest uppercase mb-2">Hosting an Event?</p>
          <h1 className="font-heading text-4xl sm:text-5xl font-bold text-text-primary mb-3">
            Catering by <span className="gradient-text">Tadka 96</span>
          </h1>
          <p className="text-text-secondary text-lg max-w-2xl mx-auto">
            {cateringText} We bring the authentic flavors of Tadka 96 right to your event — 100% Halal.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid lg:grid-cols-5 gap-10">
          <aside className="lg:col-span-2 space-y-5">
            <div className="bg-card-bg rounded-2xl border border-white/10 p-5">
              <h2 className="font-heading text-lg font-bold text-text-primary mb-4">What We Cater</h2>
              <ul className="space-y-3 text-sm text-text-secondary">
                {[
                  ['🎊', 'Weddings & Receptions'],
                  ['🎂', 'Birthday Parties'],
                  ['💼', 'Corporate Lunches & Events'],
                  ['🕌', 'Religious Celebrations'],
                  ['🏫', 'School & University Events'],
                  ['👨‍👩‍👧', 'Family Gatherings'],
                ].map(([icon, text]) => (
                  <li key={text} className="flex items-center gap-2">
                    <span aria-hidden="true">{icon}</span> {text}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-card-bg rounded-2xl border border-white/10 p-5">
              <h2 className="font-heading text-lg font-bold text-text-primary mb-3">How It Works</h2>
              <ol className="space-y-2 text-sm text-text-secondary list-decimal list-inside">
                <li>Tell us about your event using the form.</li>
                <li>We&apos;ll reach out within 1–2 business days with menu ideas and a quote.</li>
                <li>Confirm your order — we handle the rest!</li>
              </ol>
              <p className="text-xs text-text-secondary/70 mt-3">Tip: reach out 2–3 weeks ahead for large events.</p>
            </div>

            {phoneHref && (
              <div className="bg-card-bg rounded-2xl border border-white/10 p-5">
                <h2 className="font-heading text-lg font-bold text-text-primary mb-3">Prefer to Call?</h2>
                <a
                  href={phoneHref}
                  className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-4 py-2.5 rounded-full text-sm transition-colors"
                >
                  <PhoneIcon className="w-4 h-4" />
                  {phone}
                </a>
              </div>
            )}
          </aside>

          <div className="lg:col-span-3">
            {status === 'success' ? (
              <div className="bg-green-900/20 border border-green-700/40 rounded-2xl p-8 text-center" role="status">
                <div className="w-16 h-16 rounded-full bg-green-900/40 flex items-center justify-center mx-auto mb-4">
                  <CheckIcon className="w-8 h-8 text-green-400" />
                </div>
                <h2 className="font-heading text-2xl font-bold text-text-primary mb-2">Inquiry Sent!</h2>
                <p className="text-text-secondary mb-6">
                  Thank you! We received your catering inquiry and will be in touch within 1–2 business days.
                  {phone && ` For anything urgent, call us at ${phone}.`}
                </p>
                <Link href="/menu" className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-6 py-3 rounded-full transition-colors">
                  Browse the Menu
                </Link>
              </div>
            ) : (
              <div className="bg-card-bg rounded-2xl border border-white/10 p-6">
                <h2 className="font-heading text-xl font-bold text-text-primary mb-5">Catering Inquiry</h2>
                {status === 'error' && (
                  <div className="bg-red-900/20 border border-red-700/40 text-red-400 text-sm px-4 py-3 rounded-xl mb-4" role="alert">
                    {errorMsg}
                  </div>
                )}
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="c-name" className="block text-text-secondary text-sm mb-1.5">Your Name *</label>
                      <input id="c-name" required autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} className={inputClass} placeholder="Jane Smith" />
                    </div>
                    <div>
                      <label htmlFor="c-email" className="block text-text-secondary text-sm mb-1.5">Email *</label>
                      <input id="c-email" type="email" required autoComplete="email" value={form.email} onChange={(e) => set('email', e.target.value)} className={inputClass} placeholder="jane@example.com" />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="c-phone" className="block text-text-secondary text-sm mb-1.5">Phone *</label>
                      <input id="c-phone" type="tel" required autoComplete="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} className={inputClass} placeholder="(555) 000-0000" />
                    </div>
                    <div>
                      <label htmlFor="c-date" className="block text-text-secondary text-sm mb-1.5">Event Date</label>
                      <input id="c-date" type="date" min={today} value={form.eventDate} onChange={(e) => set('eventDate', e.target.value)} className={inputClass} />
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="c-type" className="block text-text-secondary text-sm mb-1.5">Event Type *</label>
                      <select id="c-type" required value={form.eventType} onChange={(e) => set('eventType', e.target.value)} className={inputClass}>
                        <option value="">Select event type</option>
                        {eventTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="c-guests" className="block text-text-secondary text-sm mb-1.5">Guest Count *</label>
                      <select id="c-guests" required value={form.guestCount} onChange={(e) => set('guestCount', e.target.value)} className={inputClass}>
                        <option value="">Select range</option>
                        {guestRanges.map((r) => <option key={r} value={r}>{r} guests</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="c-venue" className="block text-text-secondary text-sm mb-1.5">Venue / Location</label>
                    <input id="c-venue" value={form.venue} onChange={(e) => set('venue', e.target.value)} className={inputClass} placeholder="Address or venue name (or pickup)" />
                  </div>
                  <div>
                    <label htmlFor="c-diet" className="block text-text-secondary text-sm mb-1.5">Dietary Requirements</label>
                    <input id="c-diet" value={form.dietaryNotes} onChange={(e) => set('dietaryNotes', e.target.value)} className={inputClass} placeholder="e.g. half vegetarian, nut allergy, mild spice…" />
                  </div>
                  <div>
                    <label htmlFor="c-msg" className="block text-text-secondary text-sm mb-1.5">Dishes or Other Details</label>
                    <textarea id="c-msg" rows={4} value={form.message} onChange={(e) => set('message', e.target.value)} className={`${inputClass} resize-none`} placeholder="Dishes you'd love, budget, serving style, timing…" />
                  </div>
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={(e) => set('website', e.target.value)}
                    className="hidden"
                    aria-hidden="true"
                  />
                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="w-full bg-primary hover:bg-primary-dark disabled:opacity-50 text-white font-semibold py-3 rounded-full transition-colors"
                  >
                    {status === 'loading' ? 'Sending…' : 'Send Catering Inquiry'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
