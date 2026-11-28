import 'server-only'
import { NextResponse } from 'next/server'
import { revalidatePath, revalidateTag } from 'next/cache'
import type { ZodError } from 'zod'
import { auth } from '@/lib/auth'

/** Returns the session for a signed-in staff member, or null. */
export async function requireAdmin() {
  const session = await auth()
  return session?.user?.id ? session : null
}

export function unauthorized() {
  return NextResponse.json({ error: 'Your session has expired. Please sign in again.' }, { status: 401 })
}

export function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 })
}

export function zodMessage(error: ZodError): string {
  const issue = error.issues[0]
  if (!issue) return 'Invalid input'
  // Our own messages are already readable; only label zod's generic ones.
  if (!/^(Invalid|Too |Expected)/.test(issue.message)) return issue.message
  const field = issue.path
    .join(' ')
    .replace(/([A-Z])/g, ' $1')
    .toLowerCase()
    .trim()
  return field ? `${field.charAt(0).toUpperCase() + field.slice(1)}: ${issue.message}` : issue.message
}

/** Refresh cached public pages after an admin edit so changes show immediately. */
export function revalidateSite(...tags: Array<'menu' | 'settings' | 'specials'>) {
  for (const tag of tags) revalidateTag(tag)
  revalidatePath('/', 'layout')
}
