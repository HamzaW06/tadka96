'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen bg-dark-bg flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-4" aria-hidden="true">🍛</div>
        <h1 className="font-heading text-3xl font-bold text-text-primary mb-2">Something went wrong</h1>
        <p className="text-text-secondary mb-8">
          Sorry about that! Please try again. If it keeps happening, give us a call — we&apos;re happy to take your order by phone.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button onClick={reset} className="bg-primary hover:bg-primary-dark text-white font-semibold px-6 py-3 rounded-full transition-colors">
            Try Again
          </button>
          <Link href="/" className="border border-white/20 hover:border-accent text-text-primary font-semibold px-6 py-3 rounded-full transition-colors">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  )
}
