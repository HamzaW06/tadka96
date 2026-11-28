import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin, unauthorized } from '@/lib/admin'

// GET ?format=csv downloads a spreadsheet-friendly list.
export async function GET(request: NextRequest) {
  if (!(await requireAdmin())) return unauthorized()
  const subscribers = await prisma.emailSignup.findMany({ orderBy: { createdAt: 'desc' } })
  if (request.nextUrl.searchParams.get('format') === 'csv') {
    // A leading ' stops spreadsheet apps from running a cell as a formula.
    const escape = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`
    const rows = [
      'email,source,signed_up',
      ...subscribers.map((s) => [escape(s.email), escape(s.source), s.createdAt.toISOString()].join(',')),
    ]
    return new NextResponse(rows.join('\n'), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="tadka96-subscribers-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    })
  }
  return NextResponse.json(subscribers)
}
