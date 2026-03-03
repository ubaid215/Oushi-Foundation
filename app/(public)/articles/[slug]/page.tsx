// app/articles/[slug]/page.tsx
// ─── Full article detail page with mandala art, related articles, and rich layout ───

import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getArticleBySlug, getRelatedArticles, listArticles } from '@/lib/articles'
import type { ArticleFull, ArticleSummary } from '@/types'

export const revalidate = 3600

/* ─────────────────────────────────────────────────────────────────────────────
   MANDALA ICON (self-contained — same as homepage)
───────────────────────────────────────────────────────────────────────────── */
function MandalaIcon({
  size = 400,
  primary = '#059669',
  accent = '#f59e0b',
  petal = '#34d399',
  opacity = 1,
  id = 'mandala',
}: {
  size?: number
  primary?: string
  accent?: string
  petal?: string
  opacity?: number
  id?: string
}) {
  const c = size / 2
  const folds = 12

  const pt = (r: number, deg: number) => ({
    x: c + r * Math.cos((deg * Math.PI) / 180),
    y: c + r * Math.sin((deg * Math.PI) / 180),
  })

  const petalPath = (outerR: number, innerR: number, halfSpan: number, startDeg: number) => {
    const tip = pt(outerR, startDeg)
    const l = pt(innerR, startDeg - halfSpan)
    const r2 = pt(innerR, startDeg + halfSpan)
    const cp1 = pt(outerR * 0.72, startDeg - halfSpan * 0.55)
    const cp2 = pt(outerR * 0.72, startDeg + halfSpan * 0.55)
    return `M${l.x},${l.y} Q${cp1.x},${cp1.y} ${tip.x},${tip.y} Q${cp2.x},${cp2.y} ${r2.x},${r2.y}Z`
  }

  const uid = id.replace(/[^a-z0-9]/gi, '')

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ opacity }}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${uid}-wc`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={primary} stopOpacity="0.20" />
          <stop offset="55%" stopColor={petal} stopOpacity="0.08" />
          <stop offset="100%" stopColor={primary} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-gold`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.28" />
          <stop offset="65%" stopColor={accent} stopOpacity="0.04" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-petal-out`} cx="50%" cy="25%" r="75%">
          <stop offset="0%" stopColor={petal} stopOpacity="0.55" />
          <stop offset="100%" stopColor={primary} stopOpacity="0.18" />
        </radialGradient>
        <radialGradient id={`${uid}-petal-in`} cx="50%" cy="25%" r="75%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.45" />
          <stop offset="100%" stopColor={accent} stopOpacity="0.08" />
        </radialGradient>
        <filter id={`${uid}-soft`} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation={size * 0.016} />
        </filter>
        <filter id={`${uid}-med`} x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation={size * 0.030} />
        </filter>
      </defs>

      <ellipse cx={c * 0.80} cy={c * 1.15} rx={size * 0.30} ry={size * 0.25} fill={primary} fillOpacity="0.07" filter={`url(#${uid}-med)`} />
      <ellipse cx={c * 1.22} cy={c * 0.80} rx={size * 0.24} ry={size * 0.20} fill={accent} fillOpacity="0.06" filter={`url(#${uid}-med)`} />
      <circle cx={c} cy={c} r={c * 0.88} fill={`url(#${uid}-wc)`} filter={`url(#${uid}-soft)`} />

      {Array.from({ length: folds }, (_, i) => (
        <path key={`po${i}`} d={petalPath(c * 0.81, c * 0.50, 10, i * (360 / folds) - 90)} fill={`url(#${uid}-petal-out)`} filter={`url(#${uid}-soft)`} />
      ))}

      <circle cx={c} cy={c} r={c * 0.74} stroke={primary} strokeWidth={size * 0.0025} strokeOpacity="0.22" />
      <circle cx={c} cy={c} r={c * 0.60} stroke={primary} strokeWidth={size * 0.0020} strokeOpacity="0.16" />

      <polygon
        points={Array.from({ length: folds }, (_, i) => { const p = pt(c * 0.73, i * (360 / folds) - 90); return `${p.x},${p.y}` }).join(' ')}
        stroke={primary} strokeWidth={size * 0.0025} strokeOpacity="0.18" fill="none"
      />

      {Array.from({ length: folds }, (_, i) => (
        <path key={`pm${i}`} d={petalPath(c * 0.57, c * 0.33, 8, i * (360 / folds) - 90 + 15)} fill={`url(#${uid}-petal-in)`} filter={`url(#${uid}-soft)`} />
      ))}

      <circle cx={c} cy={c} r={c * 0.48} stroke={accent} strokeWidth={size * 0.0025} strokeOpacity="0.20" />
      <polygon
        points={Array.from({ length: folds }, (_, i) => { const r2 = i % 2 === 0 ? c * 0.48 : c * 0.37; const p = pt(r2, i * (360 / folds) - 90); return `${p.x},${p.y}` }).join(' ')}
        stroke={primary} strokeWidth={size * 0.0022} strokeOpacity="0.20"
        fill={primary} fillOpacity="0.04"
      />

      <circle cx={c} cy={c} r={c * 0.35} fill={`url(#${uid}-gold)`} filter={`url(#${uid}-soft)`} />

      {Array.from({ length: 6 }, (_, i) => (
        <path key={`pi${i}`} d={petalPath(c * 0.33, c * 0.17, 14, i * 60 - 90)} fill={accent} fillOpacity="0.20" filter={`url(#${uid}-soft)`} />
      ))}

      <circle cx={c} cy={c} r={c * 0.29} stroke={accent} strokeWidth={size * 0.0025} strokeOpacity="0.28" />
      <circle cx={c} cy={c} r={c * 0.19} stroke={primary} strokeWidth={size * 0.0022} strokeOpacity="0.22" />
      <polygon
        points={Array.from({ length: 6 }, (_, i) => { const p = pt(c * 0.19, i * 60 - 90); return `${p.x},${p.y}` }).join(' ')}
        stroke={accent} strokeWidth={size * 0.0022} strokeOpacity="0.28"
        fill={accent} fillOpacity="0.07"
      />

      <circle cx={c} cy={c} r={c * 0.10} fill={primary} fillOpacity="0.22" filter={`url(#${uid}-soft)`} />
      <circle cx={c} cy={c} r={c * 0.048} fill={accent} fillOpacity="0.55" />

      {Array.from({ length: 24 }, (_, i) => {
        const deg = i * 15
        const p1 = pt(c * 0.11, deg)
        const p2 = pt(c * 0.30, deg)
        return <line key={`sp${i}`} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={primary} strokeWidth={size * 0.0012} strokeOpacity="0.15" />
      })}
    </svg>
  )
}

/* ─── Tile BG ─────────────────────────────────────────────────────────────── */
const TILE_BG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Cg transform='translate(40,40)' stroke='%2334d399' stroke-width='0.55' fill='none' opacity='0.11'%3E%3Cpolygon points='0,-22 15.6,-15.6 22,0 15.6,15.6 0,22 -15.6,15.6 -22,0 -15.6,-15.6'/%3E%3Crect x='-11' y='-11' width='22' height='22'/%3E%3Crect x='-11' y='-11' width='22' height='22' transform='rotate(45)'/%3E%3Cline x1='0' y1='-22' x2='0' y2='22'/%3E%3Cline x1='-22' y1='0' x2='22' y2='0'/%3E%3C/g%3E%3Ccircle cx='0' cy='0' r='1.1' fill='%23f59e0b' opacity='0.10'/%3E%3Ccircle cx='80' cy='80' r='1.1' fill='%23f59e0b' opacity='0.10'/%3E%3Ccircle cx='80' cy='0' r='1.1' fill='%23f59e0b' opacity='0.10'/%3E%3Ccircle cx='0' cy='80' r='1.1' fill='%23f59e0b' opacity='0.10'/%3E%3C/svg%3E")`

/* ─── Gold ornament divider ───────────────────────────────────────────────── */
function GoldDivider() {
  return (
    <div className="flex items-center justify-center gap-3 my-8" aria-hidden="true">
      <span className="h-px flex-1 max-w-24" style={{ background: 'linear-gradient(90deg, transparent, var(--color-gold-300))' }} />
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="10" cy="10" r="2.8" fill="var(--color-gold-400)" fillOpacity="0.80" />
        <circle cx="10" cy="10" r="7" stroke="var(--color-gold-400)" strokeWidth="0.7" strokeOpacity="0.35" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
          const rad = (a * Math.PI) / 180
          return (
            <line
              key={a}
              x1={10 + 4 * Math.cos(rad)} y1={10 + 4 * Math.sin(rad)}
              x2={10 + 8 * Math.cos(rad)} y2={10 + 8 * Math.sin(rad)}
              stroke="var(--color-gold-400)" strokeWidth="0.7" strokeOpacity="0.45"
            />
          )
        })}
      </svg>
      <span className="h-px flex-1 max-w-24" style={{ background: 'linear-gradient(90deg, var(--color-gold-300), transparent)' }} />
    </div>
  )
}

/* ─── Related Article Card ─────────────────────────────────────────────────── */
function RelatedArticleCard({ article, index }: { article: ArticleSummary; index: number }) {
  const mandalas = [
    { primary: '#059669', accent: '#f59e0b', petal: '#34d399' },
    { primary: '#0f766e', accent: '#d97706', petal: '#5eead4' },
    { primary: '#047857', accent: '#fbbf24', petal: '#6ee7b7' },
  ]
  const m = mandalas[index % mandalas.length]

  const categoryName = article.categories?.[0]?.category?.name ?? null

  return (
    <Link
      href={`/articles/${article.slug}`}
      className="group block card card-compact"
      style={{ textDecoration: 'none' }}
    >
      {/* Thumbnail with mandala */}
      <div
        className="relative overflow-hidden"
        style={{
          height: 160,
          background: `linear-gradient(145deg, var(--color-emerald-800) 0%, var(--color-ink) 100%)`,
        }}
      >
        {/* Watercolor washes */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `
              radial-gradient(ellipse 70% 60% at 15% 40%, ${m.primary}30 0%, transparent 60%),
              radial-gradient(ellipse 50% 65% at 85% 65%, ${m.accent}22 0%, transparent 60%)
            `,
          }}
        />
        {/* Tile pattern overlay */}
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: TILE_BG }} />
        {/* Mandala */}
        <div
          className="absolute pointer-events-none"
          style={{
            right: '-12%',
            top: '50%',
            transform: 'translateY(-50%)',
            width: 130,
            opacity: 0.45,
          }}
        >
          <MandalaIcon size={130} primary={m.primary} accent={m.accent} petal={m.petal} opacity={1} id={`rel-${index}`} />
        </div>
        {/* Small accent left */}
        <div
          className="absolute pointer-events-none"
          style={{ left: '-8%', bottom: '-10%', width: 80, opacity: 0.18 }}
        >
          <MandalaIcon size={80} primary={m.petal} accent={m.accent} petal={m.primary} opacity={1} id={`rel-sm-${index}`} />
        </div>
        {/* Category badge on thumbnail */}
        {categoryName && (
          <div className="absolute top-3 left-3">
            <span className="badge badge-published" style={{ fontSize: '0.65rem' }}>
              {categoryName}
            </span>
          </div>
        )}
      </div>

      <div className="card-body">
        <h3
          className="font-semibold leading-snug mb-1 group-hover:text-emerald-700 transition-colors line-clamp-2"
          style={{ fontSize: '0.9375rem', color: 'var(--color-ink)' }}
        >
          {article.title}
        </h3>
        {article.excerpt && (
          <p className="text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--color-ink-muted)' }}>
            {article.excerpt}
          </p>
        )}
        <div className="flex items-center gap-2 mt-3">
          <span className="text-xs font-medium" style={{ color: 'var(--color-emerald-600)' }}>
            Read article →
          </span>
        </div>
      </div>
    </Link>
  )
}

/* ─── Metadata ────────────────────────────────────────────────────────────── */
export async function generateMetadata({
  params,
}: {
  params: { slug: string }
}): Promise<Metadata> {
  const article = await getArticleBySlug(params.slug)
  if (!article) return { title: 'Article Not Found' }

  return {
    title: `${article.slug} — Oushi Foundation`,
    description: article.excerpt ?? undefined,
    alternates: { canonical: `/articles/${params.slug}` },
    openGraph: {
      type: 'article',
      title: article.title,
      description: article.excerpt ?? undefined,
    },
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   PAGE
───────────────────────────────────────────────────────────────────────────── */
export default async function ArticleSlugPage({
  params,
}: {
  params: { slug: string }
}) {
  // ── Fetch the article ──────────────────────────────────────────────────────
  const article = await getArticleBySlug(params.slug) as ArticleFull | null
  if (!article) notFound()

  // ── Derive category from join table ───────────────────────────────────────
  const primaryCategory = article.categories?.[0]?.category?.name ?? null
  const categoryIds: string[] = (article.categories ?? [])
    .map((c) => c.category?.id)
    .filter((id): id is string => Boolean(id))

  // ── Related articles — same-category via dedicated helper ──────────────────
  let related: ArticleSummary[] = []
  if (categoryIds.length > 0) {
    related = await getRelatedArticles(article.id, categoryIds, 3)
  }

  // ── Backfill with recent articles if < 3 same-category results ────────────
  if (related.length < 3) {
    const { articles: recent } = await listArticles({ limit: '8' })
    const seen = new Set([article.id, ...related.map((r) => r.id)])
    const backfill = (recent as ArticleSummary[])
      .filter((a) => !seen.has(a.id))
      .slice(0, 3 - related.length)
    related = [...related, ...backfill]
  }
  const finalRelated = related

  // ── Reading time — content field from ArticleFull ─────────────────────────
  const wordCount = article.content.replace(/<[^>]+>/g, '').split(/\s+/).filter(Boolean).length
  const readingMins = Math.max(1, Math.round(wordCount / 200))

  return (
    <div style={{ backgroundColor: '#f5faf6', backgroundImage: TILE_BG, minHeight: '100vh' }}>

      {/* ══ HERO BANNER ══════════════════════════════════════════════════════ */}
      <section
        className="relative overflow-hidden"
        style={{ paddingTop: '4.5rem', paddingBottom: '4rem' }}
      >
        {/* Layered watercolor washes */}
        <div
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
          style={{
            background: `
              radial-gradient(ellipse 75% 65% at 10% 40%,  rgba(16,185,129,0.12) 0%, transparent 65%),
              radial-gradient(ellipse 55% 70% at 90% 58%,  rgba(5,150,105,0.09)  0%, transparent 65%),
              radial-gradient(ellipse 50% 45% at 55% 10%,  rgba(245,158,11,0.06) 0%, transparent 60%),
              linear-gradient(168deg, rgba(236,253,245,0.97) 0%, rgba(255,255,255,0.82) 50%, rgba(240,253,244,0.96) 100%)
            `,
          }}
        />

        {/* Large mandala — right */}
        <div
          className="absolute pointer-events-none"
          aria-hidden="true"
          style={{
            right: '-6%',
            top: '50%',
            transform: 'translateY(-50%)',
            width: 'clamp(260px, 36vw, 480px)',
            opacity: 0.38,
            filter: 'blur(0.5px)',
          }}
        >
          <MandalaIcon size={480} primary="#059669" accent="#f59e0b" petal="#34d399" opacity={1} id="art-hero-r" />
        </div>

        {/* Small mandala — bottom left */}
        <div
          className="absolute pointer-events-none"
          aria-hidden="true"
          style={{ left: '-3%', bottom: '-14%', width: 'clamp(120px, 15vw, 220px)', opacity: 0.15, filter: 'blur(1px)' }}
        >
          <MandalaIcon size={220} primary="#047857" accent="#d97706" petal="#10b981" opacity={1} id="art-hero-l" />
        </div>

        {/* Vignette */}
        <div
          className="absolute bottom-0 left-0 right-0 h-24 pointer-events-none"
          aria-hidden="true"
          style={{ background: 'linear-gradient(to bottom, transparent, #f5faf6)' }}
        />

        <div className="page-container relative z-10">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 mb-6 text-sm" style={{ color: 'var(--color-ink-muted)' }}>
            <Link href="/" className="hover:text-emerald-700 transition-colors">Home</Link>
            <span style={{ color: 'var(--color-mist-gray)' }}>›</span>
            <Link href="/articles" className="hover:text-emerald-700 transition-colors">Articles</Link>
            {primaryCategory && (
              <>
                <span style={{ color: 'var(--color-mist-gray)' }}>›</span>
                <span style={{ color: 'var(--color-emerald-600)' }}>{primaryCategory}</span>
              </>
            )}
          </nav>

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-3 mb-5">
            {primaryCategory && (
              <span className="badge badge-published">{primaryCategory}</span>
            )}
            {article.publishedAt && (
              <span className="text-xs" style={{ color: 'var(--color-ink-muted)' }}>
                {new Date(article.publishedAt).toLocaleDateString('en-US', {
                  year: 'numeric', month: 'long', day: 'numeric',
                })}
              </span>
            )}
            <span className="text-xs" style={{ color: 'var(--color-ink-muted)' }}>
              {readingMins} min read
            </span>
          </div>

          {/* Title */}
          <h1
            className="font-bold leading-tight mb-5"
            style={{
              fontSize: 'clamp(1.75rem, 4.5vw, 3rem)',
              color: 'var(--color-ink)',
              letterSpacing: '-0.02em',
              maxWidth: '18ch',
            }}
          >
            {article.title}
          </h1>

          {/* Excerpt */}
          {article.excerpt && (
            <p
              className="leading-relaxed mb-6"
              style={{
                maxWidth: '55ch',
                fontSize: 'clamp(0.95rem, 1.5vw, 1.1rem)',
                color: 'var(--color-ink-muted)',
              }}
            >
              {article.excerpt}
            </p>
          )}
        </div>
      </section>

      {/* ══ ARTICLE BODY ═════════════════════════════════════════════════════ */}
      <section className="page-container pb-12">
        <div className="relative" style={{ maxWidth: 1100, margin: '0 auto' }}>

          {/* Two-column: body + sidebar */}
          <div className="lg:grid lg:gap-12" style={{ gridTemplateColumns: '1fr 320px' }}>

            {/* ─── Body ─────────────────────────────────────────────────── */}
            <article>
              {/* Decorative opening line */}
              <div className="flex items-center gap-3 mb-8" aria-hidden="true">
                <div className="h-px flex-1" style={{ background: 'linear-gradient(90deg, var(--color-emerald-300), transparent)', opacity: 0.45 }} />
                <MandalaIcon size={24} primary="#059669" accent="#f59e0b" petal="#34d399" opacity={0.6} id="art-inline-top" />
                <div className="h-px w-8" style={{ background: 'var(--color-emerald-200)', opacity: 0.45 }} />
              </div>

              {/* Content — uses article.content (the actual Prisma field) */}
              <div
                className="rte-render"
                dangerouslySetInnerHTML={{ __html: article.content }}
              />

              {/* Closing ornament */}
              <GoldDivider />

              {/* Share row */}
              <div
                className="flex flex-wrap items-center justify-between gap-4 mt-10 p-4 rounded-xl border"
                style={{ borderColor: 'var(--color-emerald-100)', background: 'var(--color-emerald-50)' }}
              >
                <span className="text-sm font-medium" style={{ color: 'var(--color-emerald-700)' }}>
                  Share this article
                </span>
                <div className="flex gap-2">
                  {[
                    { label: 'Copy link', icon: '🔗' },
                    { label: 'WhatsApp', icon: '💬' },
                    { label: 'Twitter/X', icon: '𝕏' },
                  ].map((s) => (
                    <button
                      key={s.label}
                      className="btn btn-secondary btn-sm"
                      aria-label={s.label}
                      title={s.label}
                      type="button"
                    >
                      <span>{s.icon}</span>
                      <span className="hidden sm:inline">{s.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </article>

            {/* ─── Sidebar ──────────────────────────────────────────────── */}
            <aside className="hidden lg:block space-y-6 mt-0">

              {/* Sticky wrapper */}
              <div className="sticky top-6 space-y-6">

                {/* Decorative mandala panel */}
                <div
                  className="relative overflow-hidden rounded-2xl flex items-center justify-center"
                  style={{
                    height: 220,
                    background: 'linear-gradient(145deg, var(--color-emerald-800) 0%, var(--color-ink) 100%)',
                  }}
                >
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: `
                        radial-gradient(ellipse 70% 60% at 20% 35%, rgba(52,211,153,0.18) 0%, transparent 60%),
                        radial-gradient(ellipse 50% 65% at 82% 70%, rgba(245,158,11,0.12) 0%, transparent 60%)
                      `,
                    }}
                  />
                  <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: TILE_BG }} />
                  <div style={{ width: 160, opacity: 0.75 }}>
                    <MandalaIcon size={160} primary="#34d399" accent="#fbbf24" petal="#6ee7b7" opacity={1} id="sidebar-m" />
                  </div>
                  <div
                    className="absolute bottom-0 left-0 right-0 p-4 text-center"
                    style={{ background: 'linear-gradient(to top, rgba(6,28,20,0.82), transparent)' }}
                  >
                    <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--color-gold-400)' }}>
                      ✦ Oushi Foundation ✦
                    </p>
                    <p className="text-white text-xs mt-1 opacity-80">Authentic Islamic Knowledge</p>
                  </div>
                </div>

                {/* Categories */}
                {article.categories && article.categories.length > 0 && (
                  <div
                    className="rounded-xl border p-5"
                    style={{ borderColor: 'var(--color-mist-gray)', background: 'white', boxShadow: 'var(--shadow-card)' }}
                  >
                    <h4 className="text-sm font-semibold mb-3" style={{ color: 'var(--color-ink-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.7rem' }}>
                      Categories
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {article.categories.map((c) => (
                        <Link
                          key={c.category.slug}
                          href={`/articles?category=${c.category.slug}`}
                          className="badge badge-published"
                        >
                          {c.category.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quick links */}
                <div
                  className="rounded-xl border p-5"
                  style={{ borderColor: 'var(--color-mist-gray)', background: 'white', boxShadow: 'var(--shadow-card)' }}
                >
                  <h4 className="text-sm font-semibold mb-3" style={{ color: 'var(--color-ink-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.7rem' }}>
                    Explore More
                  </h4>
                  <div className="space-y-1">
                    {[
                      { href: '/fatawa', label: 'Browse Fatawa' },
                      { href: '/books', label: 'Free Books' },
                      { href: '/qa', label: 'Q&A' },
                      { href: '/services', label: 'Learn with Scholars' },
                    ].map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="sidebar-item"
                        style={{ borderRadius: 'var(--radius-md)', padding: '0.5rem 0.75rem' }}
                      >
                        <span className="text-xs" style={{ color: 'var(--color-gold-500)' }}>✦</span>
                        <span className="text-sm">{link.label}</span>
                      </Link>
                    ))}
                  </div>
                </div>

              </div>
            </aside>

          </div>
        </div>
      </section>

      {/* ══ RELATED ARTICLES ═════════════════════════════════════════════════ */}
      {finalRelated.length > 0 && (
        <section
          className="relative overflow-hidden"
          style={{ paddingTop: '3.5rem', paddingBottom: '4rem' }}
        >
          {/* Section bg */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `
                radial-gradient(ellipse 60% 80% at 5%  50%, rgba(16,185,129,0.07) 0%, transparent 65%),
                radial-gradient(ellipse 50% 70% at 95% 48%, rgba(245,158,11,0.05)  0%, transparent 65%),
                linear-gradient(180deg, #f5faf6 0%, rgba(236,253,245,0.6) 40%, #f5faf6 100%)
              `,
            }}
          />
          {/* Large faint mandala right */}
          <div
            className="absolute pointer-events-none"
            aria-hidden="true"
            style={{ right: '-4%', top: '50%', transform: 'translateY(-50%)', width: 320, opacity: 0.09, filter: 'blur(1px)' }}
          >
            <MandalaIcon size={320} primary="#059669" accent="#f59e0b" petal="#34d399" opacity={1} id="rel-bg-r" />
          </div>
          {/* Small faint mandala left */}
          <div
            className="absolute pointer-events-none"
            aria-hidden="true"
            style={{ left: '-2%', bottom: '-5%', width: 180, opacity: 0.07, filter: 'blur(1.5px)' }}
          >
            <MandalaIcon size={180} primary="#047857" accent="#d97706" petal="#10b981" opacity={1} id="rel-bg-l" />
          </div>

          <div className="page-container relative z-10">
            {/* Section header */}
            <div className="flex items-center gap-4 mb-8">
              <div>
                <div className="flex items-center gap-2 mb-1" aria-hidden="true">
                  <span className="h-px w-6 opacity-30" style={{ background: 'var(--color-emerald-600)' }} />
                  <MandalaIcon size={16} primary="#059669" accent="#f59e0b" petal="#34d399" opacity={0.55} id="rel-hdr" />
                  <span className="h-px w-6 opacity-30" style={{ background: 'var(--color-emerald-600)' }} />
                </div>
                <h2
                  className="font-bold"
                  style={{ fontSize: 'clamp(1.25rem, 3vw, 1.75rem)', color: 'var(--color-ink)' }}
                >
                  Related Articles
                </h2>
                <p className="text-sm mt-1" style={{ color: 'var(--color-ink-muted)' }}>
                  Continue exploring Islamic knowledge
                </p>
              </div>
              <div className="ml-auto hidden sm:block">
                <Link href="/articles" className="btn btn-secondary btn-sm">
                  All Articles →
                </Link>
              </div>
            </div>

            {/* Cards grid */}
            <div className="content-grid">
              {finalRelated.map((a, i) => (
                <RelatedArticleCard key={a.id} article={a} index={i} />
              ))}
            </div>

            {/* Mobile all-articles link */}
            <div className="mt-8 text-center sm:hidden">
              <Link href="/articles" className="btn btn-secondary">
                View All Articles
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ══ CTA BANNER ═══════════════════════════════════════════════════════ */}
      <div className="page-container pb-16">
        <section
          className="relative rounded-2xl overflow-hidden"
          style={{ padding: 'clamp(2rem, 5vw, 3.5rem)' }}
        >
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(138deg, var(--color-emerald-800) 0%, var(--color-ink) 55%, #081612 100%)' }}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `
                radial-gradient(ellipse 55% 65% at 8%  50%, rgba(52,211,153,0.11) 0%, transparent 58%),
                radial-gradient(ellipse 45% 55% at 92% 42%, rgba(245,158,11,0.08) 0%, transparent 58%)
              `,
            }}
          />
          <div className="absolute inset-0 opacity-[0.055] pointer-events-none" style={{ backgroundImage: TILE_BG }} />
          <div className="absolute pointer-events-none" style={{ right: '-3%', top: '50%', transform: 'translateY(-50%)', width: 220, opacity: 0.12 }}>
            <MandalaIcon size={220} primary="#34d399" accent="#fbbf24" petal="#6ee7b7" opacity={1} id="cta-art" />
          </div>
          <div className="relative z-10 text-center">
            <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--color-gold-400)' }}>
              ✦ Scholarship · Guidance · Learning ✦
            </p>
            <h2 className="font-bold text-white mb-3" style={{ fontSize: 'clamp(1.3rem, 3vw, 2rem)' }}>
              Learn with Qualified Scholars
            </h2>
            <p className="mb-7 max-w-md mx-auto text-sm leading-relaxed" style={{ color: 'rgba(209,250,229,0.78)' }}>
              Courses, consultations, and Quran classes — rooted in authentic scholarship.
            </p>
            <Link href="/services" className="btn btn-gold btn-lg">
              Explore Services
            </Link>
          </div>
        </section>
      </div>

    </div>
  )
}