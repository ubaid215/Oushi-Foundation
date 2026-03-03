// components/search/SearchBar.tsx
'use client'

import { useCallback, useTransition, useRef } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { buildSearchParams } from '@/lib/utils'

interface SearchBarProps {
  placeholder?: string
  className?:   string
}

export function SearchBar({
  placeholder = 'Search...',
  className   = '',
}: SearchBarProps) {
  const router        = useRouter()
  const pathname      = usePathname()
  const searchParams  = useSearchParams()
  const [isPending, startTransition] = useTransition()
  const timerRef      = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value

      if (timerRef.current) clearTimeout(timerRef.current)

      timerRef.current = setTimeout(() => {
        const qs = buildSearchParams(searchParams, { q: value || null })
        startTransition(() => {
          router.replace(`${pathname}${qs ? `?${qs}` : ''}`)
        })
      }, 350)
    },
    [pathname, router, searchParams]
  )

  return (
    <div className={`relative ${className}`}>
      {/* Search icon */}
      <span
        className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
        style={{ color: 'var(--color-ink-muted)' }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
      </span>

      <input
        type="search"
        className="input pl-9 pr-4"
        placeholder={placeholder}
        defaultValue={searchParams.get('q') ?? ''}
        onChange={handleChange}
        aria-label={placeholder}
      />

      {/* Loading indicator */}
      {isPending && (
        <span className="absolute right-3 top-1/2 -translate-y-1/2">
          <svg
            className="animate-spin"
            width="14" height="14" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5"
            style={{ color: 'var(--color-emerald-600)' }}
          >
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
          </svg>
        </span>
      )}
    </div>
  )
}
