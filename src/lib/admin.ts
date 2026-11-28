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

/** The Prisma error code of a database error, if it is one (e.g. P2025 = record not found). */
function dbErrorCode(error: unknown): string | undefined {
  const code = (error as { code?: unknown } | null)?.code
  return typeof code === 'string' && /^P\d{4}$/.test(code) ? code : undefined
}

/** True when the record no longer exists — usually another staff member deleted it. */
export const isGone = (error: unknown) => dbErrorCode(error) === 'P2025'

/**
 * The response for an error caught in an admin route. Problems caused by a stale
 * screen (someone else deleted the record, or changed it at the same moment) get a
 * clear "refresh the page" message instead of a generic failure; anything
 * unexpected is logged and reported with `fallback`.
 */
export function adminError(
  where: string,
  error: unknown,
  fallback: string,
  messages: { notFound?: string; related?: string } = {}
) {
  if (error instanceof SyntaxError) return badRequest('Invalid request.')
  switch (dbErrorCode(error)) {
    case 'P2025': // record to update was not found
      return NextResponse.json({ error: messages.notFound ?? 'Someone else deleted this. Refresh the page.' }, { status: 404 })
    case 'P2003': // a linked record is missing (e.g. the item's category was deleted)
      return badRequest(messages.related ?? 'That category no longer exists. Refresh the page.')
    case 'P2002': // unique value taken by a simultaneous save
      return NextResponse.json({ error: 'Someone else just saved the same thing. Refresh the page and try again.' }, { status: 409 })
  }
  console.error(`${where} error:`, error)
  return NextResponse.json({ error: fallback }, { status: 500 })
}
