import Link from 'next/link'
import EmailSignup from '@/components/layout/EmailSignup'
import HoursList from '@/components/ui/HoursList'
import { FacebookIcon, InstagramIcon, TikTokIcon, CheckCircleIcon } from '@/components/ui/Icons'
import type { HoursConfig } from '@/lib/hours'

interface FooterProps {
  settings: {
    name: string
    addressLine1: string
    addressLine2: string
    mapsUrl: string
    phone: string
    phoneHref: string
    email: string
    instagramUrl: string
    facebookUrl: string
    tiktokUrl: string
    taglineShort: string
    taglineHindi: string
    hoursConfig: HoursConfig
  }
}

const links = [
  { href: '/', label: 'Home' },
  { href: '/menu', label: 'Menu' },
  { href: '/order', label: 'Order Online' },
  { href: '/catering', label: 'Catering' },
  { href: '/gallery', label: 'Photo Gallery' },
  { href: '/about', label: 'About Us' },
  { href: '/faq', label: 'FAQ' },
  { href: '/contact', label: 'Contact' },
]

export default function Footer({ settings: s }: FooterProps) {
  const socials = [
    { href: s.instagramUrl, label: 'Instagram', Icon: InstagramIcon },
    { href: s.facebookUrl, label: 'Facebook', Icon: FacebookIcon },
    { href: s.tiktokUrl, label: 'TikTok', Icon: TikTokIcon },
  ].filter((x) => x.href)

  return (
    <footer className="bg-[#12121e] border-t border-white/10 text-text-secondary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <span className="text-white font-bold text-sm font-heading">96</span>
              </div>
              <div>
                <p className="text-text-primary font-heading font-bold text-lg">{s.name}</p>
                <p className="text-xs">Indian Fusion Restaurant</p>
              </div>
            </div>
            {s.taglineShort && <p className="text-sm italic text-secondary mb-3">&ldquo;{s.taglineShort}&rdquo;</p>}
            <div className="flex gap-3">
              {socials.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-full bg-white/5 hover:bg-accent/20 flex items-center justify-center transition-colors"
                  aria-label={label}
                >
                  <Icon className="w-4 h-4 text-text-primary" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-text-primary font-semibold mb-3">Explore</h3>
            <ul className="space-y-2 text-sm">
              {links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-accent transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-text-primary font-semibold mb-3">Visit Us</h3>
            <div className="space-y-2 text-sm">
              <p>
                <a href={s.mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
                  {s.addressLine1}
                  {s.addressLine2 && (
                    <>
                      <br />
                      {s.addressLine2}
                    </>
                  )}
                </a>
              </p>
              {s.phoneHref && (
                <p>
                  <a href={s.phoneHref} className="hover:text-accent transition-colors">{s.phone}</a>
                </p>
              )}
              {s.email && (
                <p>
                  <a href={`mailto:${s.email}`} className="hover:text-accent transition-colors break-all">{s.email}</a>
                </p>
              )}
              <div className="pt-1">
                <HoursList config={s.hoursConfig} compact />
              </div>
              <div className="inline-flex items-center gap-1.5 bg-green-900/30 border border-green-700/50 text-green-400 text-xs px-2.5 py-1 rounded-full mt-1">
                <CheckCircleIcon className="w-3 h-3" />
                100% Halal Certified
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-text-primary font-semibold mb-1">Stay in the Loop</h3>
            <p className="text-xs mb-1">Get notified about weekend specials and new menu items.</p>
            <EmailSignup />
            <p className="text-xs text-text-secondary/50 mt-2">No spam. Unsubscribe anytime.</p>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs">
          <p>© {new Date().getFullYear()} {s.name} — Indian Fusion Restaurant. All rights reserved.</p>
          {s.taglineHindi && <p className="italic text-secondary">&ldquo;{s.taglineHindi}&rdquo;</p>}
        </div>
        <div className="text-center mt-4">
          <Link href="/admin/login" className="text-white/30 hover:text-white/60 text-[11px] transition-colors">
            Staff Login
          </Link>
        </div>
      </div>
    </footer>
  )
}
