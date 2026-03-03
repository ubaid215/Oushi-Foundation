// components/layout/Sidebar.tsx
// Desktop: pure server component, always visible in layout flow.
// Mobile:  'use client' toggle for slide-in sheet.

'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { CategoryTree } from '@/types'

interface SidebarProps {
  categories:          CategoryTree[]
  activeCategorySlug?: string
  baseHref:            string
}

export function Sidebar({ categories, activeCategorySlug, baseHref }: SidebarProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* ════════════════════════════════════════════════════════
          DESKTOP — always visible, sits in the layout grid flow.
          Uses the .sidebar class from globals.css.
          Completely absent on mobile via `hidden lg:flex`.
      ════════════════════════════════════════════════════════ */}
      <aside className="sidebar hidden lg:flex flex-col">
        <div className="flex-1 overflow-y-auto">
          <SidebarContent
            categories={categories}
            activeCategorySlug={activeCategorySlug}
            baseHref={baseHref}
          />
        </div>
      </aside>

      {/* ════════════════════════════════════════════════════════
          MOBILE — filter button + overlay sheet.
          Hidden on desktop via `lg:hidden`.
      ════════════════════════════════════════════════════════ */}
      <div className="lg:hidden">

        {/* Filter toggle button */}
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 mb-4 px-3 py-2 rounded-lg border text-sm font-medium transition-all duration-150 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
          style={{
            borderColor: 'var(--color-mist-gray)',
            background:  'white',
            color:       'var(--color-ink)',
            boxShadow:   'var(--shadow-card)',
          }}
          aria-label="Open category filters"
          aria-expanded={open}
        >
          <FilterIcon />
          <span>Categories</span>
          {activeCategorySlug && (
            <span
              className="ml-1 px-2 py-0.5 rounded-full text-xs font-medium"
              style={{ background: 'var(--color-emerald-50)', color: 'var(--color-emerald-700)' }}
            >
              active
            </span>
          )}
          <ChevronIcon />
        </button>

        {/* Backdrop */}
        <div
          className="fixed inset-0 z-40"
          style={{
            background:     'rgba(0,0,0,0.45)',
            backdropFilter: 'blur(2px)',
            opacity:        open ? 1 : 0,
            pointerEvents:  open ? 'auto' : 'none',
            transition:     'opacity 260ms ease',
          }}
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />

        {/* Slide-in sheet */}
        <div
          className="fixed top-0 left-0 bottom-0 z-50 flex flex-col bg-white"
          style={{
            width:      'min(var(--sidebar-width), 82vw)',
            boxShadow:  'var(--shadow-modal)',
            transform:  open ? 'translateX(0)' : 'translateX(-100%)',
            transition: 'transform 300ms cubic-bezier(0.4,0,0.2,1)',
          }}
          aria-hidden={!open}
        >
          {/* Sheet header */}
          <div
            className="flex items-center justify-between px-4 py-3 border-b shrink-0"
            style={{ borderColor: 'var(--color-mist-gray)' }}
          >
            <span className="font-semibold text-sm" style={{ color: 'var(--color-ink)' }}>
              Categories
            </span>
            <button
              onClick={() => setOpen(false)}
              className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors hover:bg-gray-100"
              style={{ color: 'var(--color-ink-muted)' }}
              aria-label="Close"
            >
              <XIcon />
            </button>
          </div>

          {/* Scrollable nav */}
          <div className="flex-1 overflow-y-auto">
            <SidebarContent
              categories={categories}
              activeCategorySlug={activeCategorySlug}
              baseHref={baseHref}
              onSelect={() => setOpen(false)}
            />
          </div>
        </div>
      </div>
    </>
  )
}

/* ── Shared nav content ──────────────────────────────────────────────────── */
function SidebarContent({
  categories,
  activeCategorySlug,
  baseHref,
  onSelect,
}: {
  categories:          CategoryTree[]
  activeCategorySlug?: string
  baseHref:            string
  onSelect?:           () => void
}) {
  return (
    <nav className="p-4 h-full" aria-label="Category filters rounded-md">
      <div className="mb-4">
        <Link
          href={baseHref}
          onClick={onSelect}
          className={`sidebar-item w-full ${!activeCategorySlug ? 'active' : ''}`}
        >
          <GridIcon />
          <span>All</span>
        </Link>
      </div>

      <hr className="divider" />
      <p className="sidebar-section-title">Categories</p>

      <ul className="space-y-0.5 mt-1">
        {categories.map((cat) => (
          <CategoryItem
            key={cat.id}
            category={cat}
            active={activeCategorySlug}
            baseHref={baseHref}
            onSelect={onSelect}
          />
        ))}
      </ul>
    </nav>
  )
}

/* ── Recursive category item ── */
function CategoryItem({
  category,
  active,
  baseHref,
  depth = 0,
  onSelect,
}: {
  category:  CategoryTree
  active?:   string
  baseHref:  string
  depth?:    number
  onSelect?: () => void
}) {
  const isActive    = active === category.slug
  const hasChildren = category.children?.length > 0

  return (
    <li>
      <Link
        href={`${baseHref}?category=${category.slug}`}
        onClick={onSelect}
        className={`sidebar-item ${isActive ? 'active' : ''}`}
        style={{ paddingLeft: `${1 + depth * 0.75}rem` }}
      >
        <span
          className="w-1.5 h-1.5 rounded-full flex-shrink-0 transition-colors"
          style={{
            background: isActive ? 'var(--color-emerald-600)' : 'var(--color-mist-gray)',
          }}
        />
        <span className="flex-1 truncate">{category.name}</span>
        {category._count && (
          <span className="text-xs tabular-nums" style={{ color: 'var(--color-ink-muted)' }}>
            {Object.values(category._count).reduce((a, b) => a + (b as number), 0)}
          </span>
        )}
      </Link>

      {hasChildren && (
        <ul className="space-y-0.5 mt-0.5">
          {category.children.map((child) => (
            <CategoryItem
              key={child.id}
              category={child}
              active={active}
              baseHref={baseHref}
              depth={depth + 1}
              onSelect={onSelect}
            />
          ))}
        </ul>
      )}
    </li>
  )
}

/* ── Icons ── */
function GridIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3"  y="3"  width="7" height="7" rx="1"/>
      <rect x="14" y="3"  width="7" height="7" rx="1"/>
      <rect x="3"  y="14" width="7" height="7" rx="1"/>
      <rect x="14" y="14" width="7" height="7" rx="1"/>
    </svg>
  )
}
function FilterIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
    </svg>
  )
}
function ChevronIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="ml-auto opacity-40">
      <polyline points="9 18 15 12 9 6"/>
    </svg>
  )
}
function XIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="18" y1="6"  x2="6"  y2="18"/>
      <line x1="6"  y1="6"  x2="18" y2="18"/>
    </svg>
  )
}