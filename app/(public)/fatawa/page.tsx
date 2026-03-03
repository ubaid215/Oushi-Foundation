// app/(public)/fatawa/page.tsx
import type { Metadata } from 'next'
import { Suspense } from 'react'
import Link from 'next/link'
import { listFatawa } from '@/lib/fatawa'
import { getCategoryTree } from '@/lib/articles'
import { TwoColumnLayout, SidebarToggle } from '@/components/layout/TwoColumnLayout'
import { Sidebar } from '@/components/layout/Sidebar'
import { SearchBar } from '@/components/search/SearchBar'
import { Pagination, EmptyState } from '@/components/ui'
import { FatwaCard, FatwaCardSkeleton } from '@/components/content/FatwaCard'
import type { SearchParams } from '@/types'

export const revalidate = 3600

export const metadata: Metadata = {
  title:       'Fatawa — Oushi Foundation',
  description: 'Islamic legal rulings on contemporary issues, compiled by qualified scholars.',
  alternates:  { canonical: '/fatawa' },
}

interface PageProps { searchParams: Promise<SearchParams> }

const LIMIT = 12

/* ─── Tile BG ─────────────────────────────────────────────────────────────── */
const TILE_BG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Cg transform='translate(40,40)' stroke='%2334d399' stroke-width='0.55' fill='none' opacity='0.11'%3E%3Cpolygon points='0,-22 15.6,-15.6 22,0 15.6,15.6 0,22 -15.6,15.6 -22,0 -15.6,-15.6'/%3E%3Crect x='-11' y='-11' width='22' height='22'/%3E%3Crect x='-11' y='-11' width='22' height='22' transform='rotate(45)'/%3E%3Cline x1='0' y1='-22' x2='0' y2='22'/%3E%3Cline x1='-22' y1='0' x2='22' y2='0'/%3E%3C/g%3E%3Ccircle cx='0' cy='0' r='1.1' fill='%23f59e0b' opacity='0.10'/%3E%3Ccircle cx='80' cy='80' r='1.1' fill='%23f59e0b' opacity='0.10'/%3E%3Ccircle cx='80' cy='0' r='1.1' fill='%23f59e0b' opacity='0.10'/%3E%3Ccircle cx='0' cy='80' r='1.1' fill='%23f59e0b' opacity='0.10'/%3E%3C/svg%3E")`

/* ─── Mandala icon ─────────────────────────────────────────────────────────── */
function MandalaIcon({
  size = 400, primary = '#059669', accent = '#f59e0b',
  petal = '#34d399', opacity = 1, id = 'mandala',
}: {
  size?: number; primary?: string; accent?: string
  petal?: string; opacity?: number; id?: string
}) {
  const c = size / 2; const folds = 12
  const pt = (r: number, deg: number) => ({ x: c + r * Math.cos(deg * Math.PI / 180), y: c + r * Math.sin(deg * Math.PI / 180) })
  const petalPath = (oR: number, iR: number, hs: number, sd: number) => {
    const tip = pt(oR, sd), l = pt(iR, sd - hs), r2 = pt(iR, sd + hs)
    const cp1 = pt(oR * .72, sd - hs * .55), cp2 = pt(oR * .72, sd + hs * .55)
    return `M${l.x},${l.y} Q${cp1.x},${cp1.y} ${tip.x},${tip.y} Q${cp2.x},${cp2.y} ${r2.x},${r2.y}Z`
  }
  const uid = id.replace(/[^a-z0-9]/gi, '')
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" style={{ opacity }} aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-wc`}  cx="50%" cy="50%" r="50%"><stop offset="0%"   stopColor={primary} stopOpacity=".20"/><stop offset="55%"  stopColor={petal}   stopOpacity=".08"/><stop offset="100%" stopColor={primary} stopOpacity="0"/></radialGradient>
        <radialGradient id={`${uid}-g`}   cx="50%" cy="50%" r="50%"><stop offset="0%"   stopColor={accent}  stopOpacity=".28"/><stop offset="65%"  stopColor={accent}  stopOpacity=".04"/><stop offset="100%" stopColor={accent}  stopOpacity="0"/></radialGradient>
        <radialGradient id={`${uid}-po`}  cx="50%" cy="25%" r="75%"><stop offset="0%"   stopColor={petal}   stopOpacity=".55"/><stop offset="100%" stopColor={primary} stopOpacity=".18"/></radialGradient>
        <radialGradient id={`${uid}-pi`}  cx="50%" cy="25%" r="75%"><stop offset="0%"   stopColor={accent}  stopOpacity=".45"/><stop offset="100%" stopColor={accent}  stopOpacity=".08"/></radialGradient>
        <filter id={`${uid}-s`} x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation={size * .016}/></filter>
        <filter id={`${uid}-m`} x="-35%" y="-35%" width="170%" height="170%"><feGaussianBlur stdDeviation={size * .030}/></filter>
      </defs>
      <ellipse cx={c*.80} cy={c*1.15} rx={size*.30} ry={size*.25} fill={primary} fillOpacity=".07" filter={`url(#${uid}-m)`}/>
      <ellipse cx={c*1.22} cy={c*.80} rx={size*.24} ry={size*.20} fill={accent}  fillOpacity=".06" filter={`url(#${uid}-m)`}/>
      <circle  cx={c} cy={c} r={c*.88} fill={`url(#${uid}-wc)`} filter={`url(#${uid}-s)`}/>
      {Array.from({length:folds},(_,i)=><path key={i} d={petalPath(c*.81,c*.50,10,i*30-90)} fill={`url(#${uid}-po)`} filter={`url(#${uid}-s)`}/>)}
      <circle cx={c} cy={c} r={c*.74} stroke={primary} strokeWidth={size*.0025} strokeOpacity=".22"/>
      <circle cx={c} cy={c} r={c*.60} stroke={primary} strokeWidth={size*.0020} strokeOpacity=".16"/>
      <polygon points={Array.from({length:folds},(_,i)=>{const p=pt(c*.73,i*30-90);return`${p.x},${p.y}`}).join(' ')} stroke={primary} strokeWidth={size*.0025} strokeOpacity=".18" fill="none"/>
      {Array.from({length:folds},(_,i)=><path key={i} d={petalPath(c*.57,c*.33,8,i*30-75)} fill={`url(#${uid}-pi)`} filter={`url(#${uid}-s)`}/>)}
      <circle cx={c} cy={c} r={c*.48} stroke={accent} strokeWidth={size*.0025} strokeOpacity=".20"/>
      <polygon points={Array.from({length:folds},(_,i)=>{const r2=i%2===0?c*.48:c*.37;const p=pt(r2,i*30-90);return`${p.x},${p.y}`}).join(' ')} stroke={primary} strokeWidth={size*.0022} strokeOpacity=".20" fill={primary} fillOpacity=".04"/>
      <circle cx={c} cy={c} r={c*.35} fill={`url(#${uid}-g)`} filter={`url(#${uid}-s)`}/>
      {Array.from({length:6},(_,i)=><path key={i} d={petalPath(c*.33,c*.17,14,i*60-90)} fill={accent} fillOpacity=".20" filter={`url(#${uid}-s)`}/>)}
      <circle cx={c} cy={c} r={c*.29} stroke={accent}  strokeWidth={size*.0025} strokeOpacity=".28"/>
      <circle cx={c} cy={c} r={c*.19} stroke={primary} strokeWidth={size*.0022} strokeOpacity=".22"/>
      <polygon points={Array.from({length:6},(_,i)=>{const p=pt(c*.19,i*60-90);return`${p.x},${p.y}`}).join(' ')} stroke={accent} strokeWidth={size*.0022} strokeOpacity=".28" fill={accent} fillOpacity=".07"/>
      <circle cx={c} cy={c} r={c*.10} fill={primary} fillOpacity=".22" filter={`url(#${uid}-s)`}/>
      <circle cx={c} cy={c} r={c*.048} fill={accent} fillOpacity=".55"/>
      {Array.from({length:24},(_,i)=>{const p1=pt(c*.11,i*15),p2=pt(c*.30,i*15);return<line key={i} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={primary} strokeWidth={size*.0012} strokeOpacity=".15"/>})}
    </svg>
  )
}

/* ─── Category pills ─────────────────────────────────────────────────────── */
function CategoryPills({ categoryTree, activeSlug }: { categoryTree: any[]; activeSlug?: string }) {
  if (!categoryTree.length) return null
  const pills = [{ name: 'All', slug: '' }, ...categoryTree.map((c) => ({ name: c.name, slug: c.slug }))]
  return (
    <div className="flex flex-wrap gap-2">
      {pills.map(({ name, slug }) => (
        <Link
          key={slug || '__all'}
          href={slug ? `/fatawa?category=${slug}` : '/fatawa'}
          className={slug === (activeSlug ?? '') ? 'tag tag-gold' : 'tag'}
          style={slug === (activeSlug ?? '') ? { fontWeight: 600 } : {}}
        >
          {name}
        </Link>
      ))}
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────────────────
   PAGE
───────────────────────────────────────────────────────────────────────────── */
export default async function FatawaPage({ searchParams }: PageProps) {
  const params = await searchParams
  const [{ fatawa, pagination }, categoryTree] = await Promise.all([
    listFatawa({ ...params, limit: String(LIMIT) }),
    getCategoryTree(),
  ])
  const baseUrl = `/fatawa${params.category ? `?category=${params.category}` : ''}`

  const activeCategoryName = params.category
    ? categoryTree.find((c) => c.slug === params.category)?.name ?? params.category
    : null

  return (
    <div style={{ backgroundColor: '#f5faf6', backgroundImage: TILE_BG, minHeight: '100vh' }}>

      {/* ══ HERO ═══════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden" style={{ paddingTop: '3.5rem', paddingBottom: '3.5rem' }}>

        {/* Watercolor washes — deeper teal variant to distinguish from Articles/Books */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true" style={{
          background: `
            radial-gradient(ellipse 70% 65% at 8%  45%,  rgba(5,150,105,0.12)  0%, transparent 65%),
            radial-gradient(ellipse 50% 70% at 92% 55%,  rgba(16,185,129,0.08) 0%, transparent 65%),
            radial-gradient(ellipse 45% 40% at 52% 8%,   rgba(245,158,11,0.07) 0%, transparent 60%),
            linear-gradient(168deg, rgba(236,253,245,0.97) 0%, rgba(255,255,255,0.82) 50%, rgba(240,253,244,0.96) 100%)
          `,
        }}/>

        {/* Large mandala — right */}
        <div className="absolute pointer-events-none" aria-hidden="true" style={{
          right: '-5%', top: '50%', transform: 'translateY(-50%)',
          width: 'clamp(220px, 30vw, 400px)', opacity: 0.34, filter: 'blur(0.4px)',
        }}>
          <MandalaIcon size={400} primary="#059669" accent="#d97706" petal="#6ee7b7" opacity={1} id="ftw-hero-r"/>
        </div>

        {/* Small mandala — bottom left */}
        <div className="absolute pointer-events-none" aria-hidden="true" style={{
          left: '-3%', bottom: '-18%', width: 'clamp(100px, 14vw, 200px)', opacity: 0.13, filter: 'blur(1px)',
        }}>
          <MandalaIcon size={200} primary="#047857" accent="#b45309" petal="#10b981" opacity={1} id="ftw-hero-l"/>
        </div>

        {/* Bottom vignette */}
        <div className="absolute bottom-0 left-0 right-0 h-20 pointer-events-none"
          style={{ background: 'linear-gradient(to bottom, transparent, #f5faf6)' }}/>

        <div className="page-container relative z-10">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 mb-5 text-sm" style={{ color: 'var(--color-ink-muted)' }}>
            <Link href="/" className="hover:text-emerald-700 transition-colors">Home</Link>
            <span style={{ color: 'var(--color-mist-gray)' }}>›</span>
            <span style={{ color: 'var(--color-emerald-600)' }}>Fatawa</span>
            {activeCategoryName && (
              <>
                <span style={{ color: 'var(--color-mist-gray)' }}>›</span>
                <span style={{ color: 'var(--color-ink-muted)' }}>{activeCategoryName}</span>
              </>
            )}
          </nav>

          {/* Arabic label */}
          <div className="flex items-center gap-3 mb-3" aria-hidden="true">
            <span className="h-px w-8 opacity-25" style={{ background: 'var(--color-emerald-600)' }}/>
            <p style={{ fontFamily: 'var(--font-arabic)', fontSize: '0.95rem', color: 'var(--color-emerald-700)', lineHeight: 2 }}>
              فتاویٰ
            </p>
            <span className="h-px w-8 opacity-25" style={{ background: 'var(--color-emerald-600)' }}/>
          </div>

          <h1 className="font-bold leading-tight mb-3"
            style={{ fontSize: 'clamp(1.75rem, 4vw, 2.75rem)', color: 'var(--color-ink)', letterSpacing: '-0.02em' }}>
            {activeCategoryName ? activeCategoryName : 'Fatawa'}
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
            {pagination.total} ruling{pagination.total !== 1 ? 's' : ''}
            {params.q           ? ` matching "${params.q}"`    : ''}
            {activeCategoryName ? ` in ${activeCategoryName}`  : ''}
          </p>
        </div>
      </section>

      {/* ══ STICKY SEARCH + FILTER STRIP ════════════════════════════════════════ */}
      <div className="sticky top-0 z-30" style={{
        background:     'rgba(245,250,246,0.88)',
        backdropFilter: 'blur(12px)',
        borderBottom:   '1px solid var(--color-emerald-100)',
        boxShadow:      '0 1px 0 rgba(5,150,105,0.06)',
      }}>
        <div className="page-container py-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <Suspense>
              <SearchBar placeholder="Search fatawa…" className="w-full sm:max-w-xs"/>
            </Suspense>
            <div className="flex-1 min-w-0 overflow-x-auto pb-0.5">
              <CategoryPills categoryTree={categoryTree} activeSlug={params.category}/>
            </div>
          </div>
        </div>
      </div>

      {/* ══ MAIN CONTENT ════════════════════════════════════════════════════════ */}
      <div className="page-container py-10">
        <TwoColumnLayout
          sidebar={<Sidebar categories={categoryTree} activeCategorySlug={params.category} baseHref="/fatawa"/>}
        >
          {/* Mobile sidebar toggle */}
          <div className="flex items-center gap-3 mb-6 lg:hidden">
            <SidebarToggle/>
            <span className="text-sm" style={{ color: 'var(--color-ink-muted)' }}>Filter by category</span>
          </div>

          {fatawa.length === 0 ? (
            <div className="relative rounded-2xl overflow-hidden" style={{ padding: '3.5rem 2rem' }}>
              <div className="absolute inset-0 pointer-events-none" style={{
                background: 'radial-gradient(ellipse 60% 70% at 50% 50%, rgba(16,185,129,0.06) 0%, transparent 65%), white',
                border: '1px solid var(--color-mist-gray)', borderRadius: '1rem',
              }}/>
              <div className="absolute pointer-events-none opacity-[0.07]" style={{ right: '-5%', top: '50%', transform: 'translateY(-50%)', width: 200 }}>
                <MandalaIcon size={200} primary="#059669" accent="#f59e0b" petal="#34d399" opacity={1} id="ftw-empty"/>
              </div>
              <div className="relative z-10">
                <EmptyState title="No fatawa found" message="Try different keywords or browse a different category."/>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {(fatawa as any[]).map((f) => (
                  <FatwaCard key={f.id} fatwa={f}/>
                ))}
              </div>

              {pagination.pages > 1 && (
                <div className="flex items-center justify-center gap-3 my-10" aria-hidden="true">
                  <span className="h-px flex-1 max-w-24" style={{ background: 'linear-gradient(90deg, transparent, var(--color-emerald-200))', opacity: 0.6 }}/>
                  <MandalaIcon size={20} primary="#059669" accent="#f59e0b" petal="#34d399" opacity={0.45} id="ftw-pag-div"/>
                  <span className="h-px flex-1 max-w-24" style={{ background: 'linear-gradient(90deg, var(--color-emerald-200), transparent)', opacity: 0.6 }}/>
                </div>
              )}

              <Suspense>
                <Pagination total={pagination.total} limit={LIMIT} current={pagination.page} baseUrl={baseUrl}/>
              </Suspense>
            </>
          )}
        </TwoColumnLayout>
      </div>

      {/* ══ CTA BAND ════════════════════════════════════════════════════════════ */}
      <div className="page-container pb-16">
        <section className="relative rounded-2xl overflow-hidden text-center"
          style={{ padding: 'clamp(1.75rem, 4vw, 3rem)' }}>
          <div className="absolute inset-0"
            style={{ background: 'linear-gradient(138deg, var(--color-emerald-800) 0%, var(--color-ink) 55%, #081612 100%)' }}/>
          <div className="absolute inset-0 pointer-events-none" style={{
            background: `
              radial-gradient(ellipse 55% 65% at 8%  50%, rgba(52,211,153,0.10) 0%, transparent 58%),
              radial-gradient(ellipse 45% 55% at 92% 42%, rgba(245,158,11,0.08) 0%, transparent 58%)
            `,
          }}/>
          <div className="absolute inset-0 opacity-[0.055] pointer-events-none" style={{ backgroundImage: TILE_BG }}/>
          <div className="absolute pointer-events-none" style={{ right: '-3%', top: '50%', transform: 'translateY(-50%)', width: 200, opacity: 0.12 }}>
            <MandalaIcon size={200} primary="#34d399" accent="#fbbf24" petal="#6ee7b7" opacity={1} id="ftw-cta"/>
          </div>
          <div className="relative z-10">
            <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--color-gold-400)' }}>
              ✦ Guidance · Clarity · Practice ✦
            </p>
            <h2 className="font-bold text-white mb-2" style={{ fontSize: 'clamp(1.1rem, 2.5vw, 1.6rem)' }}>
              Have a question for a scholar?
            </h2>
            <p className="mb-6 text-sm leading-relaxed mx-auto max-w-sm" style={{ color: 'rgba(209,250,229,0.75)' }}>
              Explore our Q&amp;A section or browse articles and free books.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link href="/qa"       className="btn btn-primary">Browse Q&amp;A</Link>
              <Link href="/articles" className="btn btn-gold btn-sm">Articles</Link>
            </div>
          </div>
        </section>
      </div>

    </div>
  )
}

/* ── Loading skeleton ───────────────────────────────────────────────────────── */
export function FatawaPageSkeleton() {
  return (
    <div style={{ backgroundColor: '#f5faf6', backgroundImage: TILE_BG, minHeight: '100vh' }}>
      <div className="relative overflow-hidden" style={{ paddingTop: '3.5rem', paddingBottom: '3.5rem' }}>
        <div className="page-container">
          <div className="skeleton h-4 w-32 mb-5 rounded-full"/>
          <div className="skeleton h-9 w-44 mb-3 rounded-lg"/>
          <div className="skeleton h-4 w-36 rounded-full"/>
        </div>
      </div>
      <div className="border-b" style={{ borderColor: 'var(--color-emerald-100)', padding: '0.75rem 0' }}>
        <div className="page-container flex gap-3">
          <div className="skeleton h-9 w-52 rounded-lg"/>
          <div className="skeleton h-7 w-16 rounded-full"/>
          <div className="skeleton h-7 w-20 rounded-full"/>
        </div>
      </div>
      <div className="page-container py-10 space-y-4">
        {Array.from({ length: 5 }).map((_, i) => <FatwaCardSkeleton key={i}/>)}
      </div>
    </div>
  )
}