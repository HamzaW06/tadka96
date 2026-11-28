import type { ReactNode } from 'react'
import { ClockIcon, MapPinIcon, PhoneIcon, CheckCircleIcon } from '@/components/ui/Icons'
import { OpenStatusInline } from '@/components/ui/OpenStatus'
import type { HoursConfig } from '@/lib/hours'

interface InfoBarProps {
  hoursConfig: HoursConfig
  hoursLines: { label: string; value: string; closed: boolean }[]
  addressLine1: string
  addressLine2: string
  mapsUrl: string
  phone: string
  phoneHref: string
}

function Item({ icon, title, children, accent = 'bg-accent/10 text-accent' }: { icon: ReactNode; title: string; children: ReactNode; accent?: string }) {
  return (
    <div className="flex flex-col items-center text-center gap-2">
      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${accent}`}>{icon}</div>
      <div>
        <p className="text-text-primary font-semibold text-sm">{title}</p>
        {children}
      </div>
    </div>
  )
}

export default function InfoBar({ hoursConfig, hoursLines, addressLine1, addressLine2, mapsUrl, phone, phoneHref }: InfoBarProps) {
  return (
    <section className="bg-card-bg border-y border-white/10 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-2 md:grid-cols-4 gap-6">
        <Item icon={<ClockIcon />} title="Hours">
          {hoursLines.map((l) => (
            <p key={l.label} className={`text-xs ${l.closed ? 'text-red-400/80' : 'text-text-secondary'}`}>
              {l.label}: {l.value}
            </p>
          ))}
          <p className="text-xs mt-1"><OpenStatusInline config={hoursConfig} /></p>
        </Item>
        <Item icon={<MapPinIcon />} title="Location">
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="text-text-secondary hover:text-accent text-xs transition-colors">
            {addressLine1}
            <br />
            {addressLine2}
          </a>
        </Item>
        <Item icon={<PhoneIcon />} title="Call Us">
          <a href={phoneHref} className="text-text-secondary hover:text-accent text-xs transition-colors">{phone}</a>
        </Item>
        <Item icon={<CheckCircleIcon />} title="100% Halal" accent="bg-green-900/30 text-green-400">
          <p className="text-text-secondary text-xs">All meat is Halal certified</p>
        </Item>
      </div>
    </section>
  )
}
