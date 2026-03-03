// components/layout/Footer.tsx

import Link from 'next/link'
import Image from 'next/image'

const FOOTER_LINKS = {
  Knowledge: [
    { href: '/articles', label: 'Articles' },
    { href: '/books',    label: 'Books'    },
    { href: '/fatawa',   label: 'Fatawa'   },
  ],
  Resources: [
    { href: '/bookshop', label: 'BookShop' },
    { href: '/services', label: 'Services' },
    { href: '/qa',       label: 'Q & A'   },
  ],
}

/* ── Decorative SVG divider — arabesque vine ── */
function ArabesqueDivider() {
  return (
    <svg
      viewBox="0 0 400 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-xs"
      aria-hidden="true"
    >
      {/* Left stem */}
      <path d="M0 12 Q40 4 80 12 Q120 20 160 12" stroke="#f59e0b" strokeWidth="0.8" strokeOpacity="0.45" fill="none"/>
      {/* Right stem */}
      <path d="M240 12 Q280 4 320 12 Q360 20 400 12" stroke="#f59e0b" strokeWidth="0.8" strokeOpacity="0.45" fill="none"/>
      {/* Left curl */}
      <path d="M60 12 Q55 4 65 6 Q70 8 60 12Z" stroke="#f59e0b" strokeWidth="0.7" strokeOpacity="0.35" fill="#f59e0b" fillOpacity="0.10"/>
      <path d="M120 12 Q115 20 125 18 Q130 16 120 12Z" stroke="#f59e0b" strokeWidth="0.7" strokeOpacity="0.35" fill="#f59e0b" fillOpacity="0.10"/>
      {/* Right curl */}
      <path d="M280 12 Q275 4 285 6 Q290 8 280 12Z" stroke="#f59e0b" strokeWidth="0.7" strokeOpacity="0.35" fill="#f59e0b" fillOpacity="0.10"/>
      <path d="M340 12 Q335 20 345 18 Q350 16 340 12Z" stroke="#f59e0b" strokeWidth="0.7" strokeOpacity="0.35" fill="#f59e0b" fillOpacity="0.10"/>
      {/* Centre medallion */}
      <g transform="translate(200,12)">
        <circle r="6" stroke="#f59e0b" strokeWidth="0.8" strokeOpacity="0.50" fill="#f59e0b" fillOpacity="0.08"/>
        <circle r="3" fill="#f59e0b" fillOpacity="0.30"/>
        {[0,45,90,135,180,225,270,315].map(a => {
          const rad = a * Math.PI / 180
          return (
            <line
              key={a}
              x1={Math.cos(rad)*3.5} y1={Math.sin(rad)*3.5}
              x2={Math.cos(rad)*6}   y2={Math.sin(rad)*6}
              stroke="#f59e0b" strokeWidth="0.7" strokeOpacity="0.40"
            />
          )
        })}
      </g>
    </svg>
  )
}

/* ── Ornate brand name in SVG ── */
function BrandName() {
  return (
    <div className="flex flex-col items-start gap-0.5">
      {/* Arabic subtitle above */}
      <span
        style={{
          fontFamily: 'var(--font-arabic)',
          fontSize:   '0.8rem',
          color:      'rgba(251,191,36,0.65)',
          lineHeight: 1.6,
          letterSpacing: '0.04em',
        }}
      >
        أوشي فاونديشن
      </span>
      {/* English name — styled with gold gradient + subtle shadow */}
      <span
        className="font-bold leading-none"
        style={{
          fontSize:   '1.25rem',
          background: 'linear-gradient(135deg, #ffffff 0%, #fcd34d 55%, #f59e0b 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor:  'transparent',
          backgroundClip:       'text',
          letterSpacing: '-0.01em',
          textShadow: 'none',
          filter: 'drop-shadow(0 1px 6px rgba(245,158,11,0.25))',
        }}
      >
        Oushi Foundation
      </span>
      {/* Thin gold underline ornament */}
      <svg viewBox="0 0 160 6" fill="none" xmlns="http://www.w3.org/2000/svg"
        className="w-36 mt-0.5" aria-hidden="true">
        <path d="M0 3 Q40 0 80 3 Q120 6 160 3" stroke="url(#brand-line)" strokeWidth="1" fill="none"/>
        <circle cx="80" cy="3" r="2" fill="#f59e0b" fillOpacity="0.6"/>
        <defs>
          <linearGradient id="brand-line" x1="0" y1="0" x2="160" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%"   stopColor="#f59e0b" stopOpacity="0"/>
            <stop offset="40%"  stopColor="#f59e0b" stopOpacity="0.7"/>
            <stop offset="50%"  stopColor="#fcd34d" stopOpacity="0.9"/>
            <stop offset="60%"  stopColor="#f59e0b" stopOpacity="0.7"/>
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0"/>
          </linearGradient>
        </defs>
      </svg>
    </div>
  )
}

export function Footer() {
  return (
    <footer
      className="border-t mt-16"
      style={{
        background:  'var(--color-ink)',
        borderColor: 'var(--color-ink-secondary)',
        color:       '#ffffff',
      }}
    >
      <div className="page-container py-10 lg:py-14">

        {/*
          Layout:
            mobile  → brand full-width on top, then 2-col grid for link groups
            md+     → 3-col: brand | Knowledge | Resources
        */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

          {/* ── Brand column ── */}
          <div className="flex flex-col gap-4">
            {/* Logo + name */}
            <div className="flex items-center gap-3">
              <div
                className="shrink-0 rounded-full overflow-hidden ring-2"
                style={{
                  width:     '52px',
                  height:    '52px',
                  ringColor: 'rgba(245,158,11,0.30)',
                  boxShadow: '0 0 0 2px rgba(245,158,11,0.25), 0 4px 16px rgba(0,0,0,0.30)',
                }}
              >
                <Image
                  src="/oushi_logo.jpeg"
                  alt="Oushi Foundation"
                  width={52}
                  height={52}
                  className="object-cover w-full h-full"
                />
              </div>
              <BrandName />
            </div>

            {/* Arabesque divider */}
            <ArabesqueDivider />

            {/* Tagline */}
            <p
              className="text-sm leading-relaxed max-w-xs"
              style={{ color: 'rgba(255,255,255,0.42)' }}
            >
              Sharing authentic Islamic knowledge — books, articles, and fatawa for the Muslim community worldwide.
            </p>
          </div>

          {/* ── Link groups — 2-col on mobile, individual on md+ ── */}
          <div className="col-span-1 md:col-span-2 grid grid-cols-2 gap-6 md:gap-8">
            {Object.entries(FOOTER_LINKS).map(([group, links]) => (
              <div key={group}>
                {/* Group heading with gold left accent */}
                <div className="flex items-center gap-2 mb-4">
                  <span
                    className="w-1 h-4 rounded-full"
                    style={{ background: 'linear-gradient(to bottom, #fbbf24, #f59e0b)' }}
                  />
                  <h4
                    className="font-semibold text-xs uppercase tracking-widest"
                    style={{ color: 'rgba(255,255,255,0.60)' }}
                  >
                    {group}
                  </h4>
                </div>
                <ul className="space-y-2.5">
                  {links.map(({ href, label }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className="group flex items-center gap-2 text-sm transition-colors duration-150 hover:text-white"
                        style={{ color: 'rgba(255,255,255,0.45)' }}
                      >
                        {/* Tiny arrow that slides on hover */}
                        <span
                          className="text-xs transition-transform duration-150 group-hover:translate-x-0.5"
                          style={{ color: 'rgba(245,158,11,0.50)' }}
                        >
                          ›
                        </span>
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

        </div>

        {/* ── Bottom bar ── */}
        <div
          className="mt-10 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs"
          style={{
            borderTop:  '1px solid rgba(255,255,255,0.08)',
            color:      'rgba(255,255,255,0.28)',
          }}
        >
          <p>© {new Date().getFullYear()} Oushi Foundation. All rights reserved.</p>
          <Link
            href="/admin/dashboard"
            className="transition-colors duration-150 hover:text-white/70"
            style={{ color: 'rgba(255,255,255,0.22)' }}
          >
            Admin
          </Link>
        </div>

      </div>
    </footer>
  )
}