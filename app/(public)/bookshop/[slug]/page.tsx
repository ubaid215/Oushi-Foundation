// app/(public)/bookshop/[slug]/page.tsx
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getBookShopItemBySlug, listBookShop } from '@/lib/books'
import { CONTACT_EMAIL, WHATSAPP_NUMBER } from '@/constants/services'

export const revalidate = 3600
interface PageProps { params: Promise<{ slug: string }> }

/* ─── Helpers ─────────────────────────────────────────────────────────────── */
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

const TILE_BG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Cg transform='translate(40,40)' stroke='%2334d399' stroke-width='0.55' fill='none' opacity='0.11'%3E%3Cpolygon points='0,-22 15.6,-15.6 22,0 15.6,15.6 0,22 -15.6,15.6 -22,0 -15.6,-15.6'/%3E%3Crect x='-11' y='-11' width='22' height='22'/%3E%3Crect x='-11' y='-11' width='22' height='22' transform='rotate(45)'/%3E%3Cline x1='0' y1='-22' x2='0' y2='22'/%3E%3Cline x1='-22' y1='0' x2='22' y2='0'/%3E%3C/g%3E%3Ccircle cx='0' cy='0' r='1.1' fill='%23f59e0b' opacity='0.10'/%3E%3Ccircle cx='80' cy='80' r='1.1' fill='%23f59e0b' opacity='0.10'/%3E%3C/svg%3E")`

/* ─── SVG components ──────────────────────────────────────────────────────── */
function MandalaIcon({ size = 400, primary = '#d97706', accent = '#059669', petal = '#fcd34d', opacity = 1, id = 'm' }: {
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

/** CoverMandala — book cover fallback, 4 palettes */
const PALETTES = [
  { bg: '#064e3b', primary: '#34d399', accent: '#fbbf24', petal: '#6ee7b7' },
  { bg: '#1c1917', primary: '#d97706', accent: '#059669', petal: '#fcd34d' },
  { bg: '#0c4a6e', primary: '#38bdf8', accent: '#f59e0b', petal: '#7dd3fc' },
  { bg: '#3b0764', primary: '#a78bfa', accent: '#34d399', petal: '#c4b5fd' },
]
function CoverMandala({ variant = 0, size = 120 }: { variant?: number; size?: number }) {
  const pal = PALETTES[variant % 4]
  const c = size / 2, folds = 12, uid = `cm-${variant}`
  const pt = (r: number, d: number) => ({ x: c + r * Math.cos(d * Math.PI / 180), y: c + r * Math.sin(d * Math.PI / 180) })
  const pp = (oR: number, iR: number, hs: number, sd: number) => {
    const tip = pt(oR,sd), l = pt(iR,sd-hs), r2 = pt(iR,sd+hs)
    const cp1 = pt(oR*.72,sd-hs*.55), cp2 = pt(oR*.72,sd+hs*.55)
    return `M${l.x},${l.y} Q${cp1.x},${cp1.y} ${tip.x},${tip.y} Q${cp2.x},${cp2.y} ${r2.x},${r2.y}Z`
  }
  return (
    <div className="w-full h-full flex items-center justify-center" style={{ background: pal.bg, borderRadius: 'inherit' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-po`} cx="50%" cy="25%" r="75%"><stop offset="0%" stopColor={pal.petal} stopOpacity=".60"/><stop offset="100%" stopColor={pal.primary} stopOpacity=".20"/></radialGradient>
          <radialGradient id={`${uid}-pi`} cx="50%" cy="25%" r="75%"><stop offset="0%" stopColor={pal.accent} stopOpacity=".50"/><stop offset="100%" stopColor={pal.accent} stopOpacity=".10"/></radialGradient>
          <radialGradient id={`${uid}-cg`} cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor={pal.accent} stopOpacity=".30"/><stop offset="100%" stopColor={pal.accent} stopOpacity="0"/></radialGradient>
          <filter id={`${uid}-s`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={size*.012}/></filter>
        </defs>
        {Array.from({length:folds},(_,i)=><path key={i} d={pp(c*.82,c*.50,10,i*30-90)} fill={`url(#${uid}-po)`} filter={`url(#${uid}-s)`}/>)}
        <circle cx={c} cy={c} r={c*.74} stroke={pal.primary} strokeWidth={size*.007} strokeOpacity=".28"/>
        <circle cx={c} cy={c} r={c*.60} stroke={pal.primary} strokeWidth={size*.005} strokeOpacity=".18"/>
        <polygon points={Array.from({length:folds},(_,i)=>{const p=pt(c*.73,i*30-90);return`${p.x},${p.y}`}).join(' ')} stroke={pal.primary} strokeWidth={size*.006} strokeOpacity=".20" fill="none"/>
        {Array.from({length:folds},(_,i)=><path key={i} d={pp(c*.57,c*.32,8,i*30-75)} fill={`url(#${uid}-pi)`} filter={`url(#${uid}-s)`}/>)}
        <circle cx={c} cy={c} r={c*.48} stroke={pal.accent} strokeWidth={size*.006} strokeOpacity=".25"/>
        <circle cx={c} cy={c} r={c*.35} fill={`url(#${uid}-cg)`} filter={`url(#${uid}-s)`}/>
        {Array.from({length:6},(_,i)=>{const ang=i*60-90,p1=pt(c*.14,ang),p2=pt(c*.32,ang);return<line key={i} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={pal.accent} strokeWidth={size*.006} strokeOpacity=".40"/>})}
        <circle cx={c} cy={c} r={c*.12} fill={pal.primary} fillOpacity=".25" filter={`url(#${uid}-s)`}/>
        <circle cx={c} cy={c} r={c*.046} fill={pal.accent} fillOpacity=".70"/>
      </svg>
    </div>
  )
}

/* ─── Metadata ────────────────────────────────────────────────────────────── */
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const item = await getBookShopItemBySlug((await params).slug)
  if (!item) return {}
  const base = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://oushifoundation.com'
  return {
    title:       `${item.slug ?? item.title} — Oushi Foundation`,
    description: item.seoDesc ?? (item.description ? stripForMeta(item.description) : ''),
    alternates:  { canonical: `${base}/bookshop/${item.slug}` },
    openGraph:   { type: 'website', title: item.seoTitle ?? item.title },
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   PAGE
───────────────────────────────────────────────────────────────────────────── */
export default async function BookShopDetailPage({ params }: PageProps) {
  const item = await getBookShopItemBySlug((await params).slug)
  if (!item) notFound()

  const titleRTL = hasRTL(item.title)

  // Related books (other items, limit 4)
  const { items: related } = await listBookShop({ limit: '8' })
  const relatedBooks = (related as typeof related)
    .filter((r) => r.id !== item.id)
    .slice(0, 4)

  // WhatsApp message
  const waText    = encodeURIComponent(`Assalamu Alaykum, I'd like to order "${item.title}" (Rs ${Number(item.price).toLocaleString('en-PK')}). Please let me know availability.`)
  const waHref    = WHATSAPP_NUMBER
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`
    : `https://wa.me/?text=${waText}`

  // JSON-LD
  const base  = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://oushifoundation.com'
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type':    'Product',
    name:       item.title,
    description: item.description ? stripForMeta(item.description, 300) : '',
    offers: {
      '@type':       'Offer',
      price:         Number(item.price).toFixed(2),
      priceCurrency: 'PKR',
      availability:  item.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url:           `${base}/bookshop/${item.slug}`,
    },
    ...(item.coverImage ? { image: item.coverImage } : {}),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}/>

      <div style={{ backgroundColor: '#f5faf6', backgroundImage: TILE_BG, minHeight: '100vh' }}>

        {/* ══ HERO BANNER ═══════════════════════════════════════════════════════ */}
        <section className="relative overflow-hidden" style={{ paddingTop: '3rem', paddingBottom: '3rem' }}>
          <div className="absolute inset-0 pointer-events-none" style={{
            background: `
              radial-gradient(ellipse 70% 60% at 8%  45%, rgba(217,119,6,0.11)  0%, transparent 65%),
              radial-gradient(ellipse 50% 65% at 92% 55%, rgba(245,158,11,0.08) 0%, transparent 65%),
              linear-gradient(168deg, rgba(255,251,235,0.97) 0%, rgba(255,255,255,0.85) 50%, rgba(254,252,232,0.96) 100%)
            `,
          }}/>
          <div className="absolute pointer-events-none" style={{ right: '-4%', top: '50%', transform: 'translateY(-50%)', width: 'clamp(180px,26vw,360px)', opacity: 0.28 }}>
            <MandalaIcon size={360} id="bsd-hero-r"/>
          </div>
          <div className="absolute pointer-events-none" style={{ left: '2%', top: '6%', width: 90, opacity: 0.11 }}>
            <KhatamStar size={90} id="bsd-hero-kl"/>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-20 pointer-events-none" style={{ background: 'linear-gradient(to bottom, transparent, #f5faf6)' }}/>

          <div className="page-container relative z-10">
            <nav className="flex items-center gap-2 text-sm mb-4" style={{ color: 'var(--color-ink-muted)' }}>
              <Link href="/" className="hover:text-emerald-700 transition-colors">Home</Link>
              <span style={{ color: 'var(--color-mist-gray)' }}>›</span>
              <Link href="/bookshop" className="hover:text-gold-600 transition-colors" style={{ color: 'var(--color-gold-600)' }}>BookShop</Link>
              <span style={{ color: 'var(--color-mist-gray)' }}>›</span>
              <span className="truncate max-w-48" style={{ color: 'var(--color-ink)' }} aria-current="page">{item.title}</span>
            </nav>
            {/* Arabic sub-label */}
            <div className="flex items-center gap-2 mb-2" aria-hidden="true">
              <span className="h-px w-6 opacity-20" style={{ background: 'var(--color-gold-500)' }}/>
              <span style={{ fontFamily: 'Amiri, serif', fontSize: '0.85rem', color: 'var(--color-gold-600)', lineHeight: 2 }}>كتاب</span>
              <span className="h-px w-6 opacity-20" style={{ background: 'var(--color-gold-500)' }}/>
            </div>
          </div>
        </section>

        {/* ══ MAIN CONTENT ══════════════════════════════════════════════════════ */}
        <div className="page-container pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-10 max-w-5xl mx-auto">

            {/* ─── Product card ─── */}
            <div>
              <div className="relative rounded-2xl overflow-hidden"
                style={{ background: 'white', border: '1px solid var(--color-gold-100)', boxShadow: '0 4px 40px rgba(217,119,6,0.08)' }}>
                {/* Gold top bar */}
                <div className="h-1 w-full" style={{ background: 'linear-gradient(90deg, #d97706, #f59e0b, #fcd34d, transparent)' }}/>
                {/* Faint mandala watermark */}
                <div className="absolute pointer-events-none" style={{ right: '-8%', top: '50%', transform: 'translateY(-50%)', width: 220, opacity: 0.04 }}>
                  <MandalaIcon size={220} id="bsd-card-wm"/>
                </div>

                <div className="relative z-10 p-6 lg:p-8">
                  <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-8">

                    {/* Cover */}
                    <div className="shrink-0">
                      <div className="rounded-xl overflow-hidden shadow-lg" style={{ aspectRatio: '3/4', maxWidth: 200 }}>
                        {item.coverImage ? (
                          <Image src={item.coverImage} alt={item.title} width={200} height={267}
                            className="object-cover w-full h-full" priority/>
                        ) : (
                          <div style={{ height: 267 }}>
                            <CoverMandala variant={1} size={180}/>
                          </div>
                        )}
                      </div>
                      {/* Price under cover on mobile */}
                      <div className="mt-4 sm:hidden">
                        <p className="font-bold" style={{ fontSize: '1.6rem', color: 'var(--color-gold-600)' }}>
                          Rs {Number(item.price).toLocaleString('en-PK')}
                        </p>
                      </div>
                    </div>

                    {/* Info */}
                    <div className="flex flex-col">
                      {/* Title */}
                      <h1 className="font-bold leading-tight mb-2"
                        style={{
                          fontSize:   'clamp(1.3rem,3vw,1.8rem)',
                          color:      'var(--color-ink)',
                          fontFamily: titleRTL ? 'Jameel Noori Nastaleeq, Amiri, serif' : undefined,
                          direction:  titleRTL ? 'rtl' : undefined,
                          lineHeight: titleRTL ? 2.1 : 1.25,
                        } as React.CSSProperties}>
                        {item.title}
                      </h1>

                      {item.author && (
                        <p className="mb-4 text-sm" style={{ color: 'var(--color-ink-muted)' }}>
                          by <span style={{ color: 'var(--color-ink)', fontWeight: 500 }}>{item.author}</span>
                        </p>
                      )}

                      {/* Description */}
                      {item.description && (
                        <div className="rte-render mb-5 text-sm leading-relaxed flex-1"
                          style={{ color: 'var(--color-ink-muted)' }}
                          dangerouslySetInnerHTML={{ __html: item.description }}
                        />
                      )}

                      {/* Price + stock — desktop */}
                      <div className="hidden sm:flex items-center gap-4 mb-6">
                        <span className="font-bold" style={{ fontSize: '2rem', color: 'var(--color-gold-600)', lineHeight: 1 }}>
                          Rs {Number(item.price).toLocaleString('en-PK')}
                        </span>
                        <span className={`badge ${item.inStock ? 'badge-published' : 'badge-red'}`} style={{ fontSize: '0.72rem' }}>
                          {item.inStock ? 'In Stock' : 'Out of Stock'}
                        </span>
                      </div>

                      {/* CTA buttons */}
                      {item.inStock ? (
                        <div className="flex flex-wrap gap-3">
                          <a href={waHref} target="_blank" rel="noopener noreferrer"
                            className="btn btn-gold btn-lg inline-flex items-center gap-2">
                            <WhatsAppIcon/>
                            Order on WhatsApp
                          </a>
                          <a href={`mailto:${CONTACT_EMAIL}?subject=Order: ${item.title}`}
                            className="btn btn-secondary btn-sm">
                            Email to Order
                          </a>
                        </div>
                      ) : (
                        <div>
                          <p className="badge badge-red mb-3" style={{ display: 'inline-block' }}>Currently Out of Stock</p>
                          <p className="text-sm" style={{ color: 'var(--color-ink-muted)' }}>
                            Contact us to be notified when available:{' '}
                            <a href={`mailto:${CONTACT_EMAIL}`} style={{ color: 'var(--color-emerald-600)' }}>{CONTACT_EMAIL}</a>
                          </p>
                        </div>
                      )}

                      {/* Mobile stock */}
                      <div className="sm:hidden mt-3">
                        <span className={`badge ${item.inStock ? 'badge-published' : 'badge-red'}`}>
                          {item.inStock ? 'In Stock' : 'Out of Stock'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Delivery note */}
                  <div className="mt-6 pt-5 border-t" style={{ borderColor: 'var(--color-gold-100)' }}>
                    <div className="flex flex-wrap gap-6">
                      {[
                        { icon: '📦', label: 'Delivery',    value: 'Pakistan-wide shipping' },
                        { icon: '💬', label: 'Order via',   value: 'WhatsApp or Email'      },
                        { icon: '🔒', label: 'Payment',     value: 'Cash on delivery / bank transfer' },
                      ].map(({ icon, label, value }) => (
                        <div key={label} className="flex items-center gap-2">
                          <span style={{ fontSize: '1.1rem' }}>{icon}</span>
                          <div>
                            <p className="text-xs font-semibold" style={{ color: 'var(--color-ink-muted)' }}>{label}</p>
                            <p className="text-xs" style={{ color: 'var(--color-ink)' }}>{value}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Back link */}
              <div className="mt-5">
                <Link href="/bookshop" className="btn btn-ghost btn-sm">← Back to BookShop</Link>
              </div>
            </div>

            {/* ─── Sidebar ─── */}
            <aside className="hidden lg:block space-y-5">
              <div className="sticky top-6 space-y-5">

                {/* Mandala panel */}
                <div className="relative overflow-hidden rounded-2xl flex items-center justify-center"
                  style={{ height: 190, background: 'linear-gradient(145deg, #78350f, var(--color-ink))' }}>
                  <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 70% 60% at 20% 35%, rgba(251,191,36,0.18) 0%, transparent 60%), radial-gradient(ellipse 50% 65% at 82% 70%, rgba(5,150,105,0.10) 0%, transparent 60%)' }}/>
                  <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: TILE_BG }}/>
                  <div style={{ width: 140, opacity: 0.75 }}>
                    <MandalaIcon size={140} id="bsd-sidebar-m"/>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-3 text-center" style={{ background: 'linear-gradient(to top, rgba(28,25,23,0.82), transparent)' }}>
                    <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--color-gold-400)', fontSize: '0.58rem' }}>✦ Oushi Foundation ✦</p>
                    <p className="text-white opacity-70 mt-0.5" style={{ fontSize: '0.62rem' }}>Islamic BookShop</p>
                  </div>
                </div>

                {/* Quick order card */}
                {item.inStock && (
                  <div className="rounded-xl border p-4" style={{ borderColor: 'var(--color-gold-100)', background: 'white', boxShadow: 'var(--shadow-card)' }}>
                    <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--color-ink-muted)', fontSize: '0.68rem' }}>Quick Order</p>
                    <p className="font-bold mb-3" style={{ fontSize: '1.5rem', color: 'var(--color-gold-600)', lineHeight: 1 }}>
                      Rs {Number(item.price).toLocaleString('en-PK')}
                    </p>
                    <a href={waHref} target="_blank" rel="noopener noreferrer"
                      className="btn btn-gold w-full inline-flex items-center justify-center gap-2 text-sm">
                      <WhatsAppIcon/>
                      WhatsApp
                    </a>
                  </div>
                )}

                {/* Related quick links */}
                <div className="rounded-xl border p-4" style={{ borderColor: 'var(--color-mist-gray)', background: 'white', boxShadow: 'var(--shadow-card)' }}>
                  <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--color-ink-muted)', fontSize: '0.68rem' }}>More Links</p>
                  <div className="space-y-1">
                    {[{ href: '/bookshop', label: 'All Books' }, { href: '/books', label: 'Free Books' }, { href: '/contact', label: 'Contact Us' }].map(({ href, label }) => (
                      <Link key={href} href={href} className="sidebar-item" style={{ borderRadius: 'var(--radius-md)', padding: '0.4rem 0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ color: 'var(--color-gold-500)', fontSize: '0.55rem' }}>◆</span>
                        <span className="text-sm">{label}</span>
                      </Link>
                    ))}
                  </div>
                </div>

              </div>
            </aside>
          </div>
        </div>

        {/* ══ RELATED BOOKS ════════════════════════════════════════════════════ */}
        {relatedBooks.length > 0 && (
          <section className="relative overflow-hidden py-12">
            <div className="absolute inset-0 pointer-events-none" style={{
              background: 'radial-gradient(ellipse 60% 80% at 5% 50%, rgba(217,119,6,0.06) 0%, transparent 65%), linear-gradient(180deg, #f5faf6 0%, rgba(255,251,235,0.5) 40%, #f5faf6 100%)',
            }}/>
            <div className="absolute pointer-events-none" style={{ right: '-3%', top: '50%', transform: 'translateY(-50%)', width: 260, opacity: 0.07 }}>
              <MandalaIcon size={260} id="bsd-rel-bg"/>
            </div>

            <div className="page-container relative z-10">
              <div className="flex items-end justify-between mb-7">
                <div>
                  <div className="flex items-center gap-2 mb-1" aria-hidden="true">
                    <span className="h-px w-5 opacity-20" style={{ background: 'var(--color-gold-500)' }}/>
                    <KhatamStar size={16} color="#d97706" opacity={0.45} id="bsd-rel-hdr"/>
                    <span className="h-px w-5 opacity-20" style={{ background: 'var(--color-gold-500)' }}/>
                  </div>
                  <h2 className="font-bold" style={{ fontSize: 'clamp(1.2rem,3vw,1.6rem)', color: 'var(--color-ink)' }}>More Books</h2>
                  <p className="text-sm mt-0.5" style={{ color: 'var(--color-ink-muted)' }}>Browse the full collection</p>
                </div>
                <Link href="/bookshop" className="btn btn-secondary btn-sm hidden sm:inline-flex">View All →</Link>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1.25rem' }}>
                {(relatedBooks as any[]).map((rb, i) => (
                  <article key={rb.id} className="card group flex flex-col" style={{ maxWidth: 190 }}>
                    <Link href={`/bookshop/${rb.slug}`} className="block overflow-hidden shrink-0" tabIndex={-1} aria-hidden="true">
                      <div className="relative w-full overflow-hidden" style={{ aspectRatio: '3/4', maxHeight: 140 }}>
                        {rb.coverImage ? (
                          <Image src={rb.coverImage} alt={rb.title} fill sizes="160px"
                            className="object-cover transition-transform duration-300 group-hover:scale-105"/>
                        ) : (
                          <CoverMandala variant={i % 4} size={110}/>
                        )}
                      </div>
                    </Link>
                    <div className="flex flex-col gap-1.5" style={{ padding: '0.6rem 0.7rem' }}>
                      <Link href={`/bookshop/${rb.slug}`} className="hover:text-gold-600 transition-colors line-clamp-2"
                        style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-ink)', lineHeight: 1.3 }}>
                        {rb.title}
                      </Link>
                      <div className="flex items-center justify-between mt-auto pt-1.5" style={{ borderTop: '1px solid var(--color-mist-gray)' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--color-gold-600)' }}>
                          Rs {Number(rb.price).toLocaleString('en-PK')}
                        </span>
                        {rb.inStock
                          ? <span className="badge badge-published" style={{ fontSize: '0.56rem' }}>In Stock</span>
                          : <span className="badge badge-red"       style={{ fontSize: '0.56rem' }}>Sold Out</span>
                        }
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <div className="mt-6 text-center sm:hidden">
                <Link href="/bookshop" className="btn btn-secondary btn-sm">View All Books</Link>
              </div>
            </div>
          </section>
        )}

        {/* ══ CTA BAND ════════════════════════════════════════════════════════ */}
        <div className="page-container pb-16">
          <section className="relative rounded-2xl overflow-hidden" style={{ padding: 'clamp(1.75rem,4vw,3rem)' }}>
            <div className="absolute inset-0" style={{ background: 'linear-gradient(138deg, #78350f 0%, var(--color-ink) 55%, #1c1917 100%)' }}/>
            <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 55% 65% at 8% 50%, rgba(251,191,36,0.12) 0%, transparent 58%), radial-gradient(ellipse 45% 55% at 92% 42%, rgba(5,150,105,0.08) 0%, transparent 58%)' }}/>
            <div className="absolute inset-0 opacity-[0.055] pointer-events-none" style={{ backgroundImage: TILE_BG }}/>
            <div className="absolute pointer-events-none" style={{ right: '-2%', top: '50%', transform: 'translateY(-50%)', width: 200, opacity: 0.10 }}>
              <MandalaIcon size={200} id="bsd-cta-m"/>
            </div>
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
              <div>
                <p style={{ fontFamily: 'Amiri, serif', fontSize: '1rem', color: 'rgba(251,191,36,0.60)', lineHeight: 2 }} aria-hidden="true">اقرأ وتعلم</p>
                <h2 className="font-bold text-white mb-1" style={{ fontSize: 'clamp(1.2rem,3vw,1.8rem)' }}>Browse Free Resources</h2>
                <p style={{ color: 'rgba(255,237,180,0.65)', fontSize: '0.9375rem' }}>
                  Thousands of free Islamic books, articles, and fatawa.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link href="/books"   className="btn btn-gold">Free Books</Link>
                <Link href="/fatawa" className="btn btn-secondary btn-sm" style={{ color: 'rgba(255,255,255,0.80)', borderColor: 'rgba(255,255,255,0.18)', background: 'rgba(255,255,255,0.07)' }}>
                  Fatawa
                </Link>
              </div>
            </div>
          </section>
        </div>

      </div>
    </>
  )
}

/* ─── WhatsApp icon ──────────────────────────────────────────────────────── */
function WhatsAppIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
    </svg>
  )
}