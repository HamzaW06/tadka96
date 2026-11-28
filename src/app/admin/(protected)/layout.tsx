import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import AdminSidebar from '@/components/admin/AdminSidebar'
import { ToastProvider } from '@/components/admin/ui'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s · Tadka 96 Admin' },
  robots: { index: false, follow: false },
}

export default async function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session?.user) redirect('/admin/login')

  const unread = await prisma.contactSubmission.count({ where: { isRead: false } }).catch(() => 0)

  return (
    <ToastProvider>
      <div className="min-h-screen bg-dark-bg">
        <AdminSidebar unread={unread} userEmail={session.user.email || ''} />
        <main className="md:ml-64 min-h-screen">
          <div className="p-4 sm:p-6 lg:p-8 pt-20 md:pt-8 max-w-6xl">{children}</div>
        </main>
      </div>
    </ToastProvider>
  )
}
