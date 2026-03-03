// app/(public)/fatawa/[slug]/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getFatwaBySlug, getRelatedFatawa, listFatawa } from '@/lib/fatawa'
import { formatDate, formatDateShort } from '@/lib/utils'
import { Tag } from '@/components/ui'
import type { FatwaSummary } from '@/types'

export const revalidate = 3600
interface PageProps { params: Promise<{ slug: string }> }

/* ─── Helpers ─────────────────────────────────────────────────────────────── */
function stripHtmlForMeta(html: string, maxLen = 160): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ').trim().slice(0, maxLen)
}

function hasRTL(s: string): boolean {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(s)
}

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

/* ─── Gold divider ornament ──────────────────────────────────────────────── */
function GoldDivider() {
  return (
    <div className="flex items-center justify-center gap-3 my-8" aria-hidden="true">
      <span className="h-px flex-1 max-w-24" style={{ background: 'linear-gradient(90deg, transparent, var(--color-gold-300))', opacity: 0.6 }}/>
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="10" r="2.8" fill="var(--color-gold-400)" fillOpacity="0.80"/>
        <circle cx="10" cy="10" r="7"   stroke="var(--color-gold-400)" strokeWidth="0.7" strokeOpacity="0.35"/>
        {[0,45,90,135,180,225,270,315].map((a) => {
          const rad = a * Math.PI / 180
          return <line key={a} x1={10+4*Math.cos(rad)} y1={10+4*Math.sin(rad)} x2={10+8*Math.cos(rad)} y2={10+8*Math.sin(rad)} stroke="var(--color-gold-400)" strokeWidth="0.7" strokeOpacity="0.45"/>
        })}
      </svg>
      <span className="h-px flex-1 max-w-24" style={{ background: 'linear-gradient(90deg, var(--color-gold-300), transparent)', opacity: 0.6 }}/>
    </div>
  )
}

/* ─── Related fatwa card ─────────────────────────────────────────────────── */
function RelatedFatwaCard({ fatwa, index }: { fatwa: FatwaSummary; index: number }) {
  const titleIsRTL = hasRTL(fatwa.title)
  // Strip HTML from question for preview
  const preview = fatwa.question
    .replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100)
  const previewIsRTL = hasRTL(preview)

  // Cycle through subtle accent colours per card
  const accents = [
    { border: 'var(--color-emerald-100)', bg: 'var(--color-emerald-50)',  dot: 'var(--color-emerald-500)' },
    { border: 'var(--color-gold-100)',    bg: 'var(--color-gold-50)',     dot: 'var(--color-gold-500)'    },
    { border: 'var(--color-emerald-100)', bg: 'var(--color-mist-light)',  dot: 'var(--color-emerald-400)' },
  ]
  const accent = accents[index % accents.length]

  return (
    <Link
      href={`/fatawa/${fatwa.slug}`}
      className="group block card card-compact"
      style={{ textDecoration: 'none', borderColor: accent.border }}
    >
      <div className="card-body">
        {/* Category tags */}
        {fatwa.categories.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {fatwa.categories.slice(0, 1).map(({ category }) => (
              <span key={category.slug} className="badge badge-published" style={{ fontSize: '0.6rem' }}>
                {category.name}
              </span>
            ))}
          </div>
        )}

        {/* Q label + accent dot */}
        <div className="flex items-start gap-2 mb-2">
          <span
            className="shrink-0 rounded-full mt-1"
            style={{ width: 6, height: 6, background: accent.dot, marginTop: 6 }}
          />
          <h3
            className="font-semibold leading-snug line-clamp-2 group-hover:text-emerald-700 transition-colors"
            style={{
              fontSize:   '0.875rem',
              color:      'var(--color-ink)',
              fontFamily: titleIsRTL ? 'Jameel Noori Nastaleeq, Amiri, serif' : undefined,
              lineHeight: titleIsRTL ? 2.1 : 1.35,
              direction:  titleIsRTL ? 'rtl' : undefined,
            } as React.CSSProperties}
          >
            {fatwa.title}
          </h3>
        </div>

        {/* Question preview */}
        {preview && (
          <p
            className="text-xs leading-relaxed line-clamp-2"
            style={{
              color:      'var(--color-ink-muted)',
              fontFamily: previewIsRTL ? 'Jameel Noori Nastaleeq, Amiri, serif' : undefined,
              direction:  previewIsRTL ? 'rtl' : undefined,
              lineHeight: previewIsRTL ? 2.0 : 1.5,
            } as React.CSSProperties}
          >
            {preview}{preview.length >= 100 ? '…' : ''}
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between mt-3">
          {fatwa.scholar && (
            <span className="text-xs" style={{ color: 'var(--color-ink-muted)' }}>— {fatwa.scholar}</span>
          )}
          <span className="text-xs font-medium ml-auto" style={{ color: 'var(--color-emerald-600)' }}>
            Read ruling →
          </span>
        </div>
      </div>
    </Link>
  )
}

/* ─── Metadata ────────────────────────────────────────────────────────────── */
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const fatwa    = await getFatwaBySlug(slug)
  if (!fatwa) return {}

  const title       = fatwa.seoTitle ?? fatwa.title
  const description = fatwa.seoDesc  ?? stripHtmlForMeta(fatwa.question)
  const base        = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://oushifoundation.com'

  return {
    title:      `${slug} — Oushi Foundation`,
    description,
    keywords:   fatwa.seoKeywords ?? '',
    openGraph:  { type: 'article', title, description },
    alternates: { canonical: `${base}/fatawa/${slug}` },
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   PAGE
───────────────────────────────────────────────────────────────────────────── */
export default async function FatwaDetailPage({ params }: PageProps) {
  const { slug } = await params
  const fatwa    = await getFatwaBySlug(slug)
  if (!fatwa) notFound()

  const titleIsRTL = hasRTL(fatwa.title)

  // ── Related fatawa: same-category via Prisma, then recent fallback ──────────
  // Extract categoryIds from the Prisma join table (FatwaCategory[])
  const categoryIds: string[] = fatwa.categories
    .map((c) => (c as { categoryId?: string; category?: { id?: string } }).categoryId
               ?? (c as { category?: { id?: string } }).category?.id ?? '')
    .filter(Boolean)

  const primaryCategorySlug: string | null =
    fatwa.categories[0]?.category?.slug ?? null

  // Use dedicated Prisma helper for accurate same-category results
  let related: FatwaSummary[] = categoryIds.length > 0
    ? (await getRelatedFatawa(fatwa.id, categoryIds, 3)) as FatwaSummary[]
    : []

  // Backfill with recent if fewer than 3
  if (related.length < 3) {
    const { fatawa: recent } = await listFatawa({
      limit: '8',
      ...(primaryCategorySlug ? { category: primaryCategorySlug } : {}),
    })
    const seen = new Set([fatwa.id, ...related.map((r) => r.id)])
    const backfill = (recent as FatwaSummary[])
      .filter((f) => !seen.has(f.id))
      .slice(0, 3 - related.length)
    related = [...related, ...backfill]
  }

  // ── JSON-LD ─────────────────────────────────────────────────────────────────
  const plainQuestion = stripHtmlForMeta(fatwa.question, 500)
  const plainAnswer   = stripHtmlForMeta(fatwa.answer,   500)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type':    'QAPage',
    mainEntity: {
      '@type':        'Question',
      name:           fatwa.title,
      text:           plainQuestion,
      datePublished:  fatwa.publishedAt?.toISOString(),
      acceptedAnswer: {
        '@type':  'Answer',
        text:     plainAnswer,
        author:   fatwa.scholar ? { '@type': 'Person', name: fatwa.scholar } : undefined,
      },
    },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}/>

      <div style={{ backgroundColor: '#f5faf6', backgroundImage: TILE_BG, minHeight: '100vh' }}>

        {/* ══ HERO BANNER ════════════════════════════════════════════════════ */}
        <section className="relative overflow-hidden" style={{ paddingTop: '3.5rem', paddingBottom: '3rem' }}>
          {/* Watercolor washes */}
          <div className="absolute inset-0 pointer-events-none" aria-hidden="true" style={{
            background: `
              radial-gradient(ellipse 70% 60% at 8%  45%,  rgba(5,150,105,0.11)  0%, transparent 65%),
              radial-gradient(ellipse 55% 60% at 92% 55%,  rgba(16,185,129,0.07) 0%, transparent 65%),
              radial-gradient(ellipse 45% 40% at 52% 8%,   rgba(245,158,11,0.06) 0%, transparent 60%),
              linear-gradient(168deg, rgba(236,253,245,0.97) 0%, rgba(255,255,255,0.82) 50%, rgba(240,253,244,0.96) 100%)
            `,
          }}/>
          {/* Large mandala — right */}
          <div className="absolute pointer-events-none" aria-hidden="true" style={{
            right: '-5%', top: '50%', transform: 'translateY(-50%)',
            width: 'clamp(200px, 28vw, 380px)', opacity: 0.32, filter: 'blur(0.5px)',
          }}>
            <MandalaIcon size={380} primary="#059669" accent="#d97706" petal="#6ee7b7" opacity={1} id="ftw-det-r"/>
          </div>
          {/* Small mandala — bottom left */}
          <div className="absolute pointer-events-none" aria-hidden="true"
            style={{ left: '-3%', bottom: '-20%', width: 160, opacity: 0.12, filter: 'blur(1px)' }}>
            <MandalaIcon size={160} primary="#047857" accent="#b45309" petal="#10b981" opacity={1} id="ftw-det-l"/>
          </div>
          {/* Vignette */}
          <div className="absolute bottom-0 left-0 right-0 h-20 pointer-events-none"
            style={{ background: 'linear-gradient(to bottom, transparent, #f5faf6)' }}/>

          <div className="page-container relative z-10">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-sm mb-6" style={{ color: 'var(--color-ink-muted)' }}>
              <Link href="/"       className="hover:text-emerald-700 transition-colors">Home</Link>
              <span style={{ color: 'var(--color-mist-gray)' }}>›</span>
              <Link href="/fatawa" className="hover:text-emerald-700 transition-colors">Fatawa</Link>
              <span style={{ color: 'var(--color-mist-gray)' }}>›</span>
              <span className="truncate max-w-50" style={{ color: 'var(--color-emerald-600)' }} aria-current="page">
                {fatwa.title}
              </span>
            </nav>

            {/* Categories */}
            {fatwa.categories?.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {fatwa.categories.map(({ category }: { category: { name: string; slug: string } }) => (
                  <Tag key={category.slug} label={category.name} href={`/fatawa?category=${category.slug}`}/>
                ))}
              </div>
            )}

            {/* Arabic label */}
            <div className="flex items-center gap-3 mb-3" aria-hidden="true">
              <span className="h-px w-8 opacity-25" style={{ background: 'var(--color-emerald-600)' }}/>
              <span style={{ fontFamily: 'var(--font-arabic)', fontSize: '0.9rem', color: 'var(--color-emerald-700)', lineHeight: 2 }}>فتویٰ</span>
              <span className="h-px w-8 opacity-25" style={{ background: 'var(--color-emerald-600)' }}/>
            </div>

            {/* Title */}
            <h1
              className="font-bold leading-tight mb-4"
              style={{
                fontSize:      'clamp(1.5rem, 4vw, 2.5rem)',
                color:         'var(--color-ink)',
                letterSpacing: '-0.02em',
                maxWidth:      '22ch',
                fontFamily:    titleIsRTL ? 'Jameel Noori Nastaleeq, Amiri, serif' : undefined,
                lineHeight:    titleIsRTL ? 2.0 : 1.25,
                direction:     titleIsRTL ? 'rtl' : undefined,
              } as React.CSSProperties}
            >
              {fatwa.title}
            </h1>

            {/* Scholar + date pill */}
            {(fatwa.scholar || fatwa.publishedAt) && (
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full border"
                style={{ background: 'rgba(255,255,255,0.65)', backdropFilter: 'blur(6px)', borderColor: 'var(--color-emerald-200)' }}>
                {fatwa.scholar && (
                  <>
                    <div className="rounded-full flex items-center justify-center shrink-0"
                      style={{ width: 28, height: 28, background: 'linear-gradient(135deg, var(--color-emerald-700), var(--color-emerald-500))' }}>
                      <span className="text-white font-bold" style={{ fontSize: '0.7rem' }}>
                        {fatwa.scholar.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <span className="text-sm font-medium" style={{ color: 'var(--color-ink)' }}>{fatwa.scholar}</span>
                  </>
                )}
                {fatwa.publishedAt && (
                  <time className="text-xs" style={{ color: 'var(--color-ink-muted)' }}
                    dateTime={fatwa.publishedAt.toString()}>
                    {formatDate(fatwa.publishedAt)}
                  </time>
                )}
              </div>
            )}
          </div>
        </section>

        {/* ══ FATWA BODY ═════════════════════════════════════════════════════ */}
        <div className="page-container pb-12">
          <div className="relative" style={{ maxWidth: 1100, margin: '0 auto' }}>
            <div className="lg:grid lg:gap-12" style={{ gridTemplateColumns: '1fr 300px' }}>

              {/* ─── Main content ─── */}
              <article className="space-y-0">

                {/* ── QUESTION CARD ───────────────────────────────────────── */}
                <div
                  className="relative rounded-2xl overflow-hidden mb-4"
                  style={{
                    background: 'white',
                    border:     '1px solid var(--color-emerald-100)',
                    boxShadow:  'var(--shadow-card)',
                  }}
                >
                  {/* Coloured top bar */}
                  <div className="h-1 w-full" style={{ background: 'linear-gradient(90deg, var(--color-emerald-500), var(--color-emerald-300), transparent)' }}/>

                  {/* Faint mandala watermark */}
                  <div className="absolute pointer-events-none" aria-hidden="true"
                    style={{ right: '-8%', top: '50%', transform: 'translateY(-50%)', width: 160, opacity: 0.05 }}>
                    <MandalaIcon size={160} primary="#059669" accent="#f59e0b" petal="#34d399" opacity={1} id="q-wm"/>
                  </div>

                  <div className="relative z-10 p-6 lg:p-8">
                    {/* Header row */}
                    <div className="flex items-center gap-3 mb-5">
                      <div className="rounded-xl flex items-center justify-center shrink-0"
                        style={{ width: 36, height: 36, background: 'linear-gradient(135deg, var(--color-emerald-600), var(--color-emerald-400))', boxShadow: '0 2px 8px rgba(5,150,105,0.30)' }}>
                        <span className="text-white font-bold text-sm">Q</span>
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--color-emerald-600)' }}>
                          Question
                        </p>
                        <p className="text-xs mt-0.5" style={{ color: 'var(--color-ink-muted)' }}>
                          As submitted to the scholar
                        </p>
                      </div>
                    </div>

                    {/* Question content */}
                    <div
                      className="rte-render"
                      style={{ color: 'var(--color-ink)', fontSize: '1rem', lineHeight: 1.8 }}
                      dangerouslySetInnerHTML={{ __html: fatwa.question }}
                    />
                  </div>
                </div>

                {/* Connector — Q to A */}
                <div className="flex items-center justify-center my-1" aria-hidden="true">
                  <div className="flex flex-col items-center gap-0.5">
                    <div className="w-px h-4" style={{ background: 'var(--color-emerald-200)' }}/>
                    <div className="rounded-full flex items-center justify-center"
                      style={{ width: 24, height: 24, background: 'var(--color-emerald-50)', border: '1px solid var(--color-emerald-200)' }}>
                      <MandalaIcon size={14} primary="#059669" accent="#f59e0b" petal="#34d399" opacity={0.6} id="qa-connector"/>
                    </div>
                    <div className="w-px h-4" style={{ background: 'var(--color-emerald-200)' }}/>
                  </div>
                </div>

                {/* ── ANSWER CARD ─────────────────────────────────────────── */}
                <div
                  className="relative rounded-2xl overflow-hidden"
                  style={{
                    background: 'white',
                    border:     '1px solid var(--color-mist-gray)',
                    boxShadow:  'var(--shadow-card)',
                  }}
                >
                  {/* Dark top bar */}
                  <div className="h-1 w-full" style={{ background: 'linear-gradient(90deg, var(--color-ink), var(--color-ink-secondary), transparent)' }}/>

                  {/* Faint gold mandala watermark */}
                  <div className="absolute pointer-events-none" aria-hidden="true"
                    style={{ right: '-8%', top: '50%', transform: 'translateY(-50%)', width: 200, opacity: 0.04 }}>
                    <MandalaIcon size={200} primary="#d97706" accent="#059669" petal="#fbbf24" opacity={1} id="a-wm"/>
                  </div>

                  <div className="relative z-10 p-6 lg:p-8">
                    {/* Header row */}
                    <div className="flex items-center gap-3 mb-5">
                      <div className="rounded-xl flex items-center justify-center shrink-0"
                        style={{ width: 36, height: 36, background: 'linear-gradient(135deg, var(--color-ink), var(--color-ink-secondary))', boxShadow: '0 2px 8px rgba(30,43,40,0.22)' }}>
                        <span className="text-white font-bold text-sm">A</span>
                      </div>
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--color-ink-secondary)' }}>
                          Answer
                        </p>
                        {fatwa.scholar && (
                          <p className="text-xs mt-0.5" style={{ color: 'var(--color-ink-muted)' }}>
                            By {fatwa.scholar}
                          </p>
                        )}
                      </div>
                      {/* Date pushed right */}
                      {fatwa.publishedAt && (
                        <time className="ml-auto text-xs" style={{ color: 'var(--color-ink-muted)' }}
                          dateTime={fatwa.publishedAt.toString()}>
                          {formatDate(fatwa.publishedAt)}
                        </time>
                      )}
                    </div>

                    {/* Answer content */}
                    <div
                      className="prose-islamic rte-render"
                      dangerouslySetInnerHTML={{ __html: fatwa.answer }}
                    />

                    {/* Scholar footer strip */}
                    {fatwa.scholar && (
                      <div
                        className="flex items-center gap-3 mt-8 pt-5 border-t"
                        style={{ borderColor: 'var(--color-mist-gray)' }}
                      >
                        <div className="rounded-full flex items-center justify-center shrink-0"
                          style={{ width: 34, height: 34, background: 'linear-gradient(135deg, var(--color-emerald-700), var(--color-emerald-500))' }}>
                          <span className="text-white font-semibold text-xs">{fatwa.scholar.charAt(0).toUpperCase()}</span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold" style={{ color: 'var(--color-ink)' }}>{fatwa.scholar}</p>
                          <p className="text-xs" style={{ color: 'var(--color-ink-muted)' }}>Scholar · Oushi Foundation</p>
                        </div>
                        {/* Verified badge */}
                        <span className="ml-auto badge badge-published">Verified</span>
                      </div>
                    )}
                  </div>
                </div>

                <GoldDivider/>

                {/* Share row */}
                <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border"
                  style={{ borderColor: 'var(--color-emerald-100)', background: 'var(--color-emerald-50)' }}>
                  <span className="text-sm font-medium" style={{ color: 'var(--color-emerald-700)' }}>
                    Share this ruling
                  </span>
                  <div className="flex gap-2">
                    {[{ label: 'Copy link', icon: '🔗' }, { label: 'WhatsApp', icon: '💬' }].map((s) => (
                      <button key={s.label} className="btn btn-secondary btn-sm" type="button" title={s.label}>
                        <span>{s.icon}</span>
                        <span className="hidden sm:inline">{s.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-6">
                  <Link href="/fatawa" className="btn btn-ghost btn-sm">← Back to Fatawa</Link>
                </div>
              </article>

              {/* ─── Sidebar ─── */}
              <aside className="hidden lg:block space-y-6 mt-0">
                <div className="sticky top-6 space-y-6">

                  {/* Decorative mandala panel */}
                  <div className="relative overflow-hidden rounded-2xl flex items-center justify-center"
                    style={{ height: 200, background: 'linear-gradient(145deg, var(--color-emerald-800) 0%, var(--color-ink) 100%)' }}>
                    <div className="absolute inset-0 pointer-events-none" style={{
                      background: `
                        radial-gradient(ellipse 70% 60% at 20% 35%, rgba(52,211,153,0.16) 0%, transparent 60%),
                        radial-gradient(ellipse 50% 65% at 82% 70%, rgba(245,158,11,0.10) 0%, transparent 60%)
                      `,
                    }}/>
                    <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: TILE_BG }}/>
                    <div style={{ width: 140, opacity: 0.72 }}>
                      <MandalaIcon size={140} primary="#34d399" accent="#fbbf24" petal="#6ee7b7" opacity={1} id="ftw-sidebar-m"/>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 p-3 text-center"
                      style={{ background: 'linear-gradient(to top, rgba(6,28,20,0.82), transparent)' }}>
                      <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--color-gold-400)', fontSize: '0.6rem' }}>
                        ✦ Oushi Foundation ✦
                      </p>
                      <p className="text-white opacity-75 mt-0.5" style={{ fontSize: '0.65rem' }}>Authentic Islamic Rulings</p>
                    </div>
                  </div>

                  {/* Scholar card */}
                  {fatwa.scholar && (
                    <div className="rounded-xl border p-4"
                      style={{ borderColor: 'var(--color-mist-gray)', background: 'white', boxShadow: 'var(--shadow-card)' }}>
                      <p className="text-xs font-semibold uppercase tracking-wider mb-3"
                        style={{ color: 'var(--color-ink-muted)', fontSize: '0.68rem', letterSpacing: '0.06em' }}>
                        Issued by
                      </p>
                      <div className="flex items-center gap-3">
                        <div className="rounded-full shrink-0 flex items-center justify-center"
                          style={{ width: 40, height: 40, background: 'linear-gradient(135deg, var(--color-emerald-700), var(--color-emerald-500))' }}>
                          <span className="text-white font-bold text-sm">{fatwa.scholar.charAt(0).toUpperCase()}</span>
                        </div>
                        <div>
                          <div className="font-semibold text-sm" style={{ color: 'var(--color-ink)' }}>{fatwa.scholar}</div>
                          {fatwa.publishedAt && (
                            <time className="text-xs" style={{ color: 'var(--color-ink-muted)' }}>
                              {formatDateShort(fatwa.publishedAt)}
                            </time>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Quick links */}
                  <div className="rounded-xl border p-4"
                    style={{ borderColor: 'var(--color-mist-gray)', background: 'white', boxShadow: 'var(--shadow-card)' }}>
                    <p className="text-xs font-semibold uppercase tracking-wider mb-3"
                      style={{ color: 'var(--color-ink-muted)', fontSize: '0.68rem', letterSpacing: '0.06em' }}>
                      Explore More
                    </p>
                    <div className="space-y-1">
                      {[
                        { href: '/fatawa',   label: 'All Fatawa'     },
                        { href: '/articles', label: 'Articles'       },
                        { href: '/books',    label: 'Free Books'     },
                        { href: '/services', label: 'Ask a Scholar'  },
                      ].map((link) => (
                        <Link key={link.href} href={link.href} className="sidebar-item"
                          style={{ borderRadius: 'var(--radius-md)', padding: '0.45rem 0.75rem' }}>
                          <span style={{ color: 'var(--color-gold-500)', fontSize: '0.6rem' }}>✦</span>
                          <span className="text-sm">{link.label}</span>
                        </Link>
                      ))}
                    </div>
                  </div>

                </div>
              </aside>

            </div>
          </div>
        </div>

        {/* ══ RELATED FATAWA ═════════════════════════════════════════════════ */}
        {related.length > 0 && (
          <section className="relative overflow-hidden" style={{ paddingTop: '3rem', paddingBottom: '3.5rem' }}>
            {/* Section bg */}
            <div className="absolute inset-0 pointer-events-none" style={{
              background: `
                radial-gradient(ellipse 60% 80% at 5%  50%, rgba(16,185,129,0.06) 0%, transparent 65%),
                radial-gradient(ellipse 50% 70% at 95% 48%, rgba(245,158,11,0.05) 0%, transparent 65%),
                linear-gradient(180deg, #f5faf6 0%, rgba(236,253,245,0.5) 40%, #f5faf6 100%)
              `,
            }}/>
            {/* Faint bg mandalas */}
            <div className="absolute pointer-events-none" aria-hidden="true"
              style={{ right: '-4%', top: '50%', transform: 'translateY(-50%)', width: 280, opacity: 0.08 }}>
              <MandalaIcon size={280} primary="#059669" accent="#f59e0b" petal="#34d399" opacity={1} id="ftw-rel-bg-r"/>
            </div>
            <div className="absolute pointer-events-none" aria-hidden="true"
              style={{ left: '-2%', bottom: '-5%', width: 160, opacity: 0.06 }}>
              <MandalaIcon size={160} primary="#047857" accent="#d97706" petal="#10b981" opacity={1} id="ftw-rel-bg-l"/>
            </div>

            <div className="page-container relative z-10">
              {/* Section header */}
              <div className="flex items-end justify-between mb-8">
                <div>
                  <div className="flex items-center gap-2 mb-1" aria-hidden="true">
                    <span className="h-px w-5 opacity-30" style={{ background: 'var(--color-emerald-600)' }}/>
                    <MandalaIcon size={16} primary="#059669" accent="#f59e0b" petal="#34d399" opacity={0.5} id="ftw-rel-hdr"/>
                    <span className="h-px w-5 opacity-30" style={{ background: 'var(--color-emerald-600)' }}/>
                  </div>
                  <h2 className="font-bold" style={{ fontSize: 'clamp(1.2rem, 3vw, 1.6rem)', color: 'var(--color-ink)' }}>
                    Related Fatawa
                  </h2>
                  <p className="text-sm mt-1" style={{ color: 'var(--color-ink-muted)' }}>
                    More rulings on similar topics
                  </p>
                </div>
                <Link href="/fatawa" className="btn btn-secondary btn-sm hidden sm:inline-flex">
                  All Fatawa →
                </Link>
              </div>

              {/* Cards grid */}
              <div className="content-grid">
                {related.map((f, i) => (
                  <RelatedFatwaCard key={f.id} fatwa={f} index={i}/>
                ))}
              </div>

              <div className="mt-6 text-center sm:hidden">
                <Link href="/fatawa" className="btn btn-secondary btn-sm">View All Fatawa</Link>
              </div>
            </div>
          </section>
        )}

        {/* ══ CTA BAND ══════════════════════════════════════════════════════════ */}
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
              <MandalaIcon size={200} primary="#34d399" accent="#fbbf24" petal="#6ee7b7" opacity={1} id="ftw-det-cta"/>
            </div>
            <div className="relative z-10">
              <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--color-gold-400)' }}>
                ✦ Guidance · Clarity · Practice ✦
              </p>
              <h2 className="font-bold text-white mb-2" style={{ fontSize: 'clamp(1.1rem, 2.5vw, 1.6rem)' }}>
                Have a question for a scholar?
              </h2>
              <p className="mb-6 text-sm leading-relaxed mx-auto max-w-sm" style={{ color: 'rgba(209,250,229,0.75)' }}>
                Submit your question or explore our Q&amp;A and articles.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link href="/services" className="btn btn-gold">Ask a Scholar</Link>
                <Link href="/qa"       className="btn btn-secondary btn-sm"
                  style={{ color: 'rgba(255,255,255,0.85)', borderColor: 'rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)' }}>
                  Browse Q&amp;A
                </Link>
              </div>
            </div>
          </section>
        </div>

      </div>
    </>
  )
}