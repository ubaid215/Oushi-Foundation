// components/content/BookCard.tsx
import Link from 'next/link'
import Image from 'next/image'
import { Tag } from '@/components/ui'

interface BookSummary {
  id:          string
  title:       string
  slug:        string
  author:      string | null
  description: string | null  // rich HTML from RTE
  pdfUrl:      string
  coverImage:  string | null
  categories:  Array<{ category: { name: string; slug: string } }>
}

interface BookCardProps {
  book:           BookSummary
  priority?:      boolean
  mandalaVariant?: number
}

function hasRTL(s: string): boolean {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(s)
}

function stripPreview(html: string | null, maxLen = 90): { text: string; isRTL: boolean } {
  if (!html) return { text: '', isRTL: false }
  const text = html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ').trim()
  return {
    text:  text.length > maxLen ? text.slice(0, maxLen).trimEnd() + '\u2026' : text,
    isRTL: hasRTL(text),
  }
}

/* ─── Inline mini-mandala SVG (no external deps) ─────────────────────────── */
function CoverMandala({ variant = 0, id = 'bk' }: { variant?: number; id?: string }) {
  const palettes = [
    { bg1: '#064e3b', bg2: '#047857', p: '#34d399', a: '#fbbf24', pl: '#6ee7b7' },
    { bg1: '#134e4a', bg2: '#0f766e', p: '#2dd4bf', a: '#f59e0b', pl: '#5eead4' },
    { bg1: '#14532d', bg2: '#166534', p: '#4ade80', a: '#fcd34d', pl: '#86efac' },
    { bg1: '#1E2B28', bg2: '#065f46', p: '#10b981', a: '#d97706', pl: '#34d399' },
  ]
  const pal  = palettes[variant % palettes.length]
  const size = 200
  const c    = size / 2
  const uid  = `${id}${variant}`.replace(/[^a-z0-9]/gi, '')

  const pt = (r: number, deg: number) => ({
    x: c + r * Math.cos((deg * Math.PI) / 180),
    y: c + r * Math.sin((deg * Math.PI) / 180),
  })
  const petalPath = (outerR: number, innerR: number, halfSpan: number, startDeg: number) => {
    const tip = pt(outerR, startDeg)
    const l   = pt(innerR, startDeg - halfSpan)
    const r2  = pt(innerR, startDeg + halfSpan)
    const cp1 = pt(outerR * 0.72, startDeg - halfSpan * 0.55)
    const cp2 = pt(outerR * 0.72, startDeg + halfSpan * 0.55)
    return `M${l.x},${l.y} Q${cp1.x},${cp1.y} ${tip.x},${tip.y} Q${cp2.x},${cp2.y} ${r2.x},${r2.y}Z`
  }

  return (
    <div
      className="w-full h-full relative overflow-hidden flex items-center justify-center"
      style={{ background: `linear-gradient(160deg, ${pal.bg1} 0%, ${pal.bg2} 100%)` }}
    >
      {/* Watercolor blobs */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: `
          radial-gradient(ellipse 70% 55% at 20% 30%, ${pal.p}2a 0%, transparent 65%),
          radial-gradient(ellipse 55% 65% at 80% 72%, ${pal.a}22 0%, transparent 65%),
          radial-gradient(ellipse 45% 40% at 60% 10%, ${pal.pl}18 0%, transparent 55%)
        `,
      }} />

      {/* SVG mandala */}
      <svg
        width={size} height={size}
        viewBox={`0 0 ${size} ${size}`}
        fill="none"
        style={{ position: 'relative', zIndex: 1, width: '82%', maxWidth: 160, opacity: 0.88 }}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`${uid}-po`} cx="50%" cy="25%" r="75%">
            <stop offset="0%"   stopColor={pal.pl} stopOpacity="0.55" />
            <stop offset="100%" stopColor={pal.p}  stopOpacity="0.18" />
          </radialGradient>
          <radialGradient id={`${uid}-pi`} cx="50%" cy="25%" r="75%">
            <stop offset="0%"   stopColor={pal.a}  stopOpacity="0.45" />
            <stop offset="100%" stopColor={pal.a}  stopOpacity="0.08" />
          </radialGradient>
          <filter id={`${uid}-bl`} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="3.2" />
          </filter>
        </defs>

        {/* Outer petals — 12 fold */}
        {Array.from({length:12},(_,i)=>(
          <path key={i} d={petalPath(c*.81,c*.50,10,i*30-90)} fill={`url(#${uid}-po)`} filter={`url(#${uid}-bl)`} />
        ))}
        <circle cx={c} cy={c} r={c*.74} stroke={pal.p} strokeWidth="0.5" strokeOpacity="0.28" />
        <circle cx={c} cy={c} r={c*.60} stroke={pal.p} strokeWidth="0.4" strokeOpacity="0.20" />

        {/* Mid petals — offset */}
        {Array.from({length:12},(_,i)=>(
          <path key={i} d={petalPath(c*.57,c*.33,8,i*30-75)} fill={`url(#${uid}-pi)`} filter={`url(#${uid}-bl)`} />
        ))}
        <circle cx={c} cy={c} r={c*.48} stroke={pal.a} strokeWidth="0.5" strokeOpacity="0.25" />

        {/* Inner 6-fold petals */}
        {Array.from({length:6},(_,i)=>(
          <path key={i} d={petalPath(c*.33,c*.17,14,i*60-90)} fill={pal.a} fillOpacity="0.22" filter={`url(#${uid}-bl)`} />
        ))}
        <circle cx={c} cy={c} r={c*.29} stroke={pal.a}  strokeWidth="0.5" strokeOpacity="0.32" />
        <circle cx={c} cy={c} r={c*.19} stroke={pal.p}  strokeWidth="0.4" strokeOpacity="0.25" />

        {/* Centre */}
        <circle cx={c} cy={c} r={c*.10} fill={pal.p} fillOpacity="0.25" filter={`url(#${uid}-bl)`} />
        <circle cx={c} cy={c} r={c*.048} fill={pal.a} fillOpacity="0.65" />
      </svg>

      {/* Bottom shimmer */}
      <div className="absolute bottom-0 left-0 right-0 h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${pal.a}88, ${pal.p}55, transparent)` }} />
    </div>
  )
}

export function BookCard({ book, priority = false, mandalaVariant = 0 }: BookCardProps) {
  const titleRTL                 = hasRTL(book.title)
  const { text, isRTL: descRTL } = stripPreview(book.description, 60)

  return (
    <article className="card group flex flex-col overflow-hidden" style={{ maxWidth: 180 }}>

      {/* Cover — compact portrait */}
      <Link
        href={`/books/${book.slug}`}
        className="block flex-shrink-0 overflow-hidden"
        tabIndex={-1}
        aria-hidden="true"
      >
        <div className="relative w-full overflow-hidden" style={{ aspectRatio: '3/4', maxHeight: 140 }}>
          {book.coverImage ? (
            <Image
              src={book.coverImage}
              alt={book.title}
              fill
              priority={priority}
              sizes="180px"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <CoverMandala variant={mandalaVariant} id={`bk-${book.id.slice(-4)}`} />
          )}
        </div>
      </Link>

      {/* Info */}
      <div className="flex flex-col flex-1 gap-1" style={{ padding: '0.625rem 0.75rem' }}>
        {book.categories.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {book.categories.slice(0, 1).map(({ category }) => (
              <Tag key={category.slug} label={category.name} href={`/books?category=${category.slug}`} />
            ))}
          </div>
        )}

        <h2 className="font-semibold leading-snug line-clamp-2" style={{ fontSize: '0.78rem' }}>
          <Link
            href={`/books/${book.slug}`}
            className="hover:text-emerald-700 transition-colors"
            style={{
              color:      'var(--color-ink)',
              fontFamily: titleRTL ? 'Jameel Noori Nastaleeq, Amiri, serif' : undefined,
              lineHeight: titleRTL ? 2.0 : 1.3,
              direction:  titleRTL ? 'rtl' : undefined,
              display:    'block',
            } as React.CSSProperties}
          >
            {book.title}
          </Link>
        </h2>

        {book.author && (
          <p className="truncate" style={{ fontSize: '0.7rem', color: 'var(--color-ink-muted)' }}>
            {book.author}
          </p>
        )}

        {text && (
          <p
            className="line-clamp-2 flex-1"
            style={{
              fontSize:   '0.7rem',
              lineHeight: descRTL ? 2.0 : 1.5,
              color:      'var(--color-ink-muted)',
              fontFamily: descRTL ? 'Jameel Noori Nastaleeq, Amiri, serif' : undefined,
              direction:  descRTL ? 'rtl' : undefined,
              textAlign:  descRTL ? 'right' : undefined,
            } as React.CSSProperties}
          >
            {text}
          </p>
        )}

        <Link
          href={`/books/${book.slug}`}
          className="btn btn-primary mt-auto w-full text-center"
          style={{ fontSize: '0.7rem', padding: '0.3rem 0.5rem', marginTop: '0.375rem' }}
        >
          Download PDF
        </Link>
      </div>
    </article>
  )
}

export function BookCardSkeleton() {
  return (
    <div className="card flex flex-col overflow-hidden" style={{ maxWidth: 180 }}>
      <div className="skeleton w-full" style={{ aspectRatio: '3/4', maxHeight: 140 }} />
      <div className="flex flex-col gap-1.5" style={{ padding: '0.625rem 0.75rem' }}>
        <div className="skeleton h-3 w-12 rounded-full" />
        <div className="skeleton h-3 w-full rounded" />
        <div className="skeleton h-3 w-3/4 rounded" />
        <div className="skeleton h-6 w-full rounded-md mt-1" />
      </div>
    </div>
  )
}