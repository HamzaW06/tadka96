import { redirect } from 'next/navigation'

// Old bookmark → new inbox
export default function ContactsRedirect() {
  redirect('/admin/inbox')
}
