// lib/utils.ts — Shared utility functions

import { type ClassValue, clsx } from 'clsx'

// ─── Class merging ────────────────────────────────────────────────────────────

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

// ─── Slug generation ──────────────────────────────────────────────────────────

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')         // spaces → hyphens
    .replace(/[^\w-]+/g, '')      // strip non-word chars
    .replace(/--+/g, '-')         // collapse double hyphens
    .replace(/^-+|-+$/g, '')      // trim leading/trailing hyphens
}

// ─── Date formatting ──────────────────────────────────────────────────────────

export function formatDate(date: Date | string | null): string {
  if (!date) return ''
  return new Intl.DateTimeFormat('en-US', {
    year:  'numeric',
    month: 'long',
    day:   'numeric',
  }).format(new Date(date))
}

export function formatDateShort(date: Date | string | null): string {
  if (!date) return ''
  return new Intl.DateTimeFormat('en-US', {
    year:  'numeric',
    month: 'short',
    day:   'numeric',
  }).format(new Date(date))
}

// ─── Text truncation ──────────────────────────────────────────────────────────

export function truncate(text: string, length: number): string {
  if (text.length <= length) return text
  return text.slice(0, length).trimEnd() + '…'
}

// ─── Search params builder ────────────────────────────────────────────────────

export function buildSearchParams(
  current: URLSearchParams,
  updates: Record<string, string | null>
): string {
  const params = new URLSearchParams(current)
  for (const [key, value] of Object.entries(updates)) {
    if (value === null || value === '') {
      params.delete(key)
    } else {
      params.set(key, value)
    }
  }
  // Always reset to page 1 when filters change
  if (Object.keys(updates).some((k) => k !== 'page')) {
    params.delete('page')
  }
  return params.toString()
}

// ─── API response helpers ─────────────────────────────────────────────────────

export function apiSuccess<T>(data: T, status = 200) {
  return Response.json(data, { status })
}

export function apiError(message: string, status = 400) {
  return Response.json({ error: message }, { status })
}

// ─── Pagination ───────────────────────────────────────────────────────────────

export function getPaginationParams(searchParams: Record<string, string | undefined>) {
  const page  = Math.max(1, parseInt(searchParams.page  ?? '1',  10))
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.limit ?? '12', 10)))
  const skip  = (page - 1) * limit
  return { page, limit, skip }
}
