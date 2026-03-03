// components/layout/Header.tsx
'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { NAV_LINKS, SITE_NAME, SITE_TAGLINE } from '@/constants'
import type { NavLink } from '@/constants'

export function Header() {
  const pathname   = usePathname()
  const router     = useRouter()
  const [menuOpen,   setMenuOpen]   = useState(false)
  const [searching,  setSearching]  = useState(false)
  const [query,      setQuery]      = useState('')
  const [hoveredNav, setHoveredNav] = useState<string | null>(null)
  const [hoverStyle, setHoverStyle] = useState({ left: 0, width: 0 })
  const navRef    = useRef<HTMLElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  /* ── focus search input when opened ─────────────────────────── */
  useEffect(() => { if (searching) searchRef.current?.focus() }, [searching])

  /* ── ESC closes search ───────────────────────────────────────── */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setSearching(false); setQuery('') }
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault(); setSearching(true); setMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  /* ── close mobile menu on navigate ──────────────────────────── */
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setMenuOpen(false) }, [pathname])

  /* ── search submit ───────────────────────────────────────────── */
  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!query.trim()) return
    router.push(`/search?q=${encodeURIComponent(query.trim())}`)
    setSearching(false); setQuery('')
  }

  /* ── sliding bg pill position ────────────────────────────────── */
  function handleNavMouseEnter(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
    setHoveredNav(href)
    const el   = e.currentTarget
    const nav  = navRef.current
    if (!nav) return
    const navRect = nav.getBoundingClientRect()
    const elRect  = el.getBoundingClientRect()
    setHoverStyle({ left: elRect.left - navRect.left, width: elRect.width })
  }

  /* ── Split nav into main links vs About/Contact ──────────────── */
  const primaryLinks  = NAV_LINKS.filter(l => !['About', 'Contact'].includes(l.label))
  const secondaryLinks = NAV_LINKS.filter(l =>  ['About', 'Contact'].includes(l.label))

  return (
    <>
      <header
        className="sticky top-0 z-50 border-b"
        style={{
          height:               'var(--header-height)',
          borderColor:          'var(--color-mist-gray)',
          background:           'rgba(255,255,255,0.94)',
          backdropFilter:       'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          boxShadow:            '0 1px 0 rgba(30,43,40,0.06), 0 4px 24px rgba(30,43,40,0.04)',
        }}
      >
        <div
          className="page-container h-full grid items-center gap-4"
          style={{ gridTemplateColumns: 'auto 1fr auto' }}
        >

          {/* ── Logo ── */}
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 group"
            onClick={() => setMenuOpen(false)}
          >
            <div
              className="w-9 h-9 rounded-full overflow-hidden shrink-0 ring-2 ring-transparent
                          transition-all duration-300 group-hover:ring-emerald-300 group-hover:scale-105"
              style={{ boxShadow: '0 2px 8px rgba(5,150,105,0.22)' }}
            >
              <Image
                src="/oushi_logo.jpeg"
                alt="Oushi Foundation logo"
                width={36}
                height={36}
                className="object-cover w-full h-full"
                priority
              />
            </div>
            <div className="hidden sm:flex flex-col justify-center" style={{ gap: 0 }}>
              <span
                className="font-semibold text-sm tracking-tight transition-colors duration-150 group-hover:text-emerald-700"
                style={{ color: 'var(--color-ink)', lineHeight: 1, display: 'block' }}
              >
                {SITE_NAME}
              </span>
              <span
                style={{ color: 'var(--color-ink-muted)', opacity: 0.52, fontSize: '0.58rem', letterSpacing: '0.02em', lineHeight: 1, marginTop: '3px', display: 'block' }}
              >
                {SITE_TAGLINE}
              </span>
            </div>
          </Link>

          {/* ── Desktop nav ── */}
          {!searching && (
            <nav
              ref={navRef}
              className="hidden lg:flex items-center justify-center gap-0.5 relative"
              aria-label="Main navigation"
              onMouseLeave={() => setHoveredNav(null)}
            >
              {/* Sliding highlight pill */}
              <div
                aria-hidden="true"
                className="absolute top-0 bottom-0 rounded-xl pointer-events-none"
                style={{
                  left:       hoverStyle.left,
                  width:      hoverStyle.width,
                  background: 'var(--color-emerald-50)',
                  transition: 'left 220ms cubic-bezier(0.4,0,0.2,1), width 220ms cubic-bezier(0.4,0,0.2,1), opacity 180ms ease',
                  opacity:    hoveredNav ? 1 : 0,
                }}
              />

              {/* Primary links */}
              {primaryLinks.map((link) => (
                <NavItem
                  key={link.href}
                  link={link}
                  isActive={pathname.startsWith(link.href)}
                  isHovered={hoveredNav === link.href}
                  onMouseEnter={(e) => handleNavMouseEnter(e, link.href)}
                />
              ))}

              {/* Subtle divider */}
              <div className="h-4 w-px mx-1.5" style={{ background: 'var(--color-mist-gray)', opacity: 0.6 }} aria-hidden="true"/>

              {/* Secondary links (About + Contact) */}
              {secondaryLinks.map((link) => (
                <NavItem
                  key={link.href}
                  link={link}
                  isActive={pathname.startsWith(link.href)}
                  isHovered={hoveredNav === link.href}
                  onMouseEnter={(e) => handleNavMouseEnter(e, link.href)}
                  variant="secondary"
                />
              ))}
            </nav>
          )}

          {/* Search expanding into nav position */}
          {searching && (
            <form
              onSubmit={handleSearch}
              className="hidden lg:flex items-center gap-2 justify-center"
            >
              <div
                className="flex items-center gap-2 rounded-xl border px-3 transition-all duration-200"
                style={{
                  borderColor: 'var(--color-emerald-400)',
                  background:  'white',
                  boxShadow:   '0 0 0 3px rgba(5,150,105,0.10)',
                  height:      '2.2rem',
                  width:       '320px',
                }}
              >
                <SearchIcon className="shrink-0 opacity-40" />
                <input
                  ref={searchRef}
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search articles, books, fatawa…"
                  className="flex-1 bg-transparent outline-none text-sm"
                  style={{ color: 'var(--color-ink)' }}
                />
                {query && (
                  <button type="button" onClick={() => setQuery('')} className="opacity-40 hover:opacity-70 transition-opacity">
                    <XIcon size={13} />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => { setSearching(false); setQuery('') }}
                className="text-xs px-2.5 py-1.5 rounded-lg transition-colors hover:bg-gray-100"
                style={{ color: 'var(--color-ink-muted)' }}
              >
                Cancel
              </button>
            </form>
          )}

          {/* ── Right controls ── */}
          <div className="flex items-center gap-1.5 justify-end">

            {/* Desktop search pill */}
            {!searching && (
              <button
                onClick={() => setSearching(true)}
                className="hidden lg:flex items-center gap-2 px-3 rounded-xl border text-sm
                           transition-all duration-200 hover:border-emerald-300 hover:bg-emerald-50
                           hover:text-emerald-700 hover:shadow-sm group"
                style={{
                  height:      '2.1rem',
                  borderColor: 'var(--color-mist-gray)',
                  color:       'var(--color-ink-muted)',
                  background:  'var(--color-mist-light)',
                }}
                aria-label="Search (⌘K)"
              >
                <SearchIcon />
                <span className="text-xs">Search</span>
                <kbd
                  className="hidden xl:inline-flex items-center px-1.5 rounded border ml-0.5 transition-colors group-hover:border-emerald-200"
                  style={{ fontSize: '0.62rem', background: 'white', borderColor: 'var(--color-mist-gray)', color: 'var(--color-ink-muted)' }}
                >
                  ⌘K
                </kbd>
              </button>
            )}

            {/* Mobile: search icon */}
            <button
              onClick={() => { setSearching(true); setMenuOpen(false) }}
              className="lg:hidden btn btn-ghost btn-icon"
              aria-label="Search"
            >
              <SearchIcon />
            </button>

            {/* Mobile: hamburger */}
            <button
              className="btn btn-ghost btn-icon lg:hidden"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(v => !v)}
            >
              <HamburgerIcon open={menuOpen} />
            </button>
          </div>

        </div>
      </header>

      {/* ── Mobile search bar ─────────────────────────────────────── */}
      <div
        className="lg:hidden fixed inset-x-0 z-40 overflow-hidden"
        style={{
          top:          'var(--header-height)',
          maxHeight:    searching ? '80px' : '0px',
          transition:   'max-height 280ms cubic-bezier(0.4,0,0.2,1)',
          background:   'rgba(255,255,255,0.98)',
          backdropFilter: 'blur(12px)',
          borderBottom: searching ? '1px solid var(--color-mist-gray)' : 'none',
          boxShadow:    searching ? '0 8px 24px rgba(30,43,40,0.08)' : 'none',
        }}
        aria-hidden={!searching}
      >
        <form onSubmit={handleSearch} className="page-container flex items-center gap-2 py-3">
          <div
            className="flex items-center flex-1 gap-2 rounded-xl border px-3"
            style={{
              borderColor: 'var(--color-emerald-400)',
              background:  'white',
              boxShadow:   '0 0 0 3px rgba(5,150,105,0.10)',
              height:      '2.5rem',
            }}
          >
            <SearchIcon className="shrink-0 opacity-40" />
            <input
              ref={searchRef}
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search articles, books, fatawa…"
              className="flex-1 bg-transparent outline-none text-sm"
              style={{ color: 'var(--color-ink)' }}
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} className="opacity-40 hover:opacity-70">
                <XIcon size={14} />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => { setSearching(false); setQuery('') }}
            className="text-sm px-3 py-2 rounded-lg transition-colors hover:bg-gray-100 shrink-0"
            style={{ color: 'var(--color-ink-muted)' }}
          >
            Cancel
          </button>
        </form>
      </div>

      {/* ── Mobile nav drawer ─────────────────────────────────────── */}
      <div
        className="lg:hidden fixed inset-x-0 z-30 overflow-hidden"
        style={{
          top:          'var(--header-height)',
          maxHeight:    menuOpen ? '520px' : '0px',
          transition:   'max-height 340ms cubic-bezier(0.4,0,0.2,1)',
          background:   'rgba(255,255,255,0.98)',
          backdropFilter: 'blur(12px)',
          borderBottom: menuOpen ? '1px solid var(--color-mist-gray)' : 'none',
          boxShadow:    menuOpen ? '0 12px 32px rgba(30,43,40,0.10)' : 'none',
        }}
        aria-hidden={!menuOpen}
      >
        <nav className="page-container py-3 flex flex-col gap-0.5">

          {/* Primary links */}
          {primaryLinks.map((link, i) => (
            <MobileNavItem
              key={link.href}
              link={link}
              isActive={pathname.startsWith(link.href)}
              index={i}
              menuOpen={menuOpen}
              onClick={() => setMenuOpen(false)}
            />
          ))}

          {/* Divider */}
          <div className="my-1.5 mx-1 h-px" style={{ background: 'var(--color-mist-gray)', opacity: 0.6 }} aria-hidden="true"/>

          {/* Secondary links */}
          {secondaryLinks.map((link, i) => (
            <MobileNavItem
              key={link.href}
              link={link}
              isActive={pathname.startsWith(link.href)}
              index={primaryLinks.length + i + 1}
              menuOpen={menuOpen}
              onClick={() => setMenuOpen(false)}
            />
          ))}

          {/* Footer strip */}
          <div
            className="mt-2 pt-3 flex items-center gap-2.5"
            style={{ borderTop: '1px solid var(--color-mist-gray)' }}
          >
            <div className="w-6 h-6 rounded-full overflow-hidden shrink-0">
              <Image src="/oushi_logo.jpeg" alt="" width={24} height={24} className="object-cover w-full h-full" />
            </div>
            <p className="text-xs" style={{ color: 'var(--color-ink-muted)' }}>
              {SITE_NAME} — {SITE_TAGLINE}
            </p>
          </div>
        </nav>
      </div>
    </>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
   DESKTOP NAV ITEM — with Arabic tooltip + animated underline
═══════════════════════════════════════════════════════════════════════════ */
function NavItem({
  link, isActive, isHovered, onMouseEnter, variant = 'primary',
}: {
  link:         NavLink
  isActive:     boolean
  isHovered:    boolean
  onMouseEnter: (e: React.MouseEvent<HTMLAnchorElement>) => void
  variant?:     'primary' | 'secondary'
}) {
  return (
    <Link
      href={link.href}
      className="relative flex flex-col items-center px-3.5 py-1.5 rounded-xl text-sm font-medium transition-colors duration-150 group"
      style={{
        color:      isActive ? 'var(--color-emerald-700)' : 'var(--color-ink-muted)',
        fontWeight: isActive ? 600 : 500,
        zIndex:     1,
      }}
      onMouseEnter={onMouseEnter}
      aria-current={isActive ? 'page' : undefined}
    >
      {/* Label */}
      <span className="relative">
        {link.label}

        {/* Animated underline bar */}
        <span
          aria-hidden="true"
          className="absolute -bottom-0.5 left-0 right-0 h-0.5 rounded-full"
          style={{
            background:  'var(--color-emerald-500)',
            transformOrigin: 'left center',
            transform:   isActive ? 'scaleX(1)' : isHovered ? 'scaleX(0.7)' : 'scaleX(0)',
            opacity:     isActive ? 1 : isHovered ? 0.5 : 0,
            transition:  'transform 220ms cubic-bezier(0.4,0,0.2,1), opacity 200ms ease',
          }}
        />
      </span>

      {/* Arabic tooltip — floats below on hover */}
      <span
        aria-hidden="true"
        className="absolute pointer-events-none select-none"
        style={{
          top:        '100%',
          left:       '50%',
          transform:  isHovered ? 'translateX(-50%) translateY(2px)' : 'translateX(-50%) translateY(-4px)',
          opacity:    isHovered ? 1 : 0,
          transition: 'opacity 180ms ease, transform 220ms cubic-bezier(0.4,0,0.2,1)',
          fontFamily: 'Amiri, serif',
          fontSize:   '0.72rem',
          color:      isActive ? 'var(--color-emerald-600)' : 'var(--color-gold-500)',
          lineHeight: 1,
          whiteSpace: 'nowrap',
          paddingTop: '2px',
        }}
      >
        {link.labelAr}
      </span>

      {/* Active dot */}
      {isActive && (
        <span
          aria-hidden="true"
          className="absolute rounded-full"
          style={{
            bottom:     -6,
            left:       '50%',
            transform:  'translateX(-50%)',
            width:      4,
            height:     4,
            background: 'var(--color-emerald-500)',
          }}
        />
      )}
    </Link>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
   MOBILE NAV ITEM — staggered slide in, Arabic label inline
═══════════════════════════════════════════════════════════════════════════ */
function MobileNavItem({
  link, isActive, index, menuOpen, onClick,
}: {
  link:     NavLink
  isActive: boolean
  index:    number
  menuOpen: boolean
  onClick:  () => void
}) {
  return (
    <Link
      href={link.href}
      className={cn(
        'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium',
        isActive ? 'text-emerald-700 bg-emerald-50' : 'hover:bg-gray-50/80',
      )}
      style={{
        color:                    isActive ? undefined : 'var(--color-ink-muted)',
        transitionProperty:       'transform, opacity, background-color, color',
        transitionDuration:       '260ms, 240ms, 150ms, 150ms',
        transitionTimingFunction: 'cubic-bezier(0.4,0,0.2,1)',
        transitionDelay:          `${index * 38}ms, ${index * 38}ms, 0ms, 0ms`,
        transform:                menuOpen ? 'translateX(0)'    : 'translateX(-12px)',
        opacity:                  menuOpen ? 1 : 0,
      }}
      onClick={onClick}
    >
      {/* Active indicator */}
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0 transition-all duration-200"
        style={{
          background: isActive ? 'var(--color-emerald-500)' : 'var(--color-mist-gray)',
          boxShadow:  isActive ? '0 0 0 3px rgba(16,185,129,0.15)' : 'none',
        }}
        aria-hidden="true"
      />

      {/* English label */}
      <span className="flex-1">{link.label}</span>

      {/* Arabic label — right */}
      <span
        aria-hidden="true"
        style={{
          fontFamily: 'Amiri, serif',
          fontSize:   '0.85rem',
          lineHeight: 2,
          color:      isActive ? 'var(--color-gold-500)' : 'var(--color-ink-muted)',
          opacity:    isActive ? 0.80 : 0.40,
        }}
      >
        {link.labelAr}
      </span>

      {/* Active chevron */}
      {isActive && (
        <span className="text-xs" style={{ color: 'var(--color-emerald-400)' }} aria-hidden="true">●</span>
      )}
    </Link>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
   ICON COMPONENTS
═══════════════════════════════════════════════════════════════════════════ */
function HamburgerIcon({ open }: { open: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="3" y1="6"  x2="21" y2="6"
        style={{ transformOrigin: '12px 6px',  transition: 'transform 260ms cubic-bezier(0.4,0,0.2,1)', transform: open ? 'translateY(6px) rotate(45deg)'  : 'none' }}/>
      <line x1="3" y1="12" x2="21" y2="12"
        style={{ transition: 'opacity 200ms ease', opacity: open ? 0 : 1 }}/>
      <line x1="3" y1="18" x2="21" y2="18"
        style={{ transformOrigin: '12px 18px', transition: 'transform 260ms cubic-bezier(0.4,0,0.2,1)', transform: open ? 'translateY(-6px) rotate(-45deg)' : 'none' }}/>
    </svg>
  )
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={className}>
      <circle cx="11" cy="11" r="8"/>
      <path d="m21 21-4.35-4.35"/>
    </svg>
  )
}

function XIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="18" y1="6"  x2="6"  y2="18"/>
      <line x1="6"  y1="6"  x2="18" y2="18"/>
    </svg>
  )
}