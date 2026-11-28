import type { Metadata } from 'next'
import CateringClient from './CateringClient'
import { getSettings } from '@/lib/settings'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Catering',
  description:
    'Book Tadka 96 for your next event — weddings, birthdays, corporate lunches and more. Halal Indian Fusion catering in League City and the Houston area.',
  alternates: { canonical: '/catering' },
}

export default async function CateringPage() {
  const s = await getSettings()
  return <CateringClient phone={s.phone} phoneHref={s.phoneHref} cateringText={s.cateringText} />
}
