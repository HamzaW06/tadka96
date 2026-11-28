// Pure hours logic — safe to import from both server and client components.

export const DAYS = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
] as const

export type DayKey = (typeof DAYS)[number]

export interface DayHours {
  open: boolean
  openTime: string // "HH:MM" 24h
  closeTime: string // "HH:MM" 24h
}

export type WeekHours = Record<DayKey, DayHours>

/** A one-off override for a specific calendar date (holidays, events, etc.) */
export interface SpecialDate {
  date: string // "YYYY-MM-DD" in the restaurant's timezone
  closed: boolean
  openTime?: string
  closeTime?: string
  note?: string
}

export interface HoursConfig {
  hours: WeekHours
  specialDates: SpecialDate[]
  temporarilyClosed: boolean
  closedMessage: string
  timezone: string
}

export const DEFAULT_HOURS: WeekHours = {
  monday: { open: false, openTime: '12:15', closeTime: '20:00' },
  tuesday: { open: true, openTime: '12:15', closeTime: '20:00' },
  wednesday: { open: true, openTime: '12:15', closeTime: '20:00' },
  thursday: { open: true, openTime: '12:15', closeTime: '20:00' },
  friday: { open: true, openTime: '12:15', closeTime: '20:00' },
  saturday: { open: true, openTime: '12:15', closeTime: '20:00' },
  sunday: { open: true, openTime: '12:15', closeTime: '20:00' },
}

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

export function isValidTime(t: unknown): t is string {
  return typeof t === 'string' && TIME_RE.test(t)
}

/** Parse the stored hours JSON, falling back to defaults for any bad/missing day. */
export function parseWeekHours(raw: string | undefined | null): WeekHours {
  let parsed: Record<string, Partial<DayHours>> = {}
  try {
    parsed = raw ? JSON.parse(raw) : {}
  } catch {
    parsed = {}
  }
  const result = {} as WeekHours
  for (const day of DAYS) {
    const d = parsed?.[day]
    const fallback = DEFAULT_HOURS[day]
    result[day] = {
      open: typeof d?.open === 'boolean' ? d.open : fallback.open,
      openTime: isValidTime(d?.openTime) ? d!.openTime! : fallback.openTime,
      closeTime: isValidTime(d?.closeTime) ? d!.closeTime! : fallback.closeTime,
    }
  }
  return result
}

export function parseSpecialDates(raw: string | undefined | null): SpecialDate[] {
  try {
    const arr = raw ? JSON.parse(raw) : []
    if (!Array.isArray(arr)) return []
    return arr
      .filter((d) => d && typeof d.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.date))
      .map((d) => ({
        date: d.date,
        closed: !!d.closed,
        openTime: isValidTime(d.openTime) ? d.openTime : undefined,
        closeTime: isValidTime(d.closeTime) ? d.closeTime : undefined,
        note: typeof d.note === 'string' ? d.note.slice(0, 120) : undefined,
      }))
      .sort((a, b) => a.date.localeCompare(b.date))
  } catch {
    return []
  }
}

export function formatTime(time: string): string {
  if (!isValidTime(time)) return ''
  const [h, m] = time.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const displayH = h % 12 === 0 ? 12 : h % 12
  return `${displayH}:${m.toString().padStart(2, '0')} ${period}`
}

export function formatRange(openTime: string, closeTime: string): string {
  return `${formatTime(openTime)} – ${formatTime(closeTime)}`
}

const toMinutes = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const shortDay = (d: DayKey) => capitalize(d.slice(0, 3))

/** Groups consecutive days with identical hours: "Tue–Sun: 12:15 PM – 8:00 PM" */
export function groupWeekHours(hours: WeekHours): { label: string; value: string; closed: boolean }[] {
  const groups: { days: DayKey[]; key: string }[] = []
  for (const day of DAYS) {
    const h = hours[day]
    const key = h.open ? `${h.openTime}-${h.closeTime}` : 'closed'
    const last = groups[groups.length - 1]
    if (last && last.key === key) last.days.push(day)
    else groups.push({ days: [day], key })
  }
  return groups.map((g) => {
    const first = g.days[0]
    const lastDay = g.days[g.days.length - 1]
    const label =
      g.days.length === 1
        ? capitalize(first)
        : g.days.length === 2
          ? `${shortDay(first)} & ${shortDay(lastDay)}`
          : `${shortDay(first)}–${shortDay(lastDay)}`
    const h = hours[first]
    return {
      label,
      value: h.open ? formatRange(h.openTime, h.closeTime) : 'Closed',
      closed: !h.open,
    }
  })
}

interface LocalNow {
  date: string // YYYY-MM-DD
  weekday: DayKey
  minutes: number
  y: number
  m: number
  d: number
}

export function getLocalNow(timezone: string, now: Date = new Date()): LocalNow {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)
  const get = (t: string) => parts.find((p) => p.type === t)?.value || ''
  const y = Number(get('year'))
  const m = Number(get('month'))
  const d = Number(get('day'))
  return {
    y,
    m,
    d,
    date: `${get('year')}-${get('month')}-${get('day')}`,
    weekday: get('weekday').toLowerCase() as DayKey,
    minutes: (Number(get('hour')) % 24) * 60 + Number(get('minute')),
  }
}

/** Date + weekday N days after the local date (calendar math, timezone-independent). */
function offsetDate(base: LocalNow, days: number): { date: string; weekday: DayKey } {
  const dt = new Date(Date.UTC(base.y, base.m - 1, base.d + days))
  const date = dt.toISOString().slice(0, 10)
  const weekday = DAYS[(dt.getUTCDay() + 6) % 7]
  return { date, weekday }
}

export interface EffectiveHours extends DayHours {
  note?: string
  special: boolean
}

export function hoursForDate(config: HoursConfig, date: string, weekday: DayKey): EffectiveHours {
  const special = config.specialDates.find((s) => s.date === date)
  if (special) {
    if (special.closed) {
      return { open: false, openTime: '', closeTime: '', note: special.note, special: true }
    }
    const base = config.hours[weekday]
    return {
      open: true,
      openTime: special.openTime || base.openTime,
      closeTime: special.closeTime || base.closeTime,
      note: special.note,
      special: true,
    }
  }
  return { ...config.hours[weekday], special: false }
}

export interface OpenStatus {
  isOpen: boolean
  /** Short label such as "Open now" / "Closed" */
  label: string
  /** Detail line such as "Closes at 8:00 PM" or "Opens Tuesday at 12:15 PM" */
  detail: string
  todayNote?: string
}

export function getOpenStatus(config: HoursConfig, now: Date = new Date()): OpenStatus {
  if (config.temporarilyClosed) {
    return {
      isOpen: false,
      label: 'Closed',
      detail: config.closedMessage || 'Temporarily closed',
    }
  }

  let local: LocalNow
  try {
    local = getLocalNow(config.timezone || 'America/Chicago', now)
  } catch {
    local = getLocalNow('America/Chicago', now)
  }

  const today = hoursForDate(config, local.date, local.weekday)
  const yesterdayInfo = offsetDate(local, -1)
  const yesterday = hoursForDate(config, yesterdayInfo.date, yesterdayInfo.weekday)

  // Late-night spill-over from yesterday (e.g. open until 1 AM)
  if (
    yesterday.open &&
    toMinutes(yesterday.closeTime) <= toMinutes(yesterday.openTime) &&
    local.minutes < toMinutes(yesterday.closeTime)
  ) {
    return { isOpen: true, label: 'Open now', detail: `Closes at ${formatTime(yesterday.closeTime)}` }
  }

  if (today.open) {
    const open = toMinutes(today.openTime)
    const close = toMinutes(today.closeTime)
    const overnight = close <= open
    if (local.minutes < open) {
      return {
        isOpen: false,
        label: 'Closed',
        detail: `Opens today at ${formatTime(today.openTime)}`,
        todayNote: today.note,
      }
    }
    if (overnight || local.minutes < close) {
      const closingSoon = !overnight && close - local.minutes <= 30
      return {
        isOpen: true,
        label: closingSoon ? 'Closing soon' : 'Open now',
        detail: `Closes at ${formatTime(today.closeTime)}`,
        todayNote: today.note,
      }
    }
  }

  // Find the next opening in the coming two weeks
  for (let i = 1; i <= 14; i++) {
    const next = offsetDate(local, i)
    const h = hoursForDate(config, next.date, next.weekday)
    if (h.open) {
      const when = i === 1 ? 'tomorrow' : capitalize(next.weekday)
      const prefix = !today.open && today.special && today.note ? `Closed today (${today.note}) · ` : ''
      return {
        isOpen: false,
        label: 'Closed',
        detail: `${prefix}Opens ${when} at ${formatTime(h.openTime)}`,
        todayNote: today.note,
      }
    }
  }

  return { isOpen: false, label: 'Closed', detail: 'Check back soon for updated hours' }
}

/** Special dates from today onward, for display on public pages. */
export function upcomingSpecialDates(config: HoursConfig, withinDays = 45, now: Date = new Date()): SpecialDate[] {
  let local: LocalNow
  try {
    local = getLocalNow(config.timezone || 'America/Chicago', now)
  } catch {
    local = getLocalNow('America/Chicago', now)
  }
  const end = offsetDate(local, withinDays).date
  return config.specialDates.filter((s) => s.date >= local.date && s.date <= end)
}

export function formatDateLabel(date: string): string {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

/** schema.org openingHoursSpecification grouped by identical hours. */
export function toOpeningHoursSpec(hours: WeekHours) {
  const byKey = new Map<string, { days: string[]; opens: string; closes: string }>()
  for (const day of DAYS) {
    const h = hours[day]
    if (!h.open) continue
    const key = `${h.openTime}-${h.closeTime}`
    const entry = byKey.get(key) || { days: [], opens: h.openTime, closes: h.closeTime }
    entry.days.push(capitalize(day))
    byKey.set(key, entry)
  }
  return Array.from(byKey.values()).map((e) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: e.days,
    opens: e.opens,
    closes: e.closes,
  }))
}
