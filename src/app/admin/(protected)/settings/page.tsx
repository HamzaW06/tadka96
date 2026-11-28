import { getRawSettingsForAdmin } from '@/lib/settings'
import AdminSettingsClient from '@/components/admin/AdminSettingsClient'
import { PageHeader } from '@/components/admin/ui'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Hours & Settings' }

const TABS = ['basics', 'hours', 'announcement', 'ordering', 'content', 'reviews'] as const

export default async function AdminSettingsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams
  const settings = await getRawSettingsForAdmin()
  const initialTab = (TABS as readonly string[]).includes(tab || '') ? (tab as (typeof TABS)[number]) : 'basics'
  return (
    <div>
      <PageHeader title="Hours & Settings" description="Everything customers see about the restaurant — saved changes go live immediately." />
      <AdminSettingsClient initialSettings={settings} initialTab={initialTab} />
    </div>
  )
}
