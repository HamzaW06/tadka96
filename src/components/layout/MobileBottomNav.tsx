'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BagIcon, HomeIcon, MenuIcon, PhoneIcon, CalendarIcon } from '@/components/ui/Icons'

const navItems = [
  { href: '/', label: 'Home', Icon: HomeIcon },
  { href: '/menu', label: 'Menu', Icon: MenuIcon },
  { href: '/order', label: 'Order', Icon: BagIcon },
  { href: '/catering', label: 'Catering', Icon: CalendarIcon },
]

export default function MobileBottomNav({ phoneHref }: { phoneHref: string }) {
  const pathname = usePathname()

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-dark-bg/95 backdrop-blur-md border-t border-white/10 pb-[env(safe-area-inset-bottom)]"
      aria-label="Quick links"
    >
      <div className="flex">
        {navItems.map(({ href, label, Icon }) => {
          const isActive = href === '/' ? pathname === '/' : pathname?.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? 'page' : undefined}
              className={`flex-1 flex flex-col items-center gap-0.5 py-3 text-xs font-medium transition-colors ${
                isActive ? 'text-accent' : 'text-text-secondary'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </Link>
          )
        })}
        {phoneHref && (
          <a href={phoneHref} className="flex-1 flex flex-col items-center gap-0.5 py-3 text-xs font-medium text-green-400">
            <PhoneIcon className="w-5 h-5" />
            <span>Call</span>
          </a>
        )}
      </div>
    </nav>
  )
}
