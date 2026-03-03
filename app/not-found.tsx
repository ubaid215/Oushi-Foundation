// app/not-found.tsx — Global 404 page

import Link from 'next/link'

export default function NotFound() {
  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 text-center"
      style={{ background: 'var(--color-manuscript)' }}
    >
      <div>
        <p
          className="text-7xl font-bold mb-4"
          style={{ color: 'var(--color-mist-gray)' }}
        >
          404
        </p>
        <h1 className="text-2xl font-semibold mb-2" style={{ color: 'var(--color-ink)' }}>
          Page not found
        </h1>
        <p className="text-sm mb-8 max-w-sm" style={{ color: 'var(--color-ink-muted)' }}>
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link href="/" className="btn btn-primary">
            Go Home
          </Link>
          <Link href="/articles" className="btn btn-secondary">
            Browse Articles
          </Link>
        </div>
      </div>
    </div>
  )
}
