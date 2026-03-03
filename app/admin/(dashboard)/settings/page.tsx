// app/admin-routes/settings/page.tsx
// Site-wide settings (static for now — extend with DB-backed settings model as needed)

import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Settings' }

export default function SettingsPage() {
  return (
    <div className="max-w-xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--color-ink)' }}>Settings</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--color-ink-muted)' }}>
          Site configuration and preferences.
        </p>
      </div>

      {/* Site info */}
      <div className="card card-body space-y-4">
        <h2 className="font-semibold" style={{ color: 'var(--color-ink)' }}>Site Information</h2>

        <div>
          <p className="form-label">Site Name</p>
          <p className="text-sm font-medium" style={{ color: 'var(--color-ink)' }}>Oushi Foundation</p>
        </div>

        <div>
          <p className="form-label">Base URL</p>
          <code className="text-xs px-2 py-1 rounded" style={{ background: 'var(--color-mist-light)', color: 'var(--color-ink)' }}>
            {process.env.NEXT_PUBLIC_BASE_URL ?? 'https://oushifoundation.com'}
          </code>
        </div>

        <div>
          <p className="form-label">Environment</p>
          <code className="text-xs px-2 py-1 rounded" style={{ background: 'var(--color-mist-light)', color: 'var(--color-ink)' }}>
            {process.env.NODE_ENV}
          </code>
        </div>
      </div>

      {/* SEO defaults */}
      <div className="card card-body space-y-4">
        <h2 className="font-semibold" style={{ color: 'var(--color-ink)' }}>SEO Defaults</h2>
        <p className="text-sm" style={{ color: 'var(--color-ink-muted)' }}>
          Default SEO values are configured in{' '}
          <code className="text-xs px-1 rounded" style={{ background: 'var(--color-mist-light)' }}>
            app/layout.tsx
          </code>
          {' '}using the Next.js Metadata API. Per-content SEO fields are managed from each content's edit page.
        </p>
      </div>

      {/* Cache */}
      <div className="card card-body space-y-4">
        <h2 className="font-semibold" style={{ color: 'var(--color-ink)' }}>Cache</h2>
        <p className="text-sm" style={{ color: 'var(--color-ink-muted)' }}>
          Public pages are revalidated every <strong>3600 seconds</strong> (1 hour). To force a
          full revalidation, trigger a new deployment or use the Next.js on-demand revalidation API.
        </p>
        <div
          className="rounded-lg p-3 text-xs font-mono"
          style={{ background: 'var(--color-mist-light)', color: 'var(--color-ink-muted)' }}
        >
          POST /api/revalidate?secret=YOUR_SECRET&path=/articles
        </div>
      </div>

      {/* Danger zone */}
      <div
        className="card card-body space-y-3 border"
        style={{ borderColor: '#fca5a5' }}
      >
        <h2 className="font-semibold text-red-700">Danger Zone</h2>
        <p className="text-sm" style={{ color: 'var(--color-ink-muted)' }}>
          These actions are irreversible. Proceed with caution.
        </p>
        <p className="text-sm text-red-600">
          Database operations should be performed via Prisma CLI or your hosting provider's admin tools.
        </p>
      </div>
    </div>
  )
}
