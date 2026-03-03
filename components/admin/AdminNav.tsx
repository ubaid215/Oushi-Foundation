// components/admin/AdminNav.tsx
'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import type { AdminUser } from '@/types'

const NAV_ITEMS = [
  { href: '/admin/dashboard',  label: 'Dashboard',  icon: HomeIcon    },
  { href: '/admin/articles',   label: 'Articles',   icon: FileIcon    },
  { href: '/admin/fatawa',     label: 'Fatawa',     icon: ScaleIcon   },
  { href: '/admin/books',      label: 'Books',      icon: BookIcon    },
  { href: '/admin/bookshop',   label: 'BookShop',   icon: ShopIcon    },
  { href: '/admin/categories', label: 'Categories', icon: FolderIcon  },
  { href: '/admin/qa',         label: 'Q & A',      icon: ChatIcon    },
] as const

interface AdminNavProps { user: AdminUser }

export function AdminNav({ user }: AdminNavProps) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  // Close on route change
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setOpen(false) }, [pathname])

  // Lock body scroll when drawer open
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else      document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  return (
    <>
      {/* ════════════════════════════════════════════════════════
          MOBILE top bar  (hidden on lg+)
      ════════════════════════════════════════════════════════ */}
      <div
        className="lg:hidden fixed top-0 inset-x-0 z-40 flex items-center justify-between px-4"
        style={{
          height:       '56px',
          background:   'var(--color-ink)',
          borderBottom: '1px solid var(--color-ink-secondary)',
          boxShadow:    '0 2px 16px rgba(0,0,0,0.30)',
        }}
      >
        <Link href="/admin/dashboard" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full overflow-hidden"
            style={{ boxShadow: '0 0 0 2px rgba(245,158,11,0.30)' }}>
            <Image src="/oushi_logo.jpeg" alt="Oushi Foundation" width={32} height={32}
              className="object-cover w-full h-full" priority />
          </div>
          <span className="text-sm font-semibold text-white">Admin Panel</span>
        </Link>

        <button
          onClick={() => setOpen(v => !v)}
          className="w-9 h-9 flex items-center justify-center rounded-lg transition-colors hover:bg-white/10"
          style={{ color: 'rgba(255,255,255,0.75)' }}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          <HamburgerIcon open={open} />
        </button>
      </div>

      {/* ════════════════════════════════════════════════════════
          MOBILE backdrop
      ════════════════════════════════════════════════════════ */}
      <div
        className="lg:hidden fixed inset-0 z-40"
        style={{
          background:     'rgba(0,0,0,0.55)',
          backdropFilter: 'blur(3px)',
          opacity:        open ? 1 : 0,
          pointerEvents:  open ? 'auto' : 'none',
          transition:     'opacity 280ms ease',
        }}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />

      {/* ════════════════════════════════════════════════════════
          DESKTOP sidebar — always in flow, hidden on mobile
          MOBILE  drawer  — fixed, slides in over content
      ════════════════════════════════════════════════════════ */}

      {/* Desktop */}
      <aside
        className="hidden lg:flex flex-col border-r h-screen sticky top-0 shrink-0"
        style={{
          width:       'var(--sidebar-width)',
          background:  'var(--color-ink)',
          borderColor: 'var(--color-ink-secondary)',
        }}
      >
        <SidebarInner user={user} pathname={pathname} />
      </aside>

      {/* Mobile drawer */}
      <div
        className="lg:hidden fixed top-0 left-0 bottom-0 z-50 flex flex-col"
        style={{
          width:      'var(--sidebar-width)',
          background: 'var(--color-ink)',
          boxShadow:  '4px 0 32px rgba(0,0,0,0.45)',
          transform:  open ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 300ms cubic-bezier(0.4,0,0.2,1)',
        }}
        aria-hidden={!open}
      >
        <SidebarInner user={user} pathname={pathname} />
      </div>
    </>
  )
}

/* ── Shared sidebar content ── */
function SidebarInner({ user, pathname }: { user: AdminUser; pathname: string }) {
  return (
    <>
      {/* Logo */}
      <div
        className="p-4 border-b flex items-center gap-3 shrink-0"
        style={{ borderColor: 'var(--color-ink-secondary)' }}
      >
        <div className="w-10 h-10 rounded-full overflow-hidden shrink-0"
          style={{ boxShadow: '0 0 0 2px rgba(245,158,11,0.28)' }}>
          <Image src="/oushi_logo.jpeg" alt="Oushi Foundation" width={40} height={40}
            className="object-cover w-full h-full" />
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-sm text-white truncate leading-tight">Oushi Foundation</p>
          <p className="text-xs truncate" style={{ color: 'rgba(255,255,255,0.35)' }}>Admin Panel</p>
        </div>
      </div>

      {/* Nav items */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150',
                active
                  ? 'text-white font-medium'
                  : 'text-white/55 hover:text-white hover:bg-white/6'
              )}
              style={active ? {
                background: 'var(--color-emerald-700)',
                boxShadow:  'inset 0 0 0 1px rgba(52,211,153,0.18)',
              } : {}}
            >
              {/* Active left bar */}
              {active && (
                <span
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r"
                  style={{ background: 'var(--color-emerald-400)' }}
                />
              )}
              <Icon />
              {label}
              {active && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ background: 'var(--color-emerald-400)' }} />
              )}
            </Link>
          )
        })}
      </nav>

      {/* User + sign out */}
      <div className="p-3 border-t space-y-0.5 shrink-0"
        style={{ borderColor: 'var(--color-ink-secondary)' }}>
        <Link
          href="/admin/profile"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors hover:bg-white/6"
          style={{ color: 'rgba(255,255,255,0.45)' }}
        >
          <UserIcon />
          <span className="truncate text-xs">{user.name ?? user.email}</span>
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: '/admin/login' })}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm w-full text-left transition-colors hover:bg-red-500/10 hover:text-red-400"
          style={{ color: 'rgba(255,255,255,0.38)' }}
        >
          <SignOutIcon />
          Sign out
        </button>
      </div>
    </>
  )
}

/* ── Animated hamburger ── */
function HamburgerIcon({ open }: { open: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="3" y1="6" x2="21" y2="6" style={{ transformOrigin:'12px 6px', transition:'transform 260ms cubic-bezier(0.4,0,0.2,1)', transform: open ? 'translateY(6px) rotate(45deg)' : 'none' }} />
      <line x1="3" y1="12" x2="21" y2="12" style={{ transition:'opacity 200ms ease', opacity: open ? 0 : 1 }} />
      <line x1="3" y1="18" x2="21" y2="18" style={{ transformOrigin:'12px 18px', transition:'transform 260ms cubic-bezier(0.4,0,0.2,1)', transform: open ? 'translateY(-6px) rotate(-45deg)' : 'none' }} />
    </svg>
  )
}

/* ── Icons ── */
function HomeIcon()    { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg> }
function FileIcon()    { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg> }
function ScaleIcon()   { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 3v18M3 9l9-6 9 6"/><path d="M3 15h6l-3 5-3-5zM15 15h6l-3 5-3-5z"/></svg> }
function BookIcon()    { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg> }
function ShopIcon()    { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg> }
function FolderIcon()  { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg> }
function ChatIcon()    { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> }
function UserIcon()    { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg> }
function SignOutIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg> }