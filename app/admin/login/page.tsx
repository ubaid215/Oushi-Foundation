// app/admin/login/page.tsx
'use client'

import { useState, useTransition } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Image from 'next/image'

export default function AdminLoginPage() {
  const router       = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl  = searchParams.get('callbackUrl') ?? '/admin/dashboard'

  const [error,     setError]     = useState('')
  const [showPw,    setShowPw]    = useState(false)
  const [isPending, start]        = useTransition()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    const data = new FormData(e.currentTarget)
    start(async () => {
      const res = await signIn('credentials', {
        email:    data.get('email')    as string,
        password: data.get('password') as string,
        redirect: false,
      })
      if (res?.error) {
        setError('Invalid email or password.')
      } else {
        router.push(callbackUrl)
        router.refresh()
      }
    })
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: 'var(--color-ink)' }}
    >

      {/* ── Full-page Arabic calligraphy art (SVG) ─────────────────── */}
      <CalligraphyBackground />

      {/* ── Card ──────────────────────────────────────────────────── */}
      <div
        className="relative z-10 w-full max-w-sm"
        style={{ filter: 'drop-shadow(0 24px 48px rgba(0,0,0,0.40))' }}
      >

        {/* Logo + brand */}
        <div className="text-center mb-7">
          {/* Logo ring */}
          <div
            className="mx-auto mb-4 rounded-full overflow-hidden"
            style={{
              width:     72,
              height:    72,
              boxShadow: '0 0 0 3px rgba(245,158,11,0.35), 0 0 0 6px rgba(245,158,11,0.10), 0 8px 24px rgba(0,0,0,0.40)',
            }}
          >
            <Image
              src="/oushi_logo.jpeg"
              alt="Oushi Foundation"
              width={72}
              height={72}
              className="object-cover w-full h-full"
              priority
            />
          </div>

          {/* Arabic name */}
          <p
            style={{
              fontFamily: 'var(--font-arabic)',
              fontSize:   '1.05rem',
              color:      'rgba(251,191,36,0.75)',
              lineHeight: 1.8,
              marginBottom: '2px',
            }}
          >
            أوشي فاونديشن
          </p>

          {/* English name — gold gradient */}
          <h1
            className="font-bold leading-tight"
            style={{
              fontSize:   '1.3rem',
              background: 'linear-gradient(135deg, #ffffff 0%, #fcd34d 55%, #f59e0b 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              filter: 'drop-shadow(0 1px 6px rgba(245,158,11,0.20))',
            }}
          >
            Oushi Foundation
          </h1>

          {/* Ornament underline */}
          <svg viewBox="0 0 140 6" fill="none" className="mx-auto mt-1.5 w-28" aria-hidden="true">
            <path d="M0 3 Q35 0 70 3 Q105 6 140 3" stroke="url(#login-line)" strokeWidth="1" fill="none"/>
            <circle cx="70" cy="3" r="2" fill="#f59e0b" fillOpacity="0.65"/>
            <defs>
              <linearGradient id="login-line" x1="0" y1="0" x2="140" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%"   stopColor="#f59e0b" stopOpacity="0"/>
                <stop offset="45%"  stopColor="#fcd34d" stopOpacity="0.8"/>
                <stop offset="55%"  stopColor="#fcd34d" stopOpacity="0.8"/>
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0"/>
              </linearGradient>
            </defs>
          </svg>

          <p className="text-xs mt-2" style={{ color: 'rgba(255,255,255,0.38)' }}>
            Admin Dashboard
          </p>
        </div>

        {/* Form card */}
        <div
          className="rounded-2xl overflow-hidden"
          style={{
            background:  'rgba(255,255,255,0.05)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.10)',
          }}
        >
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <h2
              className="font-semibold text-sm uppercase tracking-widest"
              style={{ color: 'rgba(255,255,255,0.45)' }}
            >
              Sign in to continue
            </h2>

            {error && (
              <div
                className="text-sm px-3 py-2.5 rounded-xl flex items-center gap-2"
                style={{ background: 'rgba(239,68,68,0.15)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.25)' }}
                role="alert"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                {error}
              </div>
            )}

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-medium mb-1.5"
                style={{ color: 'rgba(255,255,255,0.55)' }}
              >
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="admin@oushi.org"
                className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-all"
                style={{
                  background:  'rgba(255,255,255,0.07)',
                  border:      '1px solid rgba(255,255,255,0.10)',
                  color:       'white',
                }}
                onFocus={e => {
                  e.currentTarget.style.border = '1px solid rgba(52,211,153,0.55)'
                  e.currentTarget.style.boxShadow = '0 0 0 3px rgba(52,211,153,0.10)'
                }}
                onBlur={e => {
                  e.currentTarget.style.border = '1px solid rgba(255,255,255,0.10)'
                  e.currentTarget.style.boxShadow = 'none'
                }}
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-xs font-medium mb-1.5"
                style={{ color: 'rgba(255,255,255,0.55)' }}
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  placeholder="••••••••"
                  className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-all"
                  style={{
                    background:   'rgba(255,255,255,0.07)',
                    border:       '1px solid rgba(255,255,255,0.10)',
                    color:        'white',
                    paddingRight: '2.75rem',
                  }}
                  onFocus={e => {
                    e.currentTarget.style.border = '1px solid rgba(52,211,153,0.55)'
                    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(52,211,153,0.10)'
                  }}
                  onBlur={e => {
                    e.currentTarget.style.border = '1px solid rgba(255,255,255,0.10)'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 transition-colors"
                  style={{ color: 'rgba(255,255,255,0.35)' }}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                >
                  {showPw ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isPending}
              className="w-full py-2.5 rounded-xl text-sm font-semibold transition-all duration-200"
              style={{
                background:  isPending
                  ? 'rgba(5,150,105,0.5)'
                  : 'linear-gradient(135deg, var(--color-emerald-500), var(--color-emerald-700))',
                color:       'white',
                boxShadow:   isPending ? 'none' : '0 4px 16px rgba(5,150,105,0.35)',
                cursor:      isPending ? 'not-allowed' : 'pointer',
              }}
            >
              {isPending ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                  </svg>
                  Signing in…
                </span>
              ) : 'Sign in'}
            </button>
          </form>
        </div>

        {/* Footer note */}
        <p className="text-center text-xs mt-5" style={{ color: 'rgba(255,255,255,0.20)' }}>
          Oushi Foundation Admin · Secure Access
        </p>
      </div>
    </div>
  )
}

/* ── Arabic Calligraphy Background ─────────────────────────────────────────
   Layered SVG art: large bismillah-style arch, geometric tile repeat,
   radial watercolor washes, scattered small star ornaments.
───────────────────────────────────────────────────────────────────────────── */
function CalligraphyBackground() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">

      {/* Radial watercolor washes */}
      <div style={{
        position: 'absolute', inset: 0,
        background: `
          radial-gradient(ellipse 70% 60% at 15% 30%,  rgba(5,150,105,0.18)  0%, transparent 65%),
          radial-gradient(ellipse 55% 70% at 88% 70%,  rgba(4,120,87,0.14)   0%, transparent 65%),
          radial-gradient(ellipse 45% 45% at 55% 10%,  rgba(245,158,11,0.09) 0%, transparent 55%),
          radial-gradient(ellipse 80% 40% at 50% 100%, rgba(6,95,70,0.20)    0%, transparent 55%)
        `,
      }}/>

      {/* Geometric tile pattern */}
      <div style={{
        position: 'absolute', inset: 0, opacity: 0.07,
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Cg transform='translate(40,40)' stroke='%23fbbf24' stroke-width='0.7' fill='none'%3E%3Cpolygon points='0,-22 15.6,-15.6 22,0 15.6,15.6 0,22 -15.6,15.6 -22,0 -15.6,-15.6'/%3E%3Crect x='-11' y='-11' width='22' height='22'/%3E%3Crect x='-11' y='-11' width='22' height='22' transform='rotate(45)'/%3E%3C/g%3E%3C/svg%3E")`,
      }}/>

      {/* Large decorative arch — top centre */}
      <svg
        viewBox="0 0 800 500"
        className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl opacity-[0.08]"
        fill="none" xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer pointed arch */}
        <path
          d="M150 490 L150 220 Q150 40 400 20 Q650 40 650 220 L650 490"
          stroke="#f59e0b" strokeWidth="2" fill="rgba(245,158,11,0.04)"
        />
        {/* Inner arch */}
        <path
          d="M200 490 L200 240 Q200 80 400 65 Q600 80 600 240 L600 490"
          stroke="#34d399" strokeWidth="1.2" fill="none"
        />
        {/* Arch trefoil top */}
        <circle cx="400" cy="38"  r="22" stroke="#f59e0b" strokeWidth="1.5" fill="rgba(245,158,11,0.06)"/>
        <circle cx="344" cy="55"  r="14" stroke="#f59e0b" strokeWidth="1"   fill="none"/>
        <circle cx="456" cy="55"  r="14" stroke="#f59e0b" strokeWidth="1"   fill="none"/>
        {/* Muqarnas — decorative stepped corbels */}
        {[-180,-120,-60,0,60,120,180].map((x, i) => (
          <g key={i} transform={`translate(${400+x}, ${i%2===0 ? 200 : 215})`}>
            <rect x="-14" y="-10" width="28" height="20" rx="2"
              stroke="#fbbf24" strokeWidth="0.8" fill="rgba(251,191,36,0.04)"
            />
            <rect x="-8" y="-16" width="16" height="12" rx="1"
              stroke="#fbbf24" strokeWidth="0.6" fill="none"
            />
          </g>
        ))}
        {/* Horizontal band with arabesque */}
        <line x1="150" y1="300" x2="650" y2="300" stroke="#f59e0b" strokeWidth="0.8" strokeOpacity="0.6"/>
        <path
          d="M180 300 Q220 280 260 300 Q300 320 340 300 Q380 280 420 300 Q460 320 500 300 Q540 280 580 300 Q610 320 640 300"
          stroke="#34d399" strokeWidth="0.8" fill="none" strokeOpacity="0.7"
        />
        {/* Calligraphy placeholder lines — stylised */}
        <line x1="270" y1="150" x2="530" y2="150" stroke="#f59e0b" strokeWidth="0.8" strokeOpacity="0.50"/>
        <line x1="290" y1="165" x2="510" y2="165" stroke="#f59e0b" strokeWidth="0.5" strokeOpacity="0.35"/>
        <path d="M280 155 Q400 145 520 155" stroke="#34d399" strokeWidth="0.6" fill="none" strokeOpacity="0.40"/>
      </svg>

      {/* Large mandala — bottom left */}
      <svg
        viewBox="0 0 300 300"
        className="absolute bottom-0 left-0 -translate-x-1/4 translate-y-1/4 opacity-[0.06]"
        style={{ width: 320 }}
        fill="none" xmlns="http://www.w3.org/2000/svg"
      >
        <g transform="translate(150,150)">
          {[0,30,60,90,120,150,180,210,240,270,300,330].map((a,i) => {
            const r = a * Math.PI / 180
            return <line key={i} x1={Math.cos(r)*30} y1={Math.sin(r)*30} x2={Math.cos(r)*130} y2={Math.sin(r)*130} stroke="#fbbf24" strokeWidth="0.8"/>
          })}
          <circle r="130" stroke="#f59e0b" strokeWidth="1"/>
          <circle r="100" stroke="#34d399" strokeWidth="0.8"/>
          <circle r="65"  stroke="#f59e0b" strokeWidth="1"/>
          <circle r="30"  stroke="#34d399" strokeWidth="0.8"/>
          <circle r="10"  fill="#f59e0b" fillOpacity="0.4"/>
          <polygon points="0,-100 70.7,-70.7 100,0 70.7,70.7 0,100 -70.7,70.7 -100,0 -70.7,-70.7"
            stroke="#fbbf24" strokeWidth="0.8" fill="none"/>
          <polygon points="0,-65 45.96,-45.96 65,0 45.96,45.96 0,65 -45.96,45.96 -65,0 -45.96,-45.96"
            stroke="#34d399" strokeWidth="0.6" fill="none"/>
        </g>
      </svg>

      {/* Small star ornaments scattered */}
      {[
        { x: '8%',  y: '12%', s: 18, op: 0.18 },
        { x: '92%', y: '8%',  s: 24, op: 0.14 },
        { x: '85%', y: '45%', s: 16, op: 0.12 },
        { x: '5%',  y: '70%', s: 20, op: 0.15 },
        { x: '95%', y: '85%', s: 14, op: 0.12 },
        { x: '50%', y: '95%', s: 22, op: 0.10 },
      ].map(({ x, y, s, op }, i) => (
        <svg
          key={i}
          style={{ position: 'absolute', left: x, top: y, width: s, height: s, opacity: op }}
          viewBox="0 0 24 24" fill="none"
        >
          <polygon
            points="12,2 14.4,8.5 21,8.5 15.8,12.7 17.6,19.5 12,15.5 6.4,19.5 8.2,12.7 3,8.5 9.6,8.5"
            fill="#f59e0b"
          />
        </svg>
      ))}
    </div>
  )
}

/* ── Eye icons ── */
function EyeIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  )
}
function EyeOffIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  )
}