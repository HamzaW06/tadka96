'use client'

import { useEffect, useState } from 'react'
import { getOpenStatus, type HoursConfig, type OpenStatus as Status } from '@/lib/hours'

// Computed in the browser so cached pages always show the current status.
function useOpenStatus(config: HoursConfig) {
  const [status, setStatus] = useState<Status | null>(null)
  useEffect(() => {
    const update = () => setStatus(getOpenStatus(config))
    update()
    const interval = setInterval(update, 60_000)
    return () => clearInterval(interval)
  }, [config])
  return status
}

export function OpenStatusBadge({ config, className = '' }: { config: HoursConfig; className?: string }) {
  const status = useOpenStatus(config)
  if (!status) return null
  return (
    <div
      className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${
        status.isOpen ? 'bg-green-900/30 border-green-700/50 text-green-400' : 'bg-red-900/30 border-red-800/50 text-red-400'
      } ${className}`}
      title={status.detail}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${status.isOpen ? 'bg-green-400 status-open' : 'bg-red-400'}`} />
      {status.label}
    </div>
  )
}

export function OpenStatusPanel({ config }: { config: HoursConfig }) {
  const status = useOpenStatus(config)
  if (!status) return <div className="h-[88px]" aria-hidden="true" />
  return (
    <div
      role="status"
      className={`flex flex-col items-center gap-1.5 px-6 py-4 rounded-2xl border text-center ${
        status.isOpen ? 'bg-green-900/20 border-green-700/40' : 'bg-red-900/20 border-red-800/40'
      }`}
    >
      <div className="flex items-center gap-2">
        <span className={`w-3 h-3 rounded-full ${status.isOpen ? 'bg-green-400 status-open' : 'bg-red-400'}`} />
        <span className={`text-xl font-heading font-bold ${status.isOpen ? 'text-green-400' : 'text-red-400'}`}>
          {status.isOpen ? (status.label === 'Closing soon' ? 'Closing Soon' : 'We Are Open Now!') : 'Currently Closed'}
        </span>
      </div>
      {status.detail && <p className="text-text-secondary text-sm">{status.detail}</p>}
      {status.isOpen && status.todayNote && <p className="text-secondary text-xs">{status.todayNote}</p>}
    </div>
  )
}

export function OpenStatusInline({ config }: { config: HoursConfig }) {
  const status = useOpenStatus(config)
  if (!status) return null
  return (
    <span className={status.isOpen ? 'text-green-400' : 'text-red-400'}>
      {status.label} · <span className="text-text-secondary">{status.detail}</span>
    </span>
  )
}
