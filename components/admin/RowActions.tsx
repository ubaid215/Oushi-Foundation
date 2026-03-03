// components/admin/RowActions.tsx
// Generic row action buttons — used in every admin content table
'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface RowActionsProps {
  id:          string
  slug?:       string
  published?:  boolean
  editHref:    string        // e.g. '/admin/fatawa/[id]/edit'
  viewHref?:   string        // public URL, only shown when published
  apiPath:     string        // e.g. '/api/fatawa'
  deleteLabel?: string
  onDeleted?:  () => void
}

export function RowActions({
  id, slug, published, editHref, viewHref, apiPath, deleteLabel = 'this item'
}: RowActionsProps) {
  const router  = useRouter()
  const [busy, setBusy] = useState(false)

  async function handleDelete() {
    if (!confirm(`Delete ${deleteLabel}? This cannot be undone.`)) return
    setBusy(true)
    try {
      await fetch(`${apiPath}/${id}`, { method: 'DELETE' })
      router.refresh()
    } finally {
      setBusy(false)
    }
  }

  async function handleTogglePublish() {
    setBusy(true)
    try {
      await fetch(`${apiPath}/${id}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ published: !published }),
      })
      router.refresh()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex items-center gap-0.5">
      {/* Edit */}
      <Link href={editHref} className="btn btn-ghost btn-icon btn-sm" title="Edit">
        <EditIcon />
      </Link>

      {/* View live */}
      {published && viewHref && (
        <a
          href={viewHref}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-ghost btn-icon btn-sm"
          title="View live"
        >
          <EyeIcon />
        </a>
      )}

      {/* Toggle publish (only if published prop provided) */}
      {published !== undefined && (
        <button
          className="btn btn-ghost btn-icon btn-sm"
          onClick={handleTogglePublish}
          disabled={busy}
          title={published ? 'Unpublish' : 'Publish'}
        >
          {published ? <UnpublishIcon /> : <PublishIcon />}
        </button>
      )}

      {/* Delete */}
      <button
        className="btn btn-ghost btn-icon btn-sm"
        onClick={handleDelete}
        disabled={busy}
        title="Delete"
        style={{ color: '#ef4444' }}
      >
        <TrashIcon />
      </button>
    </div>
  )
}

/* ── Icons ── */
export function EditIcon()      { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg> }
export function EyeIcon()       { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg> }
export function TrashIcon()     { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg> }
function PublishIcon()   { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M22 2 11 13"/><path d="M22 2 15 22 11 13 2 9l20-7z"/></svg> }
function UnpublishIcon() { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg> }
