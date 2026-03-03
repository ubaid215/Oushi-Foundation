// app/(public)/bookshop/page.tsx
import type { Metadata } from 'next'
import { Suspense } from 'react'
import Link from 'next/link'
import { listBookShop } from '@/lib/books'
import { SearchBar } from '@/components/search/SearchBar'
import { Pagination, EmptyState } from '@/components/ui'
import { BookShopCard, BookShopCardSkeleton } from '@/components/content/BookShopCard'
import type { SearchParams } from '@/types'

export const revalidate = 3600

export const metadata: Metadata = {
  title:       'BookShop — Oushi Foundation',
  description: 'Curated Islamic books available for purchase — delivered across Pakistan.',
  alternates:  { canonical: '/bookshop' },
}

interface PageProps { searchParams: Promise<SearchParams> }

const LIMIT = 16

/* ─── Tile BG ─────────────────────────────────────────────────────────────── */
const TILE_BG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Cg transform='translate(40,40)' stroke='%2334d399' stroke-width='0.55' fill='none' opacity='0.11'%3E%3Cpolygon points='0,-22 15.6,-15.6 22,0 15.6,15.6 0,22 -15.6,15.6 -22,0 -15.6,-15.6'/%3E%3Crect x='-11' y='-11' width='22' height='22'/%3E%3Crect x='-11' y='-11' width='22' height='22' transform='rotate(45)'/%3E%3Cline x1='0' y1='-22' x2='0' y2='22'/%3E%3Cline x1='-22' y1='0' x2='22' y2='0'/%3E%3C/g%3E%3Ccircle cx='0' cy='0' r='1.1' fill='%23f59e0b' opacity='0.10'/%3E%3Ccircle cx='80' cy='80' r='1.1' fill='%23f59e0b' opacity='0.10'/%3E%3C/svg%3E")`

/* ─── Mandala ─────────────────────────────────────────────────────────────── */
function MandalaIcon({ size = 400, primary = '#059669', accent = '#f59e0b', petal = '#34d399', opacity = 1, id = 'm' }: {
  size?: number; primary?: string; accent?: string; petal?: string; opacity?: number; id?: string
}) {
  const c = size / 2, f = 12
  const pt = (r: number, d: number) => ({ x: c + r * Math.cos(d * Math.PI / 180), y: c + r * Math.sin(d * Math.PI / 180) })
  const pp = (oR: number, iR: number, hs: number, sd: number) => {
    const tip = pt(oR,sd), l = pt(iR,sd-hs), r2 = pt(iR,sd+hs)
    const cp1 = pt(oR*.72,sd-hs*.55), cp2 = pt(oR*.72,sd+hs*.55)
    return `M${l.x},${l.y} Q${cp1.x},${cp1.y} ${tip.x},${tip.y} Q${cp2.x},${cp2.y} ${r2.x},${r2.y}Z`
  }
  const uid = id.replace(/[^a-z0-9]/gi,'')
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" style={{ opacity }} aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-wc`} cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor={primary} stopOpacity=".22"/><stop offset="55%" stopColor={petal} stopOpacity=".08"/><stop offset="100%" stopColor={primary} stopOpacity="0"/></radialGradient>
        <radialGradient id={`${uid}-g`}  cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor={accent}  stopOpacity=".28"/><stop offset="65%" stopColor={accent} stopOpacity=".04"/><stop offset="100%" stopColor={accent} stopOpacity="0"/></radialGradient>
        <radialGradient id={`${uid}-po`} cx="50%" cy="25%" r="75%"><stop offset="0%" stopColor={petal}   stopOpacity=".55"/><stop offset="100%" stopColor={primary} stopOpacity=".18"/></radialGradient>
        <radialGradient id={`${uid}-pi`} cx="50%" cy="25%" r="75%"><stop offset="0%" stopColor={accent}  stopOpacity=".45"/><stop offset="100%" stopColor={accent} stopOpacity=".08"/></radialGradient>
        <filter id={`${uid}-s`} x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation={size*.016}/></filter>
        <filter id={`${uid}-m`} x="-35%" y="-35%" width="170%" height="170%"><feGaussianBlur stdDeviation={size*.030}/></filter>
      </defs>
      <ellipse cx={c*.80} cy={c*1.15} rx={size*.30} ry={size*.25} fill={primary} fillOpacity=".07" filter={`url(#${uid}-m)`}/>
      <ellipse cx={c*1.22} cy={c*.80} rx={size*.24} ry={size*.20} fill={accent} fillOpacity=".06" filter={`url(#${uid}-m)`}/>
      <circle cx={c} cy={c} r={c*.88} fill={`url(#${uid}-wc)`} filter={`url(#${uid}-s)`}/>
      {Array.from({length:f},(_,i)=><path key={i} d={pp(c*.81,c*.50,10,i*30-90)} fill={`url(#${uid}-po)`} filter={`url(#${uid}-s)`}/>)}
      <circle cx={c} cy={c} r={c*.74} stroke={primary} strokeWidth={size*.0025} strokeOpacity=".22"/>
      <circle cx={c} cy={c} r={c*.60} stroke={primary} strokeWidth={size*.0020} strokeOpacity=".16"/>
      <polygon points={Array.from({length:f},(_,i)=>{const p=pt(c*.73,i*30-90);return`${p.x},${p.y}`}).join(' ')} stroke={primary} strokeWidth={size*.0025} strokeOpacity=".18" fill="none"/>
      {Array.from({length:f},(_,i)=><path key={i} d={pp(c*.57,c*.33,8,i*30-75)} fill={`url(#${uid}-pi)`} filter={`url(#${uid}-s)`}/>)}
      <circle cx={c} cy={c} r={c*.48} stroke={accent} strokeWidth={size*.0025} strokeOpacity=".20"/>
      <polygon points={Array.from({length:f},(_,i)=>{const r2=i%2===0?c*.48:c*.37;const p=pt(r2,i*30-90);return`${p.x},${p.y}`}).join(' ')} stroke={primary} strokeWidth={size*.0022} strokeOpacity=".20" fill={primary} fillOpacity=".04"/>
      <circle cx={c} cy={c} r={c*.35} fill={`url(#${uid}-g)`} filter={`url(#${uid}-s)`}/>
      {Array.from({length:6},(_,i)=><path key={i} d={pp(c*.33,c*.17,14,i*60-90)} fill={accent} fillOpacity=".20" filter={`url(#${uid}-s)`}/>)}
      <circle cx={c} cy={c} r={c*.29} stroke={accent} strokeWidth={size*.0025} strokeOpacity=".28"/>
      <circle cx={c} cy={c} r={c*.19} stroke={primary} strokeWidth={size*.0022} strokeOpacity=".22"/>
      <polygon points={Array.from({length:6},(_,i)=>{const p=pt(c*.19,i*60-90);return`${p.x},${p.y}`}).join(' ')} stroke={accent} strokeWidth={size*.0022} strokeOpacity=".28" fill={accent} fillOpacity=".07"/>
      <circle cx={c} cy={c} r={c*.10} fill={primary} fillOpacity=".22" filter={`url(#${uid}-s)`}/>
      <circle cx={c} cy={c} r={c*.048} fill={accent} fillOpacity=".55"/>
      {Array.from({length:24},(_,i)=>{const p1=pt(c*.11,i*15),p2=pt(c*.30,i*15);return<line key={i} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={primary} strokeWidth={size*.0012} strokeOpacity=".15"/>})}
    </svg>
  )
}

function KhatamStar({ size = 100, color = '#d97706', opacity = 0.18, id = 'kh' }: { size?: number; color?: string; opacity?: number; id?: string }) {
  const c = size/2, r = size*.44, ri = size*.22
  const uid = id.replace(/[^a-z0-9]/gi,'')
  const pts = Array.from({length:16},(_,i)=>{const a=(i*22.5-90)*Math.PI/180,d=i%2===0?r:ri;return`${c+d*Math.cos(a)},${c+d*Math.sin(a)}`}).join(' ')
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" style={{ opacity }} aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-k`} cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor={color} stopOpacity=".55"/><stop offset="100%" stopColor={color} stopOpacity=".05"/></radialGradient>
        <filter id={`${uid}-b`} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={size*.018}/></filter>
      </defs>
      <polygon points={pts} fill={`url(#${uid}-k)`} filter={`url(#${uid}-b)`}/>
      <polygon points={pts} stroke={color} strokeWidth={size*.006} strokeOpacity=".35" fill="none"/>
      <circle cx={c} cy={c} r={ri*.9} stroke={color} strokeWidth={size*.005} strokeOpacity=".25" fill="none"/>
      <circle cx={c} cy={c} r={size*.04} fill={color} fillOpacity=".55"/>
    </svg>
  )
}

/* ─────────────────────────────────────────────────────────────────────────────
   PAGE
───────────────────────────────────────────────────────────────────────────── */
export default async function BookShopPage({ searchParams }: PageProps) {
  const params = await searchParams
  const { items, pagination } = await listBookShop({ ...params, limit: String(LIMIT) })
  const baseUrl = '/bookshop'

  return (
    <div style={{ backgroundColor: '#f5faf6', backgroundImage: TILE_BG, minHeight: '100vh' }}>

      {/* ══ HERO ═══════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden" style={{ paddingTop: '3.5rem', paddingBottom: '3.5rem' }}>
        <div className="absolute inset-0 pointer-events-none" style={{
          background: `
            radial-gradient(ellipse 70% 65% at 8%  45%, rgba(217,119,6,0.11)  0%, transparent 65%),
            radial-gradient(ellipse 50% 70% at 92% 55%, rgba(245,158,11,0.08) 0%, transparent 65%),
            radial-gradient(ellipse 45% 40% at 52% 8%,  rgba(5,150,105,0.07)  0%, transparent 60%),
            linear-gradient(168deg, rgba(255,251,235,0.97) 0%, rgba(255,255,255,0.85) 50%, rgba(254,252,232,0.96) 100%)
          `,
        }}/>

        {/* Large mandala — right */}
        <div className="absolute pointer-events-none" style={{ right: '-5%', top: '50%', transform: 'translateY(-50%)', width: 'clamp(220px,30vw,400px)', opacity: 0.30, filter: 'blur(0.4px)' }}>
          <MandalaIcon size={400} primary="#d97706" accent="#059669" petal="#fcd34d" id="bs-hero-r"/>
        </div>
        {/* Khatam — top left */}
        <div className="absolute pointer-events-none" style={{ left: '2%', top: '8%', width: 110, opacity: 0.12 }}>
          <KhatamStar size={110} color="#d97706" id="bs-hero-kl"/>
        </div>
        {/* Bottom vignette */}
        <div className="absolute bottom-0 left-0 right-0 h-20 pointer-events-none" style={{ background: 'linear-gradient(to bottom, transparent, #f5faf6)' }}/>

        <div className="page-container relative z-10">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 mb-5 text-sm" style={{ color: 'var(--color-ink-muted)' }}>
            <Link href="/" className="hover:text-emerald-700 transition-colors">Home</Link>
            <span style={{ color: 'var(--color-mist-gray)' }}>›</span>
            <span style={{ color: 'var(--color-gold-600)' }}>BookShop</span>
          </nav>

          {/* Arabic label */}
          <div className="flex items-center gap-3 mb-3" aria-hidden="true">
            <span className="h-px w-8 opacity-25" style={{ background: 'var(--color-gold-500)' }}/>
            <p style={{ fontFamily: 'Amiri, serif', fontSize: '0.95rem', color: 'var(--color-gold-600)', lineHeight: 2 }}>المكتبة الإسلامية</p>
            <span className="h-px w-8 opacity-25" style={{ background: 'var(--color-gold-500)' }}/>
          </div>

          <h1 className="font-bold leading-tight mb-3" style={{ fontSize: 'clamp(1.75rem,4vw,2.75rem)', color: 'var(--color-ink)', letterSpacing: '-0.02em' }}>
            Islamic BookShop
          </h1>

          {/* Gold ornament */}
          <div className="flex items-center gap-3 mb-4" aria-hidden="true">
            <span className="h-px w-10 opacity-20" style={{ background: 'var(--color-gold-500)' }}/>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="7" cy="7" r="2" fill="var(--color-gold-400)" fillOpacity="0.80"/>
              <circle cx="7" cy="7" r="5.5" stroke="var(--color-gold-400)" strokeWidth="0.6" strokeOpacity="0.35"/>
            </svg>
            <span className="h-px w-10 opacity-20" style={{ background: 'var(--color-gold-500)' }}/>
          </div>

          <p style={{ color: 'var(--color-ink-muted)', fontSize: '0.9375rem' }}>
            {pagination.total} book{pagination.total !== 1 ? 's' : ''}
            {params.q ? ` matching "${params.q}"` : ' available'}
          </p>
        </div>
      </section>

      {/* ══ STICKY SEARCH STRIP ═════════════════════════════════════════════════ */}
      <div className="sticky top-0 z-30" style={{
        background:     'rgba(255,251,235,0.90)',
        backdropFilter: 'blur(12px)',
        borderBottom:   '1px solid var(--color-gold-100)',
        boxShadow:      '0 1px 0 rgba(217,119,6,0.07)',
      }}>
        <div className="page-container py-3">
          <Suspense>
            <SearchBar placeholder="Search bookshop…" className="w-full max-w-md"/>
          </Suspense>
        </div>
      </div>

      {/* ══ GRID ════════════════════════════════════════════════════════════════ */}
      <div className="page-container py-10">
        {items.length === 0 ? (
          <div className="relative rounded-2xl overflow-hidden" style={{ padding: '3.5rem 2rem' }}>
            <div className="absolute inset-0 pointer-events-none" style={{
              background: 'radial-gradient(ellipse 60% 70% at 50% 50%, rgba(217,119,6,0.06) 0%, transparent 65%), white',
              border: '1px solid var(--color-gold-100)', borderRadius: '1rem',
            }}/>
            <div className="absolute pointer-events-none" style={{ right: '-5%', top: '50%', transform: 'translateY(-50%)', width: 200, opacity: 0.07 }}>
              <MandalaIcon size={200} primary="#d97706" accent="#059669" petal="#fcd34d" id="bs-empty"/>
            </div>
            <div className="relative z-10">
              <EmptyState title="No books found" message="Try different keywords or check back soon."/>
            </div>
          </div>
        ) : (
          <>
            {/*
              Custom tight grid: 3 cols mobile, up to 6 cols desktop.
              Cards are compact (maxWidth 190px) so we want more columns than content-grid provides.
            */}
            <div style={{
              display:             'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(155px, 1fr))',
              gap:                 '1.25rem',
            }}>
              {(items as any[]).map((item, i) => (
                <BookShopCard
                  key={item.id}
                  item={item}
                  priority={i < 8}
                  mandalaVariant={(i % 4) as 0|1|2|3}
                />
              ))}
            </div>

            {/* Divider */}
            {pagination.pages > 1 && (
              <div className="flex items-center justify-center gap-3 my-10" aria-hidden="true">
                <span className="h-px flex-1 max-w-24" style={{ background: 'linear-gradient(90deg,transparent,var(--color-gold-200))', opacity: 0.6 }}/>
                <KhatamStar size={20} color="#d97706" opacity={0.40} id="bs-pag-div"/>
                <span className="h-px flex-1 max-w-24" style={{ background: 'linear-gradient(90deg,var(--color-gold-200),transparent)', opacity: 0.6 }}/>
              </div>
            )}

            <Suspense>
              <Pagination total={pagination.total} limit={LIMIT} current={pagination.page} baseUrl={baseUrl}/>
            </Suspense>
          </>
        )}
      </div>

      {/* ══ CTA BAND ════════════════════════════════════════════════════════════ */}
      <div className="page-container pb-16">
        <section className="relative rounded-2xl overflow-hidden text-center" style={{ padding: 'clamp(1.75rem,4vw,3rem)' }}>
          <div className="absolute inset-0" style={{ background: 'linear-gradient(138deg, #78350f 0%, var(--color-ink) 55%, #1c1917 100%)' }}/>
          <div className="absolute inset-0 pointer-events-none" style={{
            background: 'radial-gradient(ellipse 55% 65% at 8% 50%, rgba(251,191,36,0.12) 0%, transparent 58%), radial-gradient(ellipse 45% 55% at 92% 42%, rgba(5,150,105,0.08) 0%, transparent 58%)',
          }}/>
          <div className="absolute inset-0 opacity-[0.055] pointer-events-none" style={{ backgroundImage: TILE_BG }}/>
          <div className="absolute pointer-events-none" style={{ right: '-3%', top: '50%', transform: 'translateY(-50%)', width: 200, opacity: 0.10 }}>
            <MandalaIcon size={200} primary="#fcd34d" accent="#34d399" petal="#fbbf24" id="bs-cta-m"/>
          </div>
          <div className="relative z-10">
            <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--color-gold-400)' }}>✦ Knowledge · Wisdom · Tradition ✦</p>
            <h2 className="font-bold text-white mb-2" style={{ fontSize: 'clamp(1.1rem,2.5vw,1.6rem)' }}>Looking for free resources?</h2>
            <p className="mb-6 text-sm leading-relaxed mx-auto max-w-sm" style={{ color: 'rgba(255,237,180,0.70)' }}>
              Browse our library of free Islamic books, articles, and fatawa.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link href="/books"    className="btn btn-gold">Free Books</Link>
              <Link href="/articles" className="btn btn-secondary btn-sm" style={{ color: 'rgba(255,255,255,0.80)', borderColor: 'rgba(255,255,255,0.20)', background: 'rgba(255,255,255,0.08)' }}>
                Articles
              </Link>
            </div>
          </div>
        </section>
      </div>

    </div>
  )
}

/* ── Loading skeleton ─────────────────────────────────────────────────────── */
export function BookShopPageSkeleton() {
  return (
    <div style={{ backgroundColor: '#f5faf6', backgroundImage: TILE_BG, minHeight: '100vh' }}>
      <div style={{ paddingTop: '3.5rem', paddingBottom: '3.5rem' }}>
        <div className="page-container">
          <div className="skeleton h-4 w-24 mb-5 rounded-full"/>
          <div className="skeleton h-9 w-52 mb-3 rounded-lg"/>
          <div className="skeleton h-4 w-32 rounded-full"/>
        </div>
      </div>
      <div className="page-container py-10" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(155px, 1fr))', gap: '1.25rem' }}>
        {Array.from({length:12}).map((_,i)=><BookShopCardSkeleton key={i}/>)}
      </div>
    </div>
  )
}