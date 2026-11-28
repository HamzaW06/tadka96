'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

// ─── Shared styles ──────────────────────────────────────────────────────────
export const inputClass =
  'w-full bg-dark-bg border border-white/10 focus:border-accent rounded-xl px-3.5 py-2.5 text-text-primary text-sm outline-none transition-colors placeholder:text-text-secondary/40'
export const labelClass = 'block text-text-secondary text-xs font-medium mb-1.5'
export const cardClass = 'bg-card-bg rounded-2xl border border-white/10'
export const btnPrimary =
  'inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark disabled:opacity-50 text-white font-semibold px-5 py-2.5 rounded-full text-sm transition-colors'
export const btnSecondary =
  'inline-flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 disabled:opacity-50 text-text-primary font-medium px-4 py-2 rounded-full text-sm transition-colors'
export const btnDanger =
  'inline-flex items-center justify-center gap-2 text-red-400 hover:text-red-300 hover:bg-red-900/20 disabled:opacity-50 font-medium px-3 py-2 rounded-full text-sm transition-colors'

// ─── API helper ─────────────────────────────────────────────────────────────
export class ApiError extends Error {}

/** fetch() wrapper: JSON in/out, friendly errors, redirects to login when the session expires. */
export async function api<T = unknown>(url: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  let res: Response
  try {
    res = await fetch(url, {
      method: options.method || 'GET',
      headers: options.body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    })
  } catch {
    throw new ApiError('Network error — check your internet connection and try again.')
  }
  if (res.status === 401) {
    window.location.href = `/admin/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`
    throw new ApiError('Your session expired. Please sign in again.')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError((data as { error?: string }).error || `Request failed (${res.status})`)
  return data as T
}

// ─── Toasts ─────────────────────────────────────────────────────────────────
type Toast = { id: number; message: string; tone: 'success' | 'error' }
const ToastContext = createContext<(message: string, tone?: Toast['tone']) => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(1)
  const push = useCallback((message: string, tone: Toast['tone'] = 'success') => {
    const id = nextId.current++
    setToasts((t) => [...t, { id, message, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), tone === 'error' ? 6000 : 3000)
  }, [])
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="fixed bottom-4 right-4 left-4 sm:left-auto z-[70] flex flex-col gap-2 items-end pointer-events-none" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto max-w-sm w-full sm:w-auto px-4 py-3 rounded-xl shadow-xl text-sm font-medium border ${
              t.tone === 'success' ? 'bg-green-950 border-green-700/60 text-green-200' : 'bg-red-950 border-red-700/60 text-red-200'
            }`}
          >
            {t.tone === 'success' ? '✓ ' : '⚠ '}
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)

// ─── Controls ───────────────────────────────────────────────────────────────
export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean
  onChange: (value: boolean) => void
  label: string
  description?: string
  disabled?: boolean
}) {
  return (
    <label className={`flex items-start gap-3 ${disabled ? 'opacity-50' : 'cursor-pointer'}`}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`mt-0.5 w-10 h-6 rounded-full relative transition-colors shrink-0 focus-visible:ring-2 focus-visible:ring-accent ${
          checked ? 'bg-primary' : 'bg-white/15'
        }`}
      >
        <span
          className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${checked ? 'translate-x-4' : ''}`}
        />
      </button>
      <span>
        <span className="text-text-primary text-sm">{label}</span>
        {description && <span className="block text-text-secondary text-xs">{description}</span>}
      </span>
    </label>
  )
}

export function Field({ label, hint, children, className = '' }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label className="block">
        <span className={labelClass}>{label}</span>
        {children}
      </label>
      {hint && <p className="text-text-secondary/60 text-xs mt-1">{hint}</p>}
    </div>
  )
}

export function Modal({ title, onClose, children, wide = false }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 bg-black/70 z-[60] flex items-end sm:items-center justify-center sm:p-4" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`${cardClass} w-full ${wide ? 'sm:max-w-2xl' : 'sm:max-w-xl'} max-h-[92vh] overflow-y-auto p-5 sm:p-6 rounded-b-none sm:rounded-2xl`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading text-xl font-bold text-text-primary">{title}</h2>
          <button onClick={onClose} className="text-text-secondary hover:text-text-primary p-2 -mr-2" aria-label="Close">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-text-primary mb-1">{title}</h1>
        {description && <p className="text-text-secondary text-sm">{description}</p>}
      </div>
      {actions}
    </div>
  )
}

// ─── Image upload ───────────────────────────────────────────────────────────
/**
 * Shrinks large photos in the browser before uploading. Hosts like Vercel reject
 * request bodies over ~4.5 MB, and phone photos are often bigger than that.
 * Falls back to the original file if the browser can't decode it.
 */
async function shrinkPhoto(file: File): Promise<Blob> {
  const MAX_EDGE = 2000
  if (file.size < 1_500_000 && /^image\/(jpe?g|png|webp)$/.test(file.type)) return file
  try {
    const bitmap = await createImageBitmap(file) // applies EXIF rotation in modern browsers
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    const ctx = canvas.getContext('2d')
    if (!ctx) return file
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close?.()
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.86))
    return blob && blob.size < file.size ? blob : file
  } catch {
    return file
  }
}

export function ImageUploader({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [showUrl, setShowUrl] = useState(false)

  const upload = async (file: File) => {
    setUploading(true)
    setError('')
    try {
      const photo = await shrinkPhoto(file)
      const fd = new FormData()
      fd.append('file', photo, photo === file ? file.name : file.name.replace(/\.[^.]+$/, '') + '.jpg')
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
      const data = await res.json().catch(() => ({}))
      if (res.status === 413) throw new Error('That photo is too large. Please try a smaller one.')
      if (!res.ok) throw new Error(data.error || 'Upload failed')
      onChange(data.url)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      <div className="flex items-center gap-3">
        <div className="w-24 h-16 rounded-lg overflow-hidden bg-dark-bg border border-white/10 shrink-0 flex items-center justify-center">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="w-full h-full object-cover" />
          ) : (
            <span className="text-text-secondary/40 text-xs">No photo</span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <label className={`${btnSecondary} cursor-pointer ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
            {uploading ? 'Uploading…' : value ? 'Replace photo' : 'Upload photo'}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) upload(f)
                e.target.value = ''
              }}
            />
          </label>
          {value && (
            <button type="button" className={btnDanger} onClick={() => onChange('')}>
              Remove
            </button>
          )}
        </div>
      </div>
      <button type="button" onClick={() => setShowUrl(!showUrl)} className="text-xs text-text-secondary hover:text-accent mt-2">
        {showUrl ? 'Hide link field' : 'Or paste an image link'}
      </button>
      {showUrl && (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputClass} mt-2`}
          placeholder="https://…"
        />
      )}
      {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
    </div>
  )
}

/** Warns before leaving the page with unsaved changes. */
export function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [dirty])
}
