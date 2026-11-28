'use client'

import { useState } from 'react'
import { api, btnDanger, btnSecondary, cardClass, useToast } from '@/components/admin/ui'

interface Subscriber {
  id: string
  email: string
  source: string
  createdAt: string
}

export default function AdminSubscribersClient({ initial }: { initial: Subscriber[] }) {
  const toast = useToast()
  const [subs, setSubs] = useState(initial)

  const copyAll = async () => {
    try {
      await navigator.clipboard.writeText(subs.map((s) => s.email).join(', '))
      toast(`Copied ${subs.length} email addresses`)
    } catch {
      toast('Could not copy — use Download CSV instead', 'error')
    }
  }

  const remove = async (s: Subscriber) => {
    if (!confirm(`Remove ${s.email} from the list?`)) return
    try {
      await api(`/api/admin/subscribers/${s.id}`, { method: 'DELETE' })
      setSubs((prev) => prev.filter((x) => x.id !== s.id))
      toast('Subscriber removed')
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Failed to remove', 'error')
    }
  }

  if (subs.length === 0) {
    return (
      <div className={`${cardClass} p-10 text-center text-text-secondary text-sm`}>
        No subscribers yet. Sign-ups from the website footer will appear here.
      </div>
    )
  }

  return (
    <div className={cardClass}>
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <p className="text-text-primary font-semibold">{subs.length} subscriber{subs.length === 1 ? '' : 's'}</p>
        <button onClick={copyAll} className={btnSecondary}>Copy all emails</button>
      </div>
      <ul className="divide-y divide-white/5">
        {subs.map((s) => (
          <li key={s.id} className="flex items-center gap-3 px-4 py-3">
            <div className="flex-1 min-w-0">
              <p className="text-text-primary text-sm truncate">{s.email}</p>
              <p className="text-text-secondary text-xs">Joined {new Date(s.createdAt).toLocaleDateString('en-US', { dateStyle: 'medium' })}</p>
            </div>
            <button onClick={() => remove(s)} className={btnDanger}>Remove</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
