// app/(public)/books/[slug]/page.tsx
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getBookBySlug, listBooks } from '@/lib/books'
import { Tag } from '@/components/ui'

export const revalidate = 3600
interface PageProps { params: Promise<{ slug: string }> }

function hasRTL(s: string): boolean {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(s)
}

function stripForMeta(html: string, maxLen = 160): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ').trim().slice(0, maxLen)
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
  const pt = (r: number, deg: number) => ({ x: c+r*Math.cos(deg*Math.PI/180), y: c+r*Math.sin(deg*Math.PI/180) })
  const petalPath = (oR: number, iR: number, hs: number, sd: number) => {
    const tip=pt(oR,sd), l=pt(iR,sd-hs), r2=pt(iR,sd+hs), cp1=pt(oR*.72,sd-hs*.55), cp2=pt(oR*.72,sd+hs*.55)
    return `M${l.x},${l.y} Q${cp1.x},${cp1.y} ${tip.x},${tip.y} Q${cp2.x},${cp2.y} ${r2.x},${r2.y}Z`
  }
  const uid = id.replace(/[^a-z0-9]/gi,'')
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" style={{opacity}} aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-wc`}   cx="50%" cy="50%" r="50%"><stop offset="0%"   stopColor={primary} stopOpacity=".20"/><stop offset="55%"  stopColor={petal}   stopOpacity=".08"/><stop offset="100%" stopColor={primary} stopOpacity="0"/></radialGradient>
        <radialGradient id={`${uid}-g`}    cx="50%" cy="50%" r="50%"><stop offset="0%"   stopColor={accent}  stopOpacity=".28"/><stop offset="65%"  stopColor={accent}  stopOpacity=".04"/><stop offset="100%" stopColor={accent}  stopOpacity="0"/></radialGradient>
        <radialGradient id={`${uid}-po`}   cx="50%" cy="25%" r="75%"><stop offset="0%"   stopColor={petal}   stopOpacity=".55"/><stop offset="100%" stopColor={primary} stopOpacity=".18"/></radialGradient>
        <radialGradient id={`${uid}-pi`}   cx="50%" cy="25%" r="75%"><stop offset="0%"   stopColor={accent}  stopOpacity=".45"/><stop offset="100%" stopColor={accent}  stopOpacity=".08"/></radialGradient>
        <filter id={`${uid}-s`}  x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation={size*.016}/></filter>
        <filter id={`${uid}-m`}  x="-35%" y="-35%" width="170%" height="170%"><feGaussianBlur stdDeviation={size*.030}/></filter>
      </defs>
      <ellipse cx={c*.80} cy={c*1.15} rx={size*.30} ry={size*.25} fill={primary} fillOpacity=".07" filter={`url(#${uid}-m)`}/>
      <ellipse cx={c*1.22} cy={c*.80} rx={size*.24} ry={size*.20} fill={accent}  fillOpacity=".06" filter={`url(#${uid}-m)`}/>
      <circle  cx={c} cy={c} r={c*.88} fill={`url(#${uid}-wc)`} filter={`url(#${uid}-s)`}/>
      {Array.from({length:folds},(_,i)=><path key={i} d={petalPath(c*.81,c*.50,10,i*30-90)}  fill={`url(#${uid}-po)`} filter={`url(#${uid}-s)`}/>)}
      <circle cx={c} cy={c} r={c*.74} stroke={primary} strokeWidth={size*.0025} strokeOpacity=".22"/>
      <circle cx={c} cy={c} r={c*.60} stroke={primary} strokeWidth={size*.0020} strokeOpacity=".16"/>
      <polygon points={Array.from({length:folds},(_,i)=>{const p=pt(c*.73,i*30-90);return`${p.x},${p.y}`}).join(' ')} stroke={primary} strokeWidth={size*.0025} strokeOpacity=".18" fill="none"/>
      {Array.from({length:folds},(_,i)=><path key={i} d={petalPath(c*.57,c*.33,8,i*30-75)} fill={`url(#${uid}-pi)`} filter={`url(#${uid}-s)`}/>)}
      <circle cx={c} cy={c} r={c*.48} stroke={accent}  strokeWidth={size*.0025} strokeOpacity=".20"/>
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

/* ─── Cover mandala (same as BookCard) ────────────────────────────────────── */
function CoverMandala({ variant = 0 }: { variant?: number }) {
  const palettes = [
    { bg1:'#064e3b', bg2:'#047857', p:'#34d399', a:'#fbbf24', pl:'#6ee7b7' },
    { bg1:'#134e4a', bg2:'#0f766e', p:'#2dd4bf', a:'#f59e0b', pl:'#5eead4' },
    { bg1:'#14532d', bg2:'#166534', p:'#4ade80', a:'#fcd34d', pl:'#86efac' },
    { bg1:'#1E2B28', bg2:'#065f46', p:'#10b981', a:'#d97706', pl:'#34d399' },
  ]
  const pal = palettes[variant % palettes.length]
  return (
    <div className="w-full h-full relative overflow-hidden flex items-center justify-center"
      style={{ background: `linear-gradient(160deg, ${pal.bg1} 0%, ${pal.bg2} 100%)` }}>
      <div className="absolute inset-0 pointer-events-none" style={{
        background: `
          radial-gradient(ellipse 70% 55% at 20% 30%, ${pal.p}2a 0%, transparent 65%),
          radial-gradient(ellipse 55% 65% at 80% 72%, ${pal.a}22 0%, transparent 65%)
        `,
      }}/>
      <div style={{ width: '72%', maxWidth: 180 }}>
        <MandalaIcon size={180} primary={pal.p} accent={pal.a} petal={pal.pl} opacity={0.88} id={`cover-det-${variant}`} />
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${pal.a}88, ${pal.p}55, transparent)` }}/>
    </div>
  )
}

/* ─── Related book card ───────────────────────────────────────────────────── */
function RelatedBookCard({ book, index }: { book: any; index: number }) {
  return (
    <Link href={`/books/${book.slug}`} className="group card card-compact flex gap-4 items-center p-4" style={{ textDecoration:'none' }}>
      {/* Small cover */}
      <div className="flex-shrink-0 rounded-lg overflow-hidden" style={{ width:56, height:72 }}>
        {book.coverImage
          ? <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
          : <CoverMandala variant={index} />
        }
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-sm leading-snug line-clamp-2 group-hover:text-emerald-700 transition-colors"
          style={{ color:'var(--color-ink)' }}>
          {book.title}
        </h3>
        {book.author && <p className="text-xs mt-0.5" style={{ color:'var(--color-ink-muted)' }}>{book.author}</p>}
        <span className="text-xs font-medium mt-1 inline-block" style={{ color:'var(--color-emerald-600)' }}>
          Download →
        </span>
      </div>
    </Link>
  )
}

/* ─── Metadata ────────────────────────────────────────────────────────────── */
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const book = await getBookBySlug(slug)
  if (!book) return {}
  const base = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://oushifoundation.com'
  return {
    title:       `${book.slug ?? book.title} — Oushi Foundation`,
    description: book.seoDesc ?? (book.description ? stripForMeta(book.description) : ''),
    alternates:  { canonical: `${base}/books/${slug}` },
    openGraph:   { title: book.seoTitle ?? book.title, images: book.coverImage ? [book.coverImage] : [] },
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   PAGE
───────────────────────────────────────────────────────────────────────────── */
export default async function BookDetailPage({ params }: PageProps) {
  const { slug } = await params
  const book = await getBookBySlug(slug)
  if (!book) notFound()

  const titleRTL = hasRTL(book.title)

  // Fetch related books from same category, fallback to recent
  const categorySlug = (book as any).categories?.[0]?.category?.slug
  const { books: relatedRaw } = await listBooks({ limit: '5', ...(categorySlug ? { category: categorySlug } : {}) })
  const related = (relatedRaw as any[]).filter((b) => b.id !== book.id).slice(0, 3)

  const jsonLd = {
    '@context':  'https://schema.org',
    '@type':     'Book',
    name:        book.title,
    author:      book.author ? { '@type': 'Person', name: book.author } : undefined,
    description: book.description ? stripForMeta(book.description, 500) : '',
    image:       book.coverImage,
    publisher:   { '@type': 'Organization', name: 'Oushi Foundation' },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div style={{ backgroundColor: '#f5faf6', backgroundImage: TILE_BG, minHeight: '100vh' }}>

        {/* ══ HERO ═══════════════════════════════════════════════════════════ */}
        <section className="relative overflow-hidden" style={{ paddingTop: '3.5rem', paddingBottom: '3rem' }}>
          {/* Watercolor washes — gold variant */}
          <div className="absolute inset-0 pointer-events-none" aria-hidden="true" style={{
            background: `
              radial-gradient(ellipse 70% 60% at 8%  45%,  rgba(16,185,129,0.10) 0%, transparent 65%),
              radial-gradient(ellipse 55% 60% at 92% 55%,  rgba(245,158,11,0.08) 0%, transparent 65%),
              linear-gradient(168deg, rgba(255,251,235,0.96) 0%, rgba(255,255,255,0.82) 50%, rgba(236,253,245,0.96) 100%)
            `,
          }}/>
          {/* Decorative mandala — right */}
          <div className="absolute pointer-events-none" aria-hidden="true" style={{
            right:'-5%', top:'50%', transform:'translateY(-50%)',
            width:'clamp(200px,26vw,360px)', opacity:0.30, filter:'blur(0.5px)',
          }}>
            <MandalaIcon size={360} primary="#d97706" accent="#059669" petal="#fbbf24" opacity={1} id="book-det-r"/>
          </div>
          {/* Small mandala — bottom left */}
          <div className="absolute pointer-events-none" aria-hidden="true"
            style={{ left:'-3%', bottom:'-20%', width:160, opacity:0.11, filter:'blur(1px)' }}>
            <MandalaIcon size={160} primary="#047857" accent="#b45309" petal="#10b981" opacity={1} id="book-det-l"/>
          </div>
          {/* Vignette */}
          <div className="absolute bottom-0 left-0 right-0 h-20 pointer-events-none"
            style={{ background:'linear-gradient(to bottom, transparent, #f5faf6)' }}/>

          <div className="page-container relative z-10">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-sm mb-6" style={{ color:'var(--color-ink-muted)' }}>
              <Link href="/"      className="hover:text-emerald-700 transition-colors">Home</Link>
              <span style={{ color:'var(--color-mist-gray)' }}>›</span>
              <Link href="/books" className="hover:text-emerald-700 transition-colors">Books</Link>
              <span style={{ color:'var(--color-mist-gray)' }}>›</span>
              <span className="truncate max-w-[200px]" style={{ color:'var(--color-emerald-600)' }}>{book.title}</span>
            </nav>
          </div>
        </section>

        {/* ══ BOOK DETAIL ════════════════════════════════════════════════════ */}
        <div className="page-container pb-12" style={{ marginTop:'-1.5rem' }}>
          <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] lg:grid-cols-[260px_1fr] gap-10 lg:gap-16">

            {/* Cover column */}
            <div className="shrink-0">
              <div className="sticky top-6">
                {/* Cover card */}
                <div className="relative rounded-2xl overflow-hidden shadow-card"
                  style={{ aspectRatio:'3/4', maxHeight:340 }}>
                  {book.coverImage
                    ? <Image src={book.coverImage} alt={book.title} fill className="object-cover" priority sizes="260px"/>
                    : <CoverMandala variant={0} />
                  }
                </div>

                {/* Download CTA */}
                <a href={book.pdfUrl} target="_blank" rel="noopener noreferrer"
                  className="btn btn-primary btn-lg w-full text-center mt-4">
                  Download PDF ↓
                </a>
                <Link href="/books" className="btn btn-ghost btn-sm w-full text-center mt-2">
                  ← Back to Books
                </Link>

                {/* Decorative mini-mandala panel beneath CTA */}
                <div className="relative rounded-xl overflow-hidden mt-4 flex items-center justify-center"
                  style={{ height:100, background:'linear-gradient(145deg, var(--color-emerald-800), var(--color-ink))' }}>
                  <div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage:TILE_BG }}/>
                  <div style={{ width:80, opacity:0.65 }}>
                    <MandalaIcon size={80} primary="#34d399" accent="#fbbf24" petal="#6ee7b7" opacity={1} id="book-side-m"/>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-2 text-center"
                    style={{ background:'linear-gradient(to top, rgba(6,28,20,0.75), transparent)' }}>
                    <p className="text-xs font-semibold uppercase tracking-widest" style={{ color:'var(--color-gold-400)', fontSize:'0.6rem' }}>
                      ✦ Oushi Foundation ✦
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Info column */}
            <div>
              {/* Categories */}
              {(book as any).categories?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {(book as any).categories.map(({ category }: any) => (
                    <Tag key={category.slug} label={category.name} href={`/books?category=${category.slug}`} />
                  ))}
                </div>
              )}

              {/* Arabic sub-label */}
              <div className="flex items-center gap-2 mb-2" aria-hidden="true">
                <span className="h-px w-6 opacity-25" style={{ background:'var(--color-gold-500)' }}/>
                <span style={{ fontFamily:'var(--font-arabic)', fontSize:'0.85rem', color:'var(--color-gold-600)', lineHeight:2 }}>كتاب</span>
                <span className="h-px w-6 opacity-25" style={{ background:'var(--color-gold-500)' }}/>
              </div>

              {/* Title */}
              <h1 className="font-bold mb-2"
                style={{
                  fontSize:   'clamp(1.6rem, 4vw, 2.5rem)',
                  color:      'var(--color-ink)',
                  letterSpacing:'-0.02em',
                  lineHeight: titleRTL ? 2.2 : 1.2,
                  fontFamily: titleRTL ? 'Jameel Noori Nastaleeq, Amiri, serif' : undefined,
                  direction:  titleRTL ? 'rtl' : undefined,
                } as React.CSSProperties}>
                {book.title}
              </h1>

              {book.author && (
                <p className="text-base mb-5" style={{ color:'var(--color-ink-muted)' }}>by {book.author}</p>
              )}

              {/* Gold ornament */}
              <div className="flex items-center gap-3 mb-6" aria-hidden="true">
                <span className="h-px w-10 opacity-20" style={{ background:'var(--color-gold-500)' }}/>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <circle cx="7" cy="7" r="2" fill="var(--color-gold-400)" fillOpacity="0.80"/>
                  <circle cx="7" cy="7" r="5.5" stroke="var(--color-gold-400)" strokeWidth="0.6" strokeOpacity="0.35"/>
                </svg>
                <span className="h-px w-10 opacity-20" style={{ background:'var(--color-gold-500)' }}/>
              </div>

              {/* Description */}
              {book.description && (
                <div className="rte-render mb-8" dangerouslySetInnerHTML={{ __html: book.description }}/>
              )}

              {/* Mobile download (shown below description on small screens) */}
              <div className="flex gap-3 md:hidden">
                <a href={book.pdfUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-lg flex-1 text-center">
                  Download PDF ↓
                </a>
              </div>

              {/* Related books — desktop inline */}
              {related.length > 0 && (
                <div className="mt-10">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="h-px w-5 opacity-25" style={{ background:'var(--color-emerald-500)' }}/>
                    <h2 className="text-sm font-semibold uppercase tracking-wider" style={{ color:'var(--color-ink-muted)', fontSize:'0.7rem' }}>
                      More Books
                    </h2>
                    <span className="h-px flex-1 opacity-25" style={{ background:'var(--color-emerald-500)' }}/>
                  </div>
                  <div className="space-y-3">
                    {related.map((b: any, i: number) => (
                      <RelatedBookCard key={b.id} book={b} index={i} />
                    ))}
                  </div>
                  <Link href="/books" className="btn btn-secondary btn-sm mt-4">
                    Browse all books →
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ══ CTA BAND ═══════════════════════════════════════════════════════ */}
        <div className="page-container pb-16">
          <section className="relative rounded-2xl overflow-hidden text-center"
            style={{ padding:'clamp(1.75rem, 4vw, 3rem)' }}>
            <div className="absolute inset-0"
              style={{ background:'linear-gradient(138deg, var(--color-emerald-800) 0%, var(--color-ink) 55%, #081612 100%)' }}/>
            <div className="absolute inset-0 pointer-events-none" style={{
              background:`
                radial-gradient(ellipse 55% 65% at 8%  50%, rgba(52,211,153,0.10) 0%, transparent 58%),
                radial-gradient(ellipse 45% 55% at 92% 42%, rgba(245,158,11,0.09) 0%, transparent 58%)
              `,
            }}/>
            <div className="absolute inset-0 opacity-[0.055] pointer-events-none" style={{ backgroundImage:TILE_BG }}/>
            <div className="absolute pointer-events-none" style={{ right:'-3%', top:'50%', transform:'translateY(-50%)', width:200, opacity:0.12 }}>
              <MandalaIcon size={200} primary="#fbbf24" accent="#34d399" petal="#fcd34d" opacity={1} id="book-cta"/>
            </div>
            <div className="relative z-10">
              <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color:'var(--color-gold-400)' }}>
                ✦ Read · Learn · Grow ✦
              </p>
              <h2 className="font-bold text-white mb-2" style={{ fontSize:'clamp(1.1rem, 2.5vw, 1.6rem)' }}>
                Explore More Islamic Knowledge
              </h2>
              <p className="mb-6 text-sm leading-relaxed mx-auto max-w-sm" style={{ color:'rgba(209,250,229,0.75)' }}>
                Articles, fatawa, and Q&amp;A — all freely accessible.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link href="/articles" className="btn btn-primary">Browse Articles</Link>
                <Link href="/fatawa"   className="btn btn-gold btn-sm">Fatawa</Link>
              </div>
            </div>
          </section>
        </div>

      </div>
    </>
  )
}