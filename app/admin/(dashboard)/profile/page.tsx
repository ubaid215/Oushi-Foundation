// app/admin-routes/profile/page.tsx
// Admin profile — view & update name and password

'use client'

import { useState, useTransition } from 'react'
import { useSession } from 'next-auth/react'

export default function ProfilePage() {
  const { data: session, update } = useSession()
  const [isPending, startTransition]  = useTransition()

  // Name form state
  const [name,    setName]    = useState(session?.user?.name ?? '')
  const [nameMsg, setNameMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Password form state
  const [currentPw,  setCurrentPw]  = useState('')
  const [newPw,      setNewPw]      = useState('')
  const [confirmPw,  setConfirmPw]  = useState('')
  const [pwMsg,      setPwMsg]      = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  async function handleNameSubmit(e: React.FormEvent) {
    e.preventDefault()
    setNameMsg(null)
    startTransition(async () => {
      try {
        const res = await fetch('/api/admin/profile', {
          method:  'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({ name }),
        })
        if (!res.ok) throw new Error(await res.text())
        await update({ name })
        setNameMsg({ type: 'success', text: 'Name updated successfully.' })
      } catch {
        setNameMsg({ type: 'error', text: 'Failed to update name. Please try again.' })
      }
    })
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault()
    setPwMsg(null)
    if (newPw !== confirmPw) {
      setPwMsg({ type: 'error', text: 'New passwords do not match.' })
      return
    }
    if (newPw.length < 8) {
      setPwMsg({ type: 'error', text: 'Password must be at least 8 characters.' })
      return
    }
    startTransition(async () => {
      try {
        const res = await fetch('/api/admin/profile', {
          method:  'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({ currentPassword: currentPw, newPassword: newPw }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error ?? 'Unknown error')
        setPwMsg({ type: 'success', text: 'Password changed successfully.' })
        setCurrentPw(''); setNewPw(''); setConfirmPw('')
      } catch (err: any) {
        setPwMsg({ type: 'error', text: err.message ?? 'Failed to change password.' })
      }
    })
  }

  return (
    <div className="max-w-xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--color-ink)' }}>Profile</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--color-ink-muted)' }}>
          Manage your account details.
        </p>
      </div>

      {/* Account info */}
      <div className="card card-body space-y-1">
        <p className="text-sm font-medium" style={{ color: 'var(--color-ink-muted)' }}>Email</p>
        <p className="font-semibold" style={{ color: 'var(--color-ink)' }}>
          {session?.user?.email ?? '—'}
        </p>
        <p className="text-xs mt-1" style={{ color: 'var(--color-ink-muted)' }}>
          Role: <span className="font-medium uppercase">{(session?.user as any)?.role ?? 'ADMIN'}</span>
        </p>
      </div>

      {/* Update name */}
      <div className="card card-body">
        <h2 className="font-semibold mb-4" style={{ color: 'var(--color-ink)' }}>Display Name</h2>
        <form onSubmit={handleNameSubmit} className="space-y-4">
          <div>
            <label className="form-label" htmlFor="name">Name</label>
            <input
              id="name"
              type="text"
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              maxLength={80}
            />
          </div>
          {nameMsg && (
            <p className={`text-sm ${nameMsg.type === 'success' ? 'text-emerald-600' : 'text-red-600'}`}>
              {nameMsg.text}
            </p>
          )}
          <button type="submit" className="btn btn-primary" disabled={isPending}>
            {isPending ? 'Saving…' : 'Save Name'}
          </button>
        </form>
      </div>

      {/* Change password */}
      <div className="card card-body">
        <h2 className="font-semibold mb-4" style={{ color: 'var(--color-ink)' }}>Change Password</h2>
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div>
            <label className="form-label" htmlFor="currentPw">Current Password</label>
            <input
              id="currentPw"
              type="password"
              className="input"
              value={currentPw}
              onChange={(e) => setCurrentPw(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>
          <div>
            <label className="form-label" htmlFor="newPw">New Password</label>
            <input
              id="newPw"
              type="password"
              className="input"
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
            />
          </div>
          <div>
            <label className="form-label" htmlFor="confirmPw">Confirm New Password</label>
            <input
              id="confirmPw"
              type="password"
              className="input"
              value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
              required
              autoComplete="new-password"
            />
          </div>
          {pwMsg && (
            <p className={`text-sm ${pwMsg.type === 'success' ? 'text-emerald-600' : 'text-red-600'}`}>
              {pwMsg.text}
            </p>
          )}
          <button type="submit" className="btn btn-primary" disabled={isPending}>
            {isPending ? 'Updating…' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  )
}
