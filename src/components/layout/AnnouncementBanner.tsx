import Link from 'next/link'
import { isSafeLink } from '@/lib/utils'

interface Props {
  text: string
  link?: string
  style: 'info' | 'warning' | 'promo'
}

const styles = {
  promo: 'bg-gradient-to-r from-primary via-accent to-secondary text-white',
  info: 'bg-blue-900 text-blue-50',
  warning: 'bg-amber-500 text-dark-bg',
}

export default function AnnouncementBanner({ text, link, style }: Props) {
  const content = <span className="truncate">{text}</span>
  const className = `h-10 flex items-center justify-center gap-2 px-4 text-xs sm:text-sm font-semibold ${styles[style]}`
  if (!link || !isSafeLink(link)) return <div className={className} role="region" aria-label="Announcement">{content}</div>
  const external = /^https?:\/\//i.test(link)
  return external ? (
    <a href={link} target="_blank" rel="noopener noreferrer" className={`${className} hover:opacity-90`}>
      {content} <span aria-hidden="true">→</span>
    </a>
  ) : (
    <Link href={link} className={`${className} hover:opacity-90`}>
      {content} <span aria-hidden="true">→</span>
    </Link>
  )
}
