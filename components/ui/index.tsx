// components/ui/index.tsx — All primitive UI components

import Link from 'next/link'
import { cn } from '@/lib/utils'

/* ── Button ─────────────────────────────────────────────────────────────── */

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'gold'
  size?: 'sm' | 'md' | 'lg' | 'icon'
  loading?: boolean
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        'btn',
        `btn-${variant}`,
        size === 'sm' && 'btn-sm',
        size === 'lg' && 'btn-lg',
        size === 'icon' && 'btn-icon',
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <>
          <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
          </svg>
          <span>Loading…</span>
        </>
      ) : children}
    </button>
  )
}

/* ── Badge ───────────────────────────────────────────────────────────────── */

interface BadgeProps {
  variant?: 'published' | 'draft' | 'gold' | 'red'
  children: React.ReactNode
  className?: string
}

export function Badge({ variant = 'draft', children, className }: BadgeProps) {
  return (
    <span className={cn('badge', `badge-${variant}`, className)}>
      {children}
    </span>
  )
}

/* ── Tag ─────────────────────────────────────────────────────────────────── */

interface TagProps {
  label: string
  href?: string
  variant?: 'default' | 'gold'
  className?: string
}

export function Tag({ label, href, variant = 'default', className }: TagProps) {
  const cls = cn('tag', variant === 'gold' && 'tag-gold', className)
  if (href) return <Link href={href as any} className={cls}>{label}</Link>
  return <span className={cls}>{label}</span>
}

/* ── Card ────────────────────────────────────────────────────────────────── */

interface CardProps {
  children: React.ReactNode
  className?: string
  compact?: boolean
  href?: string
}

export function Card({ children, className, compact, href }: CardProps) {
  const cls = cn('card', compact && 'card-compact', className)
  if (href) return <Link href={href as any} className={cls}>{children}</Link>
  return <div className={cls}>{children}</div>
}

export function CardBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('card-body', className)}>{children}</div>
}

/* ── Skeleton ────────────────────────────────────────────────────────────── */

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton', className)} aria-hidden="true" />
}

export function CardSkeleton() {
  return (
    <div className="card">
      <Skeleton className="h-44 w-full rounded-none" />
      <div className="card-body space-y-3">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
        <div className="flex gap-2 pt-1">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
      </div>
    </div>
  )
}

/* ── Pagination ──────────────────────────────────────────────────────────── */

interface PaginationProps {
  total: number
  limit: number
  current: number
  baseUrl: string     // e.g. "/articles?category=fiqh"
}

export function Pagination({ total, limit, current, baseUrl }: PaginationProps) {
  const pages = Math.ceil(total / limit)
  if (pages <= 1) return null

  const sep = baseUrl.includes('?') ? '&' : '?'
  const url = (p: number) => `${baseUrl}${sep}page=${p}`

  // Generate page range: always show first, last, and 2 around current
  const range: (number | '…')[] = []
  for (let p = 1; p <= pages; p++) {
    if (p === 1 || p === pages || (p >= current - 2 && p <= current + 2)) {
      range.push(p)
    } else if (range[range.length - 1] !== '…') {
      range.push('…')
    }
  }

  return (
    <nav
      className="flex items-center justify-center gap-1 mt-10"
      aria-label="Pagination"
    >
      {/* Prev */}
      {current > 1 ? (
        <Link href={url(current - 1) as any} className="btn btn-ghost btn-sm" rel="prev">
          ← Prev
        </Link>
      ) : (
        <span className="btn btn-ghost btn-sm opacity-40 cursor-default">← Prev</span>
      )}

      {/* Pages */}
      {range.map((p, i) =>
        p === '…' ? (
          <span key={`ellipsis-${i}`} className="px-2 text-sm" style={{ color: 'var(--color-ink-muted)' }}>…</span>
        ) : (
          <Link
            key={p}
            href={url(p as number) as any}
            className={cn(
              'btn btn-sm',
              p === current ? 'btn-primary' : 'btn-ghost'
            )}
            aria-current={p === current ? 'page' : undefined}
          >
            {p}
          </Link>
        )
      )}

      {/* Next */}
      {current < pages ? (
        <Link href={url(current + 1) as any} className="btn btn-ghost btn-sm" rel="next">
          Next →
        </Link>
      ) : (
        <span className="btn btn-ghost btn-sm opacity-40 cursor-default">Next →</span>
      )}
    </nav>
  )
}

/* ── Empty state ─────────────────────────────────────────────────────────── */

export function EmptyState({
  title = 'Nothing found',
  message = 'Try adjusting your search or filters.',
  icon,
}: {
  title?: string
  message?: string
  icon?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      {icon ?? (
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 text-2xl"
          style={{ background: 'var(--color-mist-light)' }}
        >
          🔍
        </div>
      )}
      <h3 className="font-semibold text-lg mb-1" style={{ color: 'var(--color-ink)' }}>{title}</h3>
      <p className="text-sm max-w-xs" style={{ color: 'var(--color-ink-muted)' }}>{message}</p>
    </div>
  )
}
