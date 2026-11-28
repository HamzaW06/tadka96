'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect, type ReactNode } from 'react'
import { OpenStatusBadge } from '@/components/ui/OpenStatus'
import { PhoneIcon } from '@/components/ui/Icons'
import type { HoursConfig } from '@/lib/hours'

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/menu', label: 'Menu' },
  { href: '/order', label: 'Order' },
  { href: '/catering', label: 'Catering' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
]

interface NavbarProps {
  hoursConfig: HoursConfig
  phone: string
  phoneHref: string
  banner: ReactNode
}

export default function Navbar({ hoursConfig, phone, phoneHref, banner }: NavbarProps) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close the mobile menu on navigation
  useEffect(() => setIsOpen(false), [pathname])

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname?.startsWith(href))
  const solid = scrolled || isOpen

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 bg-accent text-dark-bg font-semibold px-4 py-2 rounded-lg text-sm"
      >
        Skip to main content
      </a>
      {banner}
      <div
        className={`transition-all duration-300 ${
          solid ? 'bg-dark-bg/95 backdrop-blur-md shadow-lg shadow-black/20' : 'bg-gradient-to-b from-dark-bg/70 to-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16 md:h-20">
            <Link href="/" className="flex items-center gap-2" aria-label="Tadka 96 — Home">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-sm font-heading">96</span>
              </div>
              <div className="hidden sm:block">
                <span className="text-text-primary font-heading font-bold text-lg leading-tight">
                  Tadka <span className="text-accent">96</span>
                </span>
                <p className="text-text-secondary text-xs -mt-0.5">Indian Fusion Restaurant</p>
              </div>
            </Link>

            <nav className="hidden lg:flex items-center gap-0.5" aria-label="Main navigation">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive(link.href) ? 'page' : undefined}
                  className={`px-3 py-2 text-sm font-medium transition-colors rounded-lg hover:bg-white/5 ${
                    isActive(link.href) ? 'text-accent' : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-2 sm:gap-3">
              <OpenStatusBadge config={hoursConfig} />
              {phoneHref && (
                <a
                  href={phoneHref}
                  className="hidden xl:inline-flex items-center gap-1.5 text-text-secondary hover:text-accent text-sm font-medium"
                >
                  <PhoneIcon className="w-4 h-4" />
                  {phone}
                </a>
              )}
              <Link
                href="/order"
                className="hidden md:inline-flex items-center gap-1.5 bg-primary hover:bg-primary-dark text-white text-sm font-semibold px-4 py-2 rounded-full transition-colors"
              >
                Order Now
              </Link>
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="lg:hidden p-2 text-text-secondary hover:text-text-primary transition-colors"
                aria-label={isOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={isOpen}
                aria-controls="mobile-nav"
              >
                <div className="w-5 h-4 flex flex-col justify-between">
                  <span className={`block h-0.5 bg-current transition-all duration-300 ${isOpen ? 'rotate-45 translate-y-1.5' : ''}`} />
                  <span className={`block h-0.5 bg-current transition-all duration-300 ${isOpen ? 'opacity-0' : ''}`} />
                  <span className={`block h-0.5 bg-current transition-all duration-300 ${isOpen ? '-rotate-45 -translate-y-2' : ''}`} />
                </div>
              </button>
            </div>
          </div>
        </div>

        <div
          id="mobile-nav"
          className={`lg:hidden transition-all duration-300 overflow-hidden ${isOpen ? 'max-h-[34rem] opacity-100' : 'max-h-0 opacity-0'}`}
        >
          <nav className="border-t border-white/10 px-4 py-4 flex flex-col gap-1" aria-label="Mobile navigation">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-3 text-base font-medium transition-colors hover:bg-white/5 rounded-lg ${
                  isActive(link.href) ? 'text-accent' : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link href="/faq" className="px-4 py-3 text-base font-medium text-text-secondary hover:text-text-primary hover:bg-white/5 rounded-lg">
              FAQ
            </Link>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {phoneHref && (
                <a href={phoneHref} className="text-center border border-accent text-accent py-3 rounded-full font-semibold">
                  Call Us
                </a>
              )}
              <Link href="/order" className={`text-center bg-primary text-white py-3 rounded-full font-semibold ${phoneHref ? '' : 'col-span-2'}`}>
                Order Now
              </Link>
            </div>
          </nav>
        </div>
      </div>
    </header>
  )
}
