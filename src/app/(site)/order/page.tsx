import type { Metadata } from 'next'
import Link from 'next/link'
import { OpenStatusPanel } from '@/components/ui/OpenStatus'
import HoursList from '@/components/ui/HoursList'
import { PhoneIcon, MapPinIcon, ExternalIcon } from '@/components/ui/Icons'
import { getSettings } from '@/lib/settings'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Order Online',
  description: 'Order Tadka 96 for pickup or delivery — call us, or order on DoorDash or Uber Eats. Halal Indian fusion in League City, TX.',
  alternates: { canonical: '/order' },
}

interface Option {
  title: string
  description: string
  href: string
  cta: string
  className: string
  icon: string
  external: boolean
}

export default async function OrderPage() {
  const s = await getSettings()

  const options: Option[] = [
    s.onlineOrderUrl && {
      title: 'Order Pickup Online',
      description: 'Order directly from us — skip the line and the app fees.',
      href: s.onlineOrderUrl,
      cta: 'Start Your Order',
      className: 'bg-primary hover:bg-primary-dark text-white',
      icon: '🛍️',
      external: true,
    },
    s.phoneHref && {
      title: 'Call to Order',
      description: 'Pickup, large orders or special requests — we’re happy to help.',
      href: s.phoneHref,
      cta: s.phone,
      className: `${s.onlineOrderUrl ? 'bg-white/10 hover:bg-white/20' : 'bg-primary hover:bg-primary-dark'} text-white`,
      icon: '📞',
      external: false,
    },
    s.doordashUrl && {
      title: 'DoorDash',
      description: 'Delivery to your door through DoorDash.',
      href: s.doordashUrl,
      cta: 'Order on DoorDash',
      className: 'bg-[#EB1700] hover:bg-red-700 text-white',
      icon: '🚗',
      external: true,
    },
    s.ubereatsUrl && {
      title: 'Uber Eats',
      description: 'Delivery through Uber Eats.',
      href: s.ubereatsUrl,
      cta: 'Order on Uber Eats',
      className: 'bg-[#06C167] hover:bg-green-600 text-black',
      icon: '🛵',
      external: true,
    },
    s.grubhubUrl && {
      title: 'Grubhub',
      description: 'Delivery through Grubhub.',
      href: s.grubhubUrl,
      cta: 'Order on Grubhub',
      className: 'bg-[#FF8000] hover:bg-orange-600 text-black',
      icon: '🥡',
      external: true,
    },
  ].filter(Boolean) as Option[]

  return (
    <div className="min-h-screen pt-16 md:pt-20 page-transition">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <div className="text-center mb-8">
          <p className="text-accent text-sm font-semibold tracking-widest uppercase mb-2">Ready to Eat?</p>
          <h1 className="font-heading text-4xl sm:text-5xl font-bold text-text-primary mb-3">Order Tadka 96</h1>
          <p className="text-text-secondary max-w-xl mx-auto">
            Pickup or delivery — choose whatever is easiest for you. Not sure what to get?{' '}
            <Link href="/menu" className="text-accent underline underline-offset-2 hover:text-secondary">Browse the menu</Link>.
          </p>
        </div>

        <div className="flex justify-center mb-10">
          <OpenStatusPanel config={s.hoursConfig} />
        </div>

        <div className={`grid gap-4 mb-10 ${options.length >= 3 ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2'}`}>
          {options.map((o) => (
            <div key={o.title} className="bg-card-bg rounded-2xl border border-white/10 p-6 flex flex-col items-center text-center gap-3">
              <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center text-2xl" aria-hidden="true">
                {o.icon}
              </div>
              <h2 className="text-text-primary font-semibold text-lg">{o.title}</h2>
              <p className="text-text-secondary text-sm flex-1">{o.description}</p>
              <a
                href={o.href}
                {...(o.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className={`inline-flex items-center gap-2 font-semibold px-5 py-2.5 rounded-full text-sm transition-colors ${o.className}`}
              >
                {!o.external && <PhoneIcon className="w-4 h-4" />}
                {o.cta}
                {o.external && <ExternalIcon className="w-3.5 h-3.5" />}
              </a>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-card-bg rounded-2xl border border-white/10 p-6">
            <h2 className="font-heading text-xl font-bold text-text-primary mb-4">Hours</h2>
            <HoursList config={s.hoursConfig} compact />
          </div>
          <div className="bg-card-bg rounded-2xl border border-white/10 p-6">
            <h2 className="font-heading text-xl font-bold text-text-primary mb-4">Pickup Location</h2>
            <a href={s.mapsUrl} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2 text-text-secondary hover:text-accent text-sm">
              <MapPinIcon className="w-4 h-4 mt-0.5 text-accent shrink-0" />
              <span>
                {s.addressLine1}
                <br />
                {s.addressLine2}
                <span className="block text-accent mt-1">Get directions →</span>
              </span>
            </a>
          </div>
        </div>

        <div className="space-y-3">
          {s.gratuityNote && (
            <div className="flex items-start gap-3 bg-secondary/5 border border-secondary/20 rounded-xl p-4">
              <span className="text-lg" aria-hidden="true">💳</span>
              <p className="text-text-secondary text-sm"><span className="text-secondary font-semibold">Gratuity:</span> {s.gratuityNote}</p>
            </div>
          )}
          <div className="flex items-start gap-3 bg-green-900/10 border border-green-700/30 rounded-xl p-4">
            <span className="text-lg" aria-hidden="true">✅</span>
            <p className="text-text-secondary text-sm"><span className="text-green-400 font-semibold">100% Halal Certified:</span> All meat at Tadka 96 is Halal certified.</p>
          </div>
          <div className="flex items-start gap-3 bg-accent/5 border border-accent/20 rounded-xl p-4">
            <span className="text-lg" aria-hidden="true">🌶️</span>
            <p className="text-text-secondary text-sm"><span className="text-accent font-semibold">Spice Levels:</span> Request Mild, Medium, or Spicy when you order.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
