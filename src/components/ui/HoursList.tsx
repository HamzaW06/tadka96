import { formatDateLabel, formatRange, groupWeekHours, upcomingSpecialDates, type HoursConfig } from '@/lib/hours'

export default function HoursList({ config, compact = false }: { config: HoursConfig; compact?: boolean }) {
  const groups = groupWeekHours(config.hours)
  const specials = upcomingSpecialDates(config)

  return (
    <div className="space-y-3">
      {config.temporarilyClosed && (
        <p className="text-sm text-red-300 bg-red-900/20 border border-red-800/40 rounded-lg px-3 py-2">
          {config.closedMessage || 'We are temporarily closed.'}
        </p>
      )}
      <dl className={compact ? 'space-y-0.5 text-sm' : 'grid sm:grid-cols-2 gap-x-6'}>
        {groups.map((g) => (
          <div
            key={g.label}
            className={compact ? 'flex gap-2' : 'flex justify-between gap-4 py-2 border-b border-white/5 text-sm'}
          >
            <dt className="text-text-secondary">{g.label}{compact ? ':' : ''}</dt>
            <dd className={g.closed ? 'text-red-400 font-medium' : compact ? '' : 'text-green-400 font-medium'}>
              {g.value}
            </dd>
          </div>
        ))}
      </dl>
      {specials.length > 0 && (
        <div className={compact ? 'text-xs' : 'text-sm'}>
          <p className="text-secondary font-semibold mb-1">Upcoming holiday hours</p>
          <ul className="space-y-0.5 text-text-secondary">
            {specials.map((s) => (
              <li key={s.date}>
                <span className="text-text-primary">{formatDateLabel(s.date)}</span>
                {s.note ? ` (${s.note})` : ''}:{' '}
                {s.closed ? (
                  <span className="text-red-400">Closed</span>
                ) : (
                  formatRange(s.openTime || '', s.closeTime || '') || 'Special hours'
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
