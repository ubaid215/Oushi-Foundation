// components/layout/TwoColumnLayout.tsx
'use client'

import { useState, createContext, useContext } from 'react'

/* ── Context ── */

interface SidebarCtx {
  open: boolean
  toggle: () => void
  close: () => void
}

const SidebarContext = createContext<SidebarCtx>({
  open:   false,
  toggle: () => {},
  close:  () => {},
})

export function useSidebar() {
  return useContext(SidebarContext)
}

/* ── Sidebar Toggle Button (use in page headers) ── */

export function SidebarToggle() {
  const { toggle } = useSidebar()
  return (
    <button
      onClick={toggle}
      className="btn btn-ghost btn-icon lg:hidden"
      aria-label="Toggle filters"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <line x1="4" y1="6"  x2="20" y2="6"  />
        <line x1="4" y1="12" x2="14" y2="12" />
        <line x1="4" y1="18" x2="11" y2="18" />
      </svg>
    </button>
  )
}

/* ── Two Column Layout ── */

interface TwoColumnLayoutProps {
  sidebar:  React.ReactNode
  children: React.ReactNode
}

export function TwoColumnLayout({ sidebar, children }: TwoColumnLayoutProps) {
  const [open, setOpen] = useState(false)
  const toggle = () => setOpen((v) => !v)
  const close  = () => setOpen(false)

  return (
    <SidebarContext.Provider value={{ open, toggle, close }}>
      <div className="flex min-h-[calc(100vh-var(--header-height))]">

        {/* ── Mobile overlay ── */}
        {open && (
          <div
            className="fixed inset-0 bg-black/40 z-30 lg:hidden animate-fade-in"
            onClick={close}
            aria-hidden="true"
          />
        )}

        {/* ── Sidebar ── */}
        <aside
          className={[
            'sidebar',
            // Mobile: off-canvas drawer
            'fixed top-[var(--header-height)] left-0 h-[calc(100vh-var(--header-height))] z-40',
            'transition-transform duration-250 ease-out',
            open ? 'translate-x-0' : '-translate-x-full',
            // Desktop: always visible, sticky
            'lg:sticky lg:translate-x-0 lg:top-[var(--header-height)] lg:z-auto',
            'lg:h-[calc(100vh-var(--header-height))]',
          ].join(' ')}
        >
          {sidebar}
        </aside>

        {/* ── Main content ── */}
        <main className="flex-1 min-w-0 p-4 lg:p-6 xl:p-8">
          {children}
        </main>

      </div>
    </SidebarContext.Provider>
  )
}
