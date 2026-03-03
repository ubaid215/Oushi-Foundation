// components/content/BookShopCard.tsx
import Link from 'next/link'
import Image from 'next/image'

interface BookShopSummary {
  id:          string
  title:       string
  slug:        string
  author:      string | null
  description: string | null
  price:       number | string
  coverImage:  string | null
  inStock:     boolean
}

interface BookShopCardProps {
  item:             BookShopSummary
  priority?:        boolean
  mandalaVariant?:  0 | 1 | 2 | 3
}

function hasRTL(s: string): boolean {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(s)
}

function stripPreview(html: string | null, maxLen = 70): string {
  if (!html) return ''
  const text = html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ').trim()
  return text.length > maxLen ? text.slice(0, maxLen).trimEnd() + '\u2026' : text
}

/* ─── CoverMandala fallback ─────────────────────────────────────────────── */
const PALETTES = [
  { bg: '#064e3b', primary: '#34d399', accent: '#fbbf24', petal: '#6ee7b7' },
  { bg: '#1c1917', primary: '#d97706', accent: '#059669', petal: '#fcd34d' },
  { bg: '#0c4a6e', primary: '#38bdf8', accent: '#f59e0b', petal: '#7dd3fc' },
  { bg: '#3b0764', primary: '#a78bfa', accent: '#34d399', petal: '#c4b5fd' },
]

function CoverMandala({ variant = 0, title }: { variant?: number; title: string }) {
  const pal = PALETTES[variant % 4]
  const size = 120, c = size / 2, folds = 12
  const uid = `bsc-${variant}-${title.slice(0,4).replace(/[^a-z0-9]/gi,'x')}`
  const pt  = (r: number, d: number) => ({ x: c + r * Math.cos(d * Math.PI / 180), y: c + r * Math.sin(d * Math.PI / 180) })
  const pp  = (oR: number, iR: number, hs: number, sd: number) => {
    const tip = pt(oR, sd), l = pt(iR, sd - hs), r2 = pt(iR, sd + hs)
    const cp1 = pt(oR * .72, sd - hs * .55), cp2 = pt(oR * .72, sd + hs * .55)
    return `M${l.x},${l.y} Q${cp1.x},${cp1.y} ${tip.x},${tip.y} Q${cp2.x},${cp2.y} ${r2.x},${r2.y}Z`
  }
  return (
    <div className="w-full h-full flex items-center justify-center" style={{ background: pal.bg }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-po`} cx="50%" cy="25%" r="75%"><stop offset="0%" stopColor={pal.petal} stopOpacity=".60"/><stop offset="100%" stopColor={pal.primary} stopOpacity=".20"/></radialGradient>
          <radialGradient id={`${uid}-pi`} cx="50%" cy="25%" r="75%"><stop offset="0%" stopColor={pal.accent} stopOpacity=".50"/><stop offset="100%" stopColor={pal.accent} stopOpacity=".10"/></radialGradient>
          <radialGradient id={`${uid}-cg`} cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor={pal.accent} stopOpacity=".30"/><stop offset="100%" stopColor={pal.accent} stopOpacity="0"/></radialGradient>
          <filter id={`${uid}-s`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.4"/></filter>
        </defs>
        {Array.from({length:folds},(_,i)=><path key={i} d={pp(c*.82,c*.50,10,i*30-90)} fill={`url(#${uid}-po)`} filter={`url(#${uid}-s)`}/>)}
        <circle cx={c} cy={c} r={c*.74} stroke={pal.primary} strokeWidth="0.8" strokeOpacity=".28"/>
        <circle cx={c} cy={c} r={c*.60} stroke={pal.primary} strokeWidth="0.6" strokeOpacity=".18"/>
        <polygon points={Array.from({length:folds},(_,i)=>{const p=pt(c*.73,i*30-90);return`${p.x},${p.y}`}).join(' ')} stroke={pal.primary} strokeWidth="0.7" strokeOpacity=".20" fill="none"/>
        {Array.from({length:folds},(_,i)=><path key={i} d={pp(c*.57,c*.32,8,i*30-75)} fill={`url(#${uid}-pi)`} filter={`url(#${uid}-s)`}/>)}
        <circle cx={c} cy={c} r={c*.48} stroke={pal.accent} strokeWidth="0.7" strokeOpacity=".25"/>
        <circle cx={c} cy={c} r={c*.35} fill={`url(#${uid}-cg)`} filter={`url(#${uid}-s)`}/>
        {Array.from({length:6},(_,i)=>{
          const ang = i*60-90, p1=pt(c*.14,ang), p2=pt(c*.32,ang)
          return <line key={i} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={pal.accent} strokeWidth="0.7" strokeOpacity=".40"/>
        })}
        <circle cx={c} cy={c} r={c*.12} fill={pal.primary} fillOpacity=".25" filter={`url(#${uid}-s)`}/>
        <circle cx={c} cy={c} r={c*.046} fill={pal.accent} fillOpacity=".70"/>
      </svg>
    </div>
  )
}

/* ─── Card ──────────────────────────────────────────────────────────────── */
export function BookShopCard({ item, priority = false, mandalaVariant = 0 }: BookShopCardProps) {
  const titleRTL = hasRTL(item.title)
  const preview  = stripPreview(item.description, 60)
  const descRTL  = hasRTL(preview)

  return (
    <article
      className="card group flex flex-col h-full"
      style={{ maxWidth: 190 }}
    >
      {/* Cover */}
      <Link href={`/bookshop/${item.slug}`} className="block overflow-hidden shrink-0" tabIndex={-1} aria-hidden="true">
        <div className="relative w-full overflow-hidden" style={{ aspectRatio: '3/4', maxHeight: 145 }}>
          {item.coverImage ? (
            <Image
              src={item.coverImage} alt={item.title} fill priority={priority}
              sizes="(max-width:640px) 45vw, 180px"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <CoverMandala variant={mandalaVariant} title={item.title}/>
          )}
          {/* In-stock badge overlay */}
          {!item.inStock && (
            <div className="absolute inset-0 flex items-center justify-center"
              style={{ background: 'rgba(0,0,0,0.45)' }}>
              <span className="badge badge-red" style={{ fontSize: '0.6rem' }}>Out of Stock</span>
            </div>
          )}
        </div>
      </Link>

      {/* Body */}
      <div className="flex flex-col flex-1 gap-1.5" style={{ padding: '0.6rem 0.7rem' }}>
        {/* Title */}
        <h2 style={{ margin: 0 }}>
          <Link
            href={`/bookshop/${item.slug}`}
            className="hover:text-emerald-700 transition-colors line-clamp-2"
            style={{
              color:      'var(--color-ink)',
              fontFamily: titleRTL ? 'Jameel Noori Nastaleeq, Amiri, serif' : undefined,
              lineHeight: titleRTL ? 2.1 : 1.3,
              direction:  titleRTL ? 'rtl' : undefined,
              textAlign:  titleRTL ? 'right' : undefined,
              fontSize:   '0.78rem',
              fontWeight: 600,
              display:    'block',
            } as React.CSSProperties}
          >
            {item.title}
          </Link>
        </h2>

        {/* Author */}
        {item.author && (
          <p className="line-clamp-1" style={{ fontSize: '0.68rem', color: 'var(--color-ink-muted)', margin: 0 }}>
            {item.author}
          </p>
        )}

        {/* Preview */}
        {preview && (
          <p
            className="line-clamp-2 flex-1"
            style={{
              fontSize:   '0.68rem',
              color:      'var(--color-ink-muted)',
              fontFamily: descRTL ? 'Jameel Noori Nastaleeq, Amiri, serif' : undefined,
              direction:  descRTL ? 'rtl' : undefined,
              lineHeight: descRTL ? 2.0 : 1.45,
              margin:     0,
            } as React.CSSProperties}
          >
            {preview}
          </p>
        )}

        {/* Price + stock */}
        <div className="flex items-center justify-between mt-auto pt-1.5" style={{ borderTop: '1px solid var(--color-mist-gray)' }}>
          <span className="font-bold" style={{ fontSize: '0.82rem', color: 'var(--color-gold-600)' }}>
            Rs {Number(item.price).toLocaleString('en-PK')}
          </span>
          {item.inStock ? (
            <span className="badge badge-published" style={{ fontSize: '0.58rem', padding: '1px 6px' }}>In Stock</span>
          ) : (
            <span className="badge badge-red" style={{ fontSize: '0.58rem', padding: '1px 6px' }}>Sold Out</span>
          )}
        </div>
      </div>
    </article>
  )
}

/* ─── Skeleton ──────────────────────────────────────────────────────────── */
export function BookShopCardSkeleton() {
  return (
    <div className="card" style={{ maxWidth: 190 }}>
      <div className="skeleton w-full" style={{ aspectRatio: '3/4', maxHeight: 145 }}/>
      <div className="space-y-1.5" style={{ padding: '0.6rem 0.7rem' }}>
        <div className="skeleton h-3 w-full rounded"/>
        <div className="skeleton h-3 w-3/4 rounded"/>
        <div className="skeleton h-2.5 w-full rounded"/>
        <div className="flex justify-between pt-1.5">
          <div className="skeleton h-4 w-14 rounded"/>
          <div className="skeleton h-4 w-16 rounded-full"/>
        </div>
      </div>
    </div>
  )
}