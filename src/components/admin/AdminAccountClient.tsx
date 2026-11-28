'use client'

import { useState, type FormEvent } from 'react'
import { api, btnDanger, btnPrimary, cardClass, Field, inputClass, useToast } from '@/components/admin/ui'

interface StaffUser {
  id: string
  email: string
  name: string | null
  createdAt: string
}

export default function AdminAccountClient({ currentUserId, initialUsers }: { currentUserId: string; initialUsers: StaffUser[] }) {
  const toast = useToast()
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [savingPw, setSavingPw] = useState(false)
  const [users, setUsers] = useState(initialUsers)
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '' })
  const [addingUser, setAddingUser] = useState(false)

  const changePassword = async (e: FormEvent) => {
    e.preventDefault()
    setSavingPw(true)
    try {
      await api('/api/admin/account/password', { method: 'PUT', body: pw })
      setPw({ currentPassword: '', newPassword: '', confirmPassword: '' })
      toast('Password updated')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not update password', 'error')
    } finally {
      setSavingPw(false)
    }
  }

  const addUser = async (e: FormEvent) => {
    e.preventDefault()
    setAddingUser(true)
    try {
      const user = await api<StaffUser>('/api/admin/users', { method: 'POST', body: newUser })
      setUsers((prev) => [...prev, user])
      setNewUser({ name: '', email: '', password: '' })
      toast(`Added ${user.email}. Share the password with them privately.`)
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not add account', 'error')
    } finally {
      setAddingUser(false)
    }
  }

  const removeUser = async (u: StaffUser) => {
    if (!confirm(`Remove ${u.email}? They will be signed out and can no longer access the dashboard.`)) return
    try {
      await api(`/api/admin/users/${u.id}`, { method: 'DELETE' })
      setUsers((prev) => prev.filter((x) => x.id !== u.id))
      toast('Account removed')
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not remove account', 'error')
    }
  }

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <form onSubmit={changePassword} className={`${cardClass} p-5 space-y-4 h-fit`}>
        <h2 className="font-heading text-lg font-bold text-text-primary">Change Your Password</h2>
        <Field label="Current password">
          <input type="password" required autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} className={inputClass} />
        </Field>
        <Field label="New password" hint="At least 10 characters. A short phrase is easiest to remember.">
          <input type="password" required minLength={10} autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} className={inputClass} />
        </Field>
        <Field label="Confirm new password">
          <input type="password" required autoComplete="new-password" value={pw.confirmPassword} onChange={(e) => setPw({ ...pw, confirmPassword: e.target.value })} className={inputClass} />
        </Field>
        <button type="submit" disabled={savingPw} className={btnPrimary}>{savingPw ? 'Saving…' : 'Update Password'}</button>
      </form>

      <div className="space-y-6">
        <div className={cardClass}>
          <h2 className="font-heading text-lg font-bold text-text-primary p-5 pb-3">Staff Accounts</h2>
          <ul className="divide-y divide-white/5">
            {users.map((u) => (
              <li key={u.id} className="flex items-center gap-3 px-5 py-3">
                <div className="flex-1 min-w-0">
                  <p className="text-text-primary text-sm truncate">
                    {u.name || u.email} {u.id === currentUserId && <span className="text-accent text-xs">(you)</span>}
                  </p>
                  {u.name && <p className="text-text-secondary text-xs truncate">{u.email}</p>}
                </div>
                {u.id !== currentUserId && users.length > 1 && (
                  <button onClick={() => removeUser(u)} className={btnDanger}>Remove</button>
                )}
              </li>
            ))}
          </ul>
        </div>

        <form onSubmit={addUser} className={`${cardClass} p-5 space-y-4`}>
          <h2 className="font-heading text-lg font-bold text-text-primary">Add a Staff Account</h2>
          <p className="text-text-secondary text-xs -mt-2">Staff accounts can edit everything in this dashboard.</p>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Name">
              <input value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} className={inputClass} />
            </Field>
            <Field label="Email *">
              <input type="email" required value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className={inputClass} />
            </Field>
          </div>
          <Field label="Temporary password *" hint="At least 10 characters. Ask them to change it after signing in.">
            <input type="text" required minLength={10} autoComplete="off" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} className={inputClass} />
          </Field>
          <button type="submit" disabled={addingUser} className={btnPrimary}>{addingUser ? 'Adding…' : 'Add Account'}</button>
        </form>
      </div>
    </div>
  )
}
