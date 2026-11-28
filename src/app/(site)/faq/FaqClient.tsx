'use client'

import { useId, useState } from 'react'
import Link from 'next/link'

export interface FaqSection {
  category: string
  items: { q: string; a: string }[]
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div className="border-b border-white/10 last:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-4 py-4 text-left group"
        aria-expanded={open}
        aria-controls={id}
      >
        <span className="text-text-primary font-medium text-sm sm:text-base group-hover:text-accent transition-colors">{q}</span>
        <svg
          className={`w-5 h-5 text-accent shrink-0 transition-transform duration-200 ${open ? 'rotate-45' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      </button>
      <div id={id} hidden={!open}>
        <p className="text-text-secondary text-sm leading-relaxed pb-4">{a}</p>
      </div>
    </div>
  )
}

export default function FaqClient({ sections, phone, phoneHref }: { sections: FaqSection[]; phone: string; phoneHref: string }) {
  return (
    <div className="min-h-screen pt-16 md:pt-20 page-transition">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <div className="text-center mb-10">
          <p className="text-accent text-sm font-semibold tracking-widest uppercase mb-2">Help</p>
          <h1 className="font-heading text-4xl sm:text-5xl font-bold text-text-primary mb-3">Frequently Asked Questions</h1>
          <p className="text-text-secondary">
            Everything you need to know about Tadka 96. Can&apos;t find your answer?{' '}
            <Link href="/contact" className="text-accent underline underline-offset-2 hover:text-secondary">Contact us</Link>.
          </p>
        </div>

        <div className="space-y-6">
          {sections.map((section) => (
            <div key={section.category} className="bg-card-bg rounded-2xl border border-white/10 p-5 sm:p-6">
              <h2 className="font-heading text-lg font-bold text-text-primary mb-2">{section.category}</h2>
              {section.items.map((item) => (
                <FaqItem key={item.q} q={item.q} a={item.a} />
              ))}
            </div>
          ))}
        </div>

        <div className="mt-10 text-center bg-card-bg rounded-2xl border border-white/10 p-6">
          <p className="text-text-primary font-semibold mb-1">Still have questions?</p>
          <p className="text-text-secondary text-sm mb-4">We are happy to help.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            {phoneHref && (
              <a href={phoneHref} className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-5 py-2.5 rounded-full text-sm transition-colors">
                Call {phone}
              </a>
            )}
            <Link href="/contact" className="inline-flex items-center justify-center gap-2 border border-accent text-accent hover:bg-accent hover:text-dark-bg font-semibold px-5 py-2.5 rounded-full text-sm transition-colors">
              Send a Message
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
