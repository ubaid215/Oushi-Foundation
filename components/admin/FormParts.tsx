// components/admin/FormParts.tsx
// Shared building blocks reused by FatwaForm, BookForm, BookShopForm, etc.
'use client'

import { slugify } from '@/lib/utils'

export interface Category {
  id:       string
  name:     string
  slug:     string
  parentId: string | null
}

/* ── PublishSidebar ─────────────────────────────────────────────────────────── */

interface PublishSidebarProps {
  published:   boolean
  onToggle:    (v: boolean) => void
  isPending:   boolean
  mode:        'create' | 'edit'
  noun:        string          // 'Article' | 'Fatwa' | 'Book' | 'Q&A'
  onCancel:    () => void
  extraFields?: React.ReactNode
}

export function PublishSidebar({
  published, onToggle, isPending, mode, noun, onCancel, extraFields
}: PublishSidebarProps) {
  return (
    <div className="card card-body space-y-3">
      <h3 className="font-semibold text-sm" style={{ color: 'var(--color-ink)' }}>Publish</h3>

      <label className="flex items-center gap-3 cursor-pointer select-none">
        <div className="relative flex-shrink-0">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => onToggle(e.target.checked)}
            className="sr-only"
          />
          <div
            className="w-10 h-6 rounded-full transition-colors duration-150"
            style={{ background: published ? 'var(--color-emerald-600)' : 'var(--color-mist-gray)' }}
          />
          <div
            className="absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-150"
            style={{ transform: published ? 'translateX(1.25rem)' : 'translateX(0.25rem)' }}
          />
        </div>
        <span className="text-sm" style={{ color: 'var(--color-ink)' }}>
          {published ? 'Published' : 'Draft'}
        </span>
      </label>

      {extraFields}

      <div className="flex flex-col gap-2 pt-1">
        <button type="submit" className="btn btn-primary w-full" disabled={isPending}>
          {isPending
            ? (mode === 'create' ? 'Creating…' : 'Saving…')
            : (mode === 'create' ? `Create ${noun}` : 'Save Changes')}
        </button>
        <button type="button" className="btn btn-secondary w-full" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  )
}

/* ── CategorySelector ──────────────────────────────────────────────────────── */

interface CategorySelectorProps {
  categories:  Category[]
  selected:    string[]
  onToggle:    (id: string) => void
  error?:      string
}

export function CategorySelector({ categories, selected, onToggle, error }: CategorySelectorProps) {
  const roots    = categories.filter((c) => !c.parentId)
  const childMap = new Map<string, Category[]>()
  for (const c of categories) {
    if (c.parentId) {
      if (!childMap.has(c.parentId)) childMap.set(c.parentId, [])
      childMap.get(c.parentId)!.push(c)
    }
  }

  return (
    <div className="card card-body">
      <h3 className="font-semibold text-sm mb-3" style={{ color: 'var(--color-ink)' }}>Categories *</h3>
      {error && <p className="field-error mb-2">{error}</p>}
      <div className="space-y-0.5 max-h-72 overflow-y-auto pr-1">
        {roots.map((root) => (
          <div key={root.id}>
            <CheckRow
              id={root.id}
              label={root.name}
              checked={selected.includes(root.id)}
              onToggle={onToggle}
              bold
            />
            {childMap.get(root.id)?.map((child) => (
              <CheckRow
                key={child.id}
                id={child.id}
                label={child.name}
                checked={selected.includes(child.id)}
                onToggle={onToggle}
                indent
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

function CheckRow({ id, label, checked, onToggle, bold, indent }: {
  id: string; label: string; checked: boolean
  onToggle: (id: string) => void
  bold?: boolean; indent?: boolean
}) {
  return (
    <label
      className="flex items-center gap-2.5 cursor-pointer py-1.5 hover:bg-cool-white rounded-md transition-colors"
      style={{ paddingLeft: indent ? '1.5rem' : '0.25rem', paddingRight: '0.25rem' }}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={() => onToggle(id)}
        className="w-4 h-4 rounded accent-emerald-600"
      />
      <span
        className="text-sm"
        style={{
          color:      'var(--color-ink)',
          fontWeight: bold ? 500 : 400,
          ...(!bold && { color: 'var(--color-ink-muted)' }),
        }}
      >
        {label}
      </span>
    </label>
  )
}

/* ── SeoPanel ──────────────────────────────────────────────────────────────── */

interface SeoPanelProps {
  seoTitle:    string
  seoDesc:     string
  seoKeywords: string
  titleFallback?: string
  descFallback?:  string
  slug?:          string
  basePath?:      string
  onChange: (field: 'seoTitle' | 'seoDesc' | 'seoKeywords', value: string) => void
}

export function SeoPanel({
  seoTitle, seoDesc, seoKeywords,
  titleFallback, descFallback, slug, basePath = '',
  onChange,
}: SeoPanelProps) {
  return (
    <div className="space-y-4">
      <div
        className="p-3.5 rounded-lg text-sm"
        style={{ background: 'var(--color-emerald-50)', color: 'var(--color-emerald-700)', border: '1px solid var(--color-emerald-100)' }}
      >
        Leave blank to auto-generate from title and description.
      </div>

      {/* SEO Title */}
      <div>
        <label className="label">SEO Title <Hint>(max 70 chars)</Hint></label>
        <input
          className="input"
          value={seoTitle}
          onChange={(e) => onChange('seoTitle', e.target.value)}
          placeholder={titleFallback || 'SEO title…'}
          maxLength={70}
        />
        <CharCount current={seoTitle.length} max={70} warn={60} />
      </div>

      {/* Meta Description */}
      <div>
        <label className="label">Meta Description <Hint>(max 160 chars)</Hint></label>
        <textarea
          className="input textarea"
          value={seoDesc}
          onChange={(e) => onChange('seoDesc', e.target.value)}
          placeholder={descFallback || 'Meta description…'}
          rows={3}
          maxLength={160}
        />
        <CharCount current={seoDesc.length} max={160} warn={140} />
      </div>

      {/* Keywords */}
      <div>
        <label className="label">Keywords <Hint>(comma separated)</Hint></label>
        <input
          className="input"
          value={seoKeywords}
          onChange={(e) => onChange('seoKeywords', e.target.value)}
          placeholder="Islam, fiqh, Quran…"
        />
      </div>

      {/* SERP preview */}
      {(titleFallback || seoTitle) && (
        <div
          className="p-4 rounded-lg border"
          style={{ borderColor: 'var(--color-mist-gray)', background: 'white' }}
        >
          <p className="text-xs font-medium mb-2" style={{ color: 'var(--color-ink-muted)' }}>SERP Preview</p>
          <p className="text-base font-medium" style={{ color: '#1a0dab' }}>
            {seoTitle || titleFallback} | Oushi Foundation
          </p>
          <p className="text-xs mt-0.5" style={{ color: '#006621' }}>
            oushifoundation.com{basePath}/{slug || 'slug'}
          </p>
          <p className="text-sm mt-1" style={{ color: '#545454' }}>
            {seoDesc || descFallback || 'No description.'}
          </p>
        </div>
      )}
    </div>
  )
}

/* ── SlugField ─────────────────────────────────────────────────────────────── */

interface SlugFieldProps {
  value:     string
  prefix:    string  // e.g. '/articles/'
  onChange:  (slug: string) => void
  error?:    string
}

export function SlugField({ value, prefix, onChange, error }: SlugFieldProps) {
  return (
    <div>
      <label className="label">Slug *</label>
      <div className="flex items-center">
        <span
          className="inline-flex items-center px-3 py-2.5 text-sm rounded-l-lg border border-r-0 shrink-0"
          style={{ background: 'var(--color-mist-light)', borderColor: 'var(--color-mist-gray)', color: 'var(--color-ink-muted)' }}
        >
          {prefix}
        </span>
        <input
          className={`input rounded-l-none ${error ? 'input-error' : ''}`}
          value={value}
          onChange={(e) => onChange(e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''))}
          placeholder="url-slug"
        />
      </div>
      {error && <p className="field-error">{error}</p>}
    </div>
  )
}

/* ── FormError ─────────────────────────────────────────────────────────────── */

export function FormError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <div
      className="px-4 py-3 rounded-lg text-sm"
      style={{ background: '#fee2e2', color: '#b91c1c' }}
      role="alert"
    >
      {message}
    </div>
  )
}

/* ── TabBar ────────────────────────────────────────────────────────────────── */

export function TabBar<T extends string>({
  tabs, active, onChange,
}: { tabs: { value: T; label: string }[]; active: T; onChange: (t: T) => void }) {
  return (
    <div
      className="flex gap-1 p-1 rounded-lg w-fit"
      style={{ background: 'var(--color-mist-light)' }}
    >
      {tabs.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          onClick={() => onChange(value)}
          className="px-4 py-1.5 rounded-md text-sm font-medium transition-colors"
          style={{
            background: active === value ? 'white' : 'transparent',
            color:      active === value ? 'var(--color-ink)' : 'var(--color-ink-muted)',
            boxShadow:  active === value ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
          }}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

/* ── Helpers ── */

function Hint({ children }: { children: React.ReactNode }) {
  return <span style={{ color: 'var(--color-ink-muted)', fontWeight: 400, fontSize: '0.75rem' }}> {children}</span>
}

function CharCount({ current, max, warn }: { current: number; max: number; warn: number }) {
  return (
    <p
      className="text-xs mt-1 text-right"
      style={{ color: current > warn ? '#f59e0b' : 'var(--color-ink-muted)' }}
    >
      {current}/{max}
    </p>
  )
}
