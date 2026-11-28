'use client'

import { useState, type FormEvent } from 'react'
import { CheckIcon } from '@/components/ui/Icons'

export default function EmailSignup() {
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [error, setError] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setStatus('loading')
    setError('')
    try {
      const res = await fetch('/api/email-signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, website }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Something went wrong')
      setStatus('success')
      setEmail('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <p className="text-green-400 text-sm font-medium flex items-center gap-1.5 mt-3" role="status">
        <CheckIcon className="w-4 h-4" />
        You&apos;re subscribed! We&apos;ll keep you posted.
      </p>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3">
      <div className="flex gap-2">
        <label htmlFor="footer-email" className="sr-only">Email address</label>
        <input
          id="footer-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          autoComplete="email"
          className="flex-1 bg-white/5 border border-white/10 focus:border-accent rounded-full px-4 py-2 text-text-primary text-sm outline-none transition-colors min-w-0"
        />
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          className="hidden"
          aria-hidden="true"
        />
        <button
          type="submit"
          disabled={status === 'loading'}
          className="bg-primary hover:bg-primary-dark disabled:opacity-50 text-white font-semibold px-4 py-2 rounded-full text-sm transition-colors shrink-0"
        >
          {status === 'loading' ? '...' : 'Sign Up'}
        </button>
      </div>
      {status === 'error' && <p className="text-red-400 text-xs mt-2">{error}</p>}
    </form>
  )
}
