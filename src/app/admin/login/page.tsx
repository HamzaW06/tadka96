'use client'

import { useState, type FormEvent, Suspense } from 'react'
import { signIn } from 'next-auth/react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'

function safeCallback(url: string | null): string {
  // Only allow redirects back into the admin area (prevents open redirects).
  return url && url.startsWith('/admin') && !url.startsWith('//') && url !== '/admin/login' ? url : '/admin'
}

function LoginForm() {
  const searchParams = useSearchParams()
  const callbackUrl = safeCallback(searchParams.get('callbackUrl'))

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const result = await signIn('credentials', { email, password, redirect: false })
      if (!result || result.error) {
        setError('Incorrect email or password. (Too many attempts will lock sign-in for 15 minutes.)')
        setLoading(false)
        return
      }
      // Full navigation so the new session cookie is used everywhere.
      window.location.assign(callbackUrl)
    } catch {
      setError('Could not reach the server. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-dark-bg flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-3 shadow-xl shadow-primary/30">
            <span className="text-white font-heading font-bold text-xl">96</span>
          </div>
          <h1 className="font-heading text-2xl font-bold text-text-primary">Tadka 96</h1>
          <p className="text-text-secondary text-sm">Staff Dashboard</p>
        </div>

        <div className="bg-card-bg rounded-2xl border border-white/10 p-6">
          <h2 className="font-heading text-xl font-bold text-text-primary mb-5">Sign In</h2>
          {error && (
            <div className="bg-red-900/20 border border-red-700/40 text-red-400 text-sm px-4 py-3 rounded-xl mb-4" role="alert">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-text-secondary text-sm mb-1.5">Email</label>
              <input
                id="email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-dark-bg border border-white/10 focus:border-accent rounded-xl px-4 py-3 text-text-primary text-sm outline-none transition-colors"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-text-secondary text-sm mb-1.5">Password</label>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-dark-bg border border-white/10 focus:border-accent rounded-xl px-4 py-3 text-text-primary text-sm outline-none transition-colors"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary-dark disabled:opacity-50 text-white font-semibold py-3 rounded-full transition-colors"
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
        </div>
        <p className="text-center text-text-secondary/75 text-xs mt-4">
          Forgot your password? Ask another staff admin to reset it, or see the owner&apos;s guide.
        </p>
        <p className="text-center mt-3">
          <Link href="/" className="text-text-secondary hover:text-accent text-xs">← Back to website</Link>
        </p>
      </div>
    </div>
  )
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-dark-bg" />}>
      <LoginForm />
    </Suspense>
  )
}
