import { NextResponse } from 'next/server'
import { getSettings } from '@/lib/settings'

export const revalidate = 300

// Public, non-sensitive site info (used by integrations / future apps).
export async function GET() {
  const s = await getSettings()
  return NextResponse.json({
    name: s.name,
    address: s.address,
    phone: s.phone,
    email: s.email,
    hours: s.hoursConfig,
    instagram: s.instagramUrl,
    facebook: s.facebookUrl,
    orderLinks: { online: s.onlineOrderUrl, doordash: s.doordashUrl, ubereats: s.ubereatsUrl, grubhub: s.grubhubUrl },
  })
}
