import type { Metadata } from 'next'
import Link from 'next/link'
import { listArticles } from '@/lib/articles'
import { listBooks, listBookShop } from '@/lib/books'
import { listFatawa } from '@/lib/fatawa'
import { ArticleCard } from '@/components/content/ArticleCard'
import { BookCard } from '@/components/content/BookCard'
import { BookShopCard } from '@/components/content/BookShopCard'
import { FatwaCard } from '@/components/content/FatwaCard'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Oushi Foundation — Islamic Knowledge Platform',
  description: 'Free Islamic books, articles, fatawa, and scholarly Q&A from Oushi Foundation.',
  alternates: { canonical: '/' },
  openGraph: { type: 'website', title: 'Oushi Foundation', description: 'Islamic Knowledge Platform' },
}

const BASE    = process.env.NEXT_PUBLIC_BASE_URL ?? 'https://oushifoundation.com'
const jsonLd  = {
  '@context': 'https://schema.org', '@type': 'Organization',
  name: 'Oushi Foundation', url: BASE,
  description: 'A digital Islamic knowledge platform providing free books, articles, fatawa, and Q&A.',
}


const TILE_BG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Cg transform='translate(40,40)' stroke='%2334d399' stroke-width='0.55' fill='none' opacity='0.11'%3E%3Cpolygon points='0,-22 15.6,-15.6 22,0 15.6,15.6 0,22 -15.6,15.6 -22,0 -15.6,-15.6'/%3E%3Crect x='-11' y='-11' width='22' height='22'/%3E%3Crect x='-11' y='-11' width='22' height='22' transform='rotate(45)'/%3E%3Cline x1='0' y1='-22' x2='0' y2='22'/%3E%3Cline x1='-22' y1='0' x2='22' y2='0'/%3E%3C/g%3E%3Ccircle cx='0' cy='0' r='1.1' fill='%23f59e0b' opacity='0.10'/%3E%3Ccircle cx='80' cy='80' r='1.1' fill='%23f59e0b' opacity='0.10'/%3E%3Ccircle cx='80' cy='0' r='1.1' fill='%23f59e0b' opacity='0.10'/%3E%3Ccircle cx='0' cy='80' r='1.1' fill='%23f59e0b' opacity='0.10'/%3E%3C/svg%3E")`

function MandalaIcon({ size = 400, primary = '#059669', accent = '#f59e0b', petal = '#34d399', opacity = 1, id = 'm' }: {
  size?: number; primary?: string; accent?: string; petal?: string; opacity?: number; id?: string
}) {
  const c = size / 2, f = 12
  const pt  = (r: number, d: number) => ({ x: c + r * Math.cos(d * Math.PI / 180), y: c + r * Math.sin(d * Math.PI / 180) })
  const pp  = (oR: number, iR: number, hs: number, sd: number) => {
    const tip = pt(oR,sd), l = pt(iR,sd-hs), r2 = pt(iR,sd+hs)
    const cp1 = pt(oR*.72,sd-hs*.55), cp2 = pt(oR*.72,sd+hs*.55)
    return `M${l.x},${l.y} Q${cp1.x},${cp1.y} ${tip.x},${tip.y} Q${cp2.x},${cp2.y} ${r2.x},${r2.y}Z`
  }
  const uid = id.replace(/[^a-z0-9]/gi,'')
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" style={{ opacity }} aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-wc`}  cx="50%" cy="50%" r="50%"><stop offset="0%"   stopColor={primary} stopOpacity=".22"/><stop offset="55%"  stopColor={petal}   stopOpacity=".08"/><stop offset="100%" stopColor={primary} stopOpacity="0"/></radialGradient>
        <radialGradient id={`${uid}-g`}   cx="50%" cy="50%" r="50%"><stop offset="0%"   stopColor={accent}  stopOpacity=".28"/><stop offset="65%"  stopColor={accent}  stopOpacity=".04"/><stop offset="100%" stopColor={accent}  stopOpacity="0"/></radialGradient>
        <radialGradient id={`${uid}-po`}  cx="50%" cy="25%" r="75%"><stop offset="0%"   stopColor={petal}   stopOpacity=".55"/><stop offset="100%" stopColor={primary} stopOpacity=".18"/></radialGradient>
        <radialGradient id={`${uid}-pi`}  cx="50%" cy="25%" r="75%"><stop offset="0%"   stopColor={accent}  stopOpacity=".45"/><stop offset="100%" stopColor={accent}  stopOpacity=".08"/></radialGradient>
        <filter id={`${uid}-s`}  x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation={size*.016}/></filter>
        <filter id={`${uid}-m`}  x="-35%" y="-35%" width="170%" height="170%"><feGaussianBlur stdDeviation={size*.030}/></filter>
      </defs>
      <ellipse cx={c*.80} cy={c*1.15} rx={size*.30} ry={size*.25} fill={primary} fillOpacity=".07" filter={`url(#${uid}-m)`}/>
      <ellipse cx={c*1.22} cy={c*.80} rx={size*.24} ry={size*.20} fill={accent}  fillOpacity=".06" filter={`url(#${uid}-m)`}/>
      <circle  cx={c} cy={c} r={c*.88} fill={`url(#${uid}-wc)`} filter={`url(#${uid}-s)`}/>
      {Array.from({length:f},(_,i)=><path key={i} d={pp(c*.81,c*.50,10,i*30-90)} fill={`url(#${uid}-po)`} filter={`url(#${uid}-s)`}/>)}
      <circle  cx={c} cy={c} r={c*.74} stroke={primary} strokeWidth={size*.0025} strokeOpacity=".22"/>
      <circle  cx={c} cy={c} r={c*.60} stroke={primary} strokeWidth={size*.0020} strokeOpacity=".16"/>
      <polygon points={Array.from({length:f},(_,i)=>{const p=pt(c*.73,i*30-90);return`${p.x},${p.y}`}).join(' ')} stroke={primary} strokeWidth={size*.0025} strokeOpacity=".18" fill="none"/>
      {Array.from({length:f},(_,i)=><path key={i} d={pp(c*.57,c*.33,8,i*30-75)} fill={`url(#${uid}-pi)`} filter={`url(#${uid}-s)`}/>)}
      <circle  cx={c} cy={c} r={c*.48} stroke={accent}  strokeWidth={size*.0025} strokeOpacity=".20"/>
      <polygon points={Array.from({length:f},(_,i)=>{const r2=i%2===0?c*.48:c*.37;const p=pt(r2,i*30-90);return`${p.x},${p.y}`}).join(' ')} stroke={primary} strokeWidth={size*.0022} strokeOpacity=".20" fill={primary} fillOpacity=".04"/>
      <circle  cx={c} cy={c} r={c*.35} fill={`url(#${uid}-g)`}  filter={`url(#${uid}-s)`}/>
      {Array.from({length:6},(_,i)=><path key={i} d={pp(c*.33,c*.17,14,i*60-90)} fill={accent} fillOpacity=".20" filter={`url(#${uid}-s)`}/>)}
      <circle  cx={c} cy={c} r={c*.29} stroke={accent}  strokeWidth={size*.0025} strokeOpacity=".28"/>
      <circle  cx={c} cy={c} r={c*.19} stroke={primary} strokeWidth={size*.0022} strokeOpacity=".22"/>
      <polygon points={Array.from({length:6},(_,i)=>{const p=pt(c*.19,i*60-90);return`${p.x},${p.y}`}).join(' ')} stroke={accent} strokeWidth={size*.0022} strokeOpacity=".28" fill={accent} fillOpacity=".07"/>
      <circle  cx={c} cy={c} r={c*.10} fill={primary} fillOpacity=".22" filter={`url(#${uid}-s)`}/>
      <circle  cx={c} cy={c} r={c*.048} fill={accent} fillOpacity=".55"/>
      {Array.from({length:24},(_,i)=>{const p1=pt(c*.11,i*15),p2=pt(c*.30,i*15);return<line key={i} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={primary} strokeWidth={size*.0012} strokeOpacity=".15"/>})}
    </svg>
  )
}

function KhatamStar({ size = 100, color = '#059669', opacity = 0.18, id = 'kh' }: { size?: number; color?: string; opacity?: number; id?: string }) {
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

export function BookCoverMandala({ variant = 0 }: { variant?: number }) {
  const palettes = [
    { bg: '#064e3b', bg2: '#047857', primary: '#34d399', accent: '#fbbf24', petal: '#6ee7b7' },
    { bg: '#134e4a', bg2: '#0f766e', primary: '#2dd4bf', accent: '#f59e0b', petal: '#5eead4' },
    { bg: '#14532d', bg2: '#166534', primary: '#4ade80', accent: '#fcd34d', petal: '#86efac' },
    { bg: '#1E2B28', bg2: '#065f46', primary: '#10b981', accent: '#d97706', petal: '#34d399' },
  ]
  const p = palettes[variant % 4]
  return (
    <div className="w-full h-full flex items-center justify-center relative overflow-hidden"
      style={{ background: `linear-gradient(160deg, ${p.bg} 0%, ${p.bg2} 100%)` }}>
      <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(ellipse 70% 55% at 20% 30%, ${p.primary}2a 0%, transparent 65%), radial-gradient(ellipse 55% 65% at 80% 72%, ${p.accent}22 0%, transparent 65%)` }}/>
      <div className="relative z-10" style={{ width: '82%', maxWidth: 190 }}>
        <MandalaIcon size={200} primary={p.primary} accent={p.accent} petal={p.petal} opacity={0.90} id={`bc-${variant}`}/>
      </div>
      <div className="absolute bottom-0 left-0 right-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${p.accent}88, transparent)` }}/>
    </div>
  )
}

/* ─── Section divider with mini mandala ─────────────────────────────────── */
function SectionDivider({ flip = false }: { flip?: boolean }) {
  return (
    <div className="relative flex items-center justify-center my-2" aria-hidden="true">
      <div className="absolute left-0 right-0 h-px" style={{
        background: flip
          ? 'linear-gradient(90deg, transparent, var(--color-gold-200) 30%, var(--color-emerald-200) 70%, transparent)'
          : 'linear-gradient(90deg, transparent, var(--color-emerald-200) 30%, var(--color-gold-200) 70%, transparent)',
        opacity: 0.55,
      }}/>
      <div className="relative z-10 rounded-full p-1" style={{ background: 'white', boxShadow: '0 1px 6px rgba(5,150,105,0.12)', border: '1px solid var(--color-emerald-100)' }}>
        <MandalaIcon size={32} primary="#059669" accent="#f59e0b" petal="#34d399" opacity={0.82} id={`div-${flip?'b':'a'}`}/>
      </div>
    </div>
  )
}

/* ─── Elevated section header with Arabic label ─────────────────────────── */
function SectionHeader({
  title, titleAr, href, label = 'View all →', accentColor = 'var(--color-emerald-600)',
}: {
  title: string; titleAr: string; href: string; label?: string; accentColor?: string
}) {
  return (
    <div className="flex items-end justify-between mb-7">
      <div>
        <p style={{ fontFamily: 'Amiri, serif', fontSize: '0.82rem', color: accentColor, lineHeight: 2, opacity: 0.75 }} aria-hidden="true">{titleAr}</p>
        <h2 className="font-bold leading-none" style={{ fontSize: 'clamp(1.3rem,3vw,1.75rem)', color: 'var(--color-ink)' }}>{title}</h2>
      </div>
      <Link href={href}
        className="inline-flex items-center gap-1.5 text-sm font-semibold transition-colors hover:gap-2.5 shrink-0"
        style={{ color: accentColor }}>
        {label}
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M2 7h10M8 3.5l3.5 3.5L8 10.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </Link>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
   PAGE
═══════════════════════════════════════════════════════════════════════════ */
export default async function HomePage() {
  const [
    { articles },
    { books },
    { items: shopItems },
    { fatawa },
  ] = await Promise.all([
    listArticles({ limit: '3' }),
    listBooks({ limit: '4' }),
    listBookShop({ limit: '4' }),
    listFatawa({ limit: '3' }),
  ])

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}/>

      <div style={{ backgroundColor: '#f5faf6', backgroundImage: TILE_BG }}>

        {/* ════════════════════════════════════════════════════════════════
            § 1  HERO — asymmetric split, left-anchored
        ════════════════════════════════════════════════════════════════ */}
        <section className="relative overflow-hidden" style={{ minHeight: 'clamp(520px,82vh,780px)' }}>

          {/* Layered watercolor bg */}
          <div className="absolute inset-0 pointer-events-none" style={{
            background: `
              radial-gradient(ellipse 80% 70% at 8%  45%, rgba(16,185,129,0.13)  0%, transparent 65%),
              radial-gradient(ellipse 60% 75% at 90% 58%, rgba(5,150,105,0.09)   0%, transparent 65%),
              radial-gradient(ellipse 50% 50% at 55% 5%,  rgba(245,158,11,0.07)  0%, transparent 60%),
              radial-gradient(ellipse 70% 55% at 48% 105%,rgba(52,211,153,0.08)  0%, transparent 60%),
              linear-gradient(168deg, rgba(236,253,245,0.98) 0%, rgba(255,255,255,0.88) 50%, rgba(240,253,244,0.96) 100%)
            `,
          }}/>

          {/* Large mandala — dramatically oversized, right, partially clipped */}
          <div className="absolute pointer-events-none" style={{
            right: '-10%', top: '50%', transform: 'translateY(-54%)',
            width: 'clamp(360px,52vw,680px)', opacity: 0.46, filter: 'blur(0.3px)',
          }}>
            <MandalaIcon size={680} primary="#059669" accent="#f59e0b" petal="#34d399" id="hero-main"/>
          </div>

          {/* Small khatam — bottom left float */}
          <div className="absolute pointer-events-none" style={{ left: '2%', bottom: '8%', width: 130, opacity: 0.12 }}>
            <KhatamStar size={130} color="#059669" id="hero-kl"/>
          </div>
          {/* Tiny khatam accent — top centre */}
          <div className="absolute pointer-events-none hidden md:block" style={{ left: '42%', top: '6%', width: 64, opacity: 0.10 }}>
            <KhatamStar size={64} color="#d97706" id="hero-kt"/>
          </div>

          {/* Bottom vignette */}
          <div className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none" style={{ background: 'linear-gradient(to bottom, transparent, #f5faf6)' }}/>

          {/* ── CONTENT — left-anchored, not centred ── */}
          <div className="page-container relative z-10 flex items-center" style={{ minHeight: 'inherit', paddingTop: '5.5rem', paddingBottom: '5.5rem' }}>
            <div style={{ maxWidth: 'min(600px, 55vw)', minWidth: 280 }}>

              {/* Bismillah pill */}
              <div className="inline-flex items-center gap-2.5 rounded-full px-4 py-1.5 mb-7"
                style={{ background: 'rgba(5,150,105,0.08)', border: '1px solid rgba(5,150,105,0.16)' }}>
                <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--color-emerald-500)', display: 'inline-block' }}/>
                <p style={{ fontFamily: 'Amiri, serif', fontSize: '0.95rem', color: 'var(--color-emerald-700)', lineHeight: 1.8 }}>
                  بسم الله الرحمن الرحيم
                </p>
              </div>

              {/* Headline — editorial scale */}
              <h1 className="font-bold leading-none mb-5" style={{
                fontSize: 'clamp(2.6rem,6vw,4.8rem)',
                color: 'var(--color-ink)',
                letterSpacing: '-0.03em',
                lineHeight: 0.95,
              }}>
                Welcome to<br/>
                <span style={{ color: 'var(--color-emerald-700)' }}>Oushi Foundation</span><br/>
                Platform
              </h1>

              {/* Gold ornament line */}
              <div className="flex items-center gap-3 mb-5" aria-hidden="true">
                <div className="h-px w-12" style={{ background: 'linear-gradient(90deg, var(--color-gold-400), transparent)' }}/>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  {[0,45,90,135,180,225,270,315].map(a=>{
                    const rad=a*Math.PI/180
                    return <line key={a} x1={7+2.8*Math.cos(rad)} y1={7+2.8*Math.sin(rad)} x2={7+5.5*Math.cos(rad)} y2={7+5.5*Math.sin(rad)} stroke="var(--color-gold-400)" strokeWidth="0.8" strokeOpacity="0.65"/>
                  })}
                  <circle cx="7" cy="7" r="1.8" fill="var(--color-gold-400)" fillOpacity="0.75"/>
                </svg>
                <div className="h-px w-12" style={{ background: 'linear-gradient(90deg, transparent, var(--color-gold-400))' }}/>
              </div>

              <p className="mb-8 leading-relaxed" style={{ maxWidth: '44ch', fontSize: 'clamp(0.95rem,1.5vw,1.08rem)', color: 'var(--color-ink-muted)', lineHeight: 1.75 }}>
                Free books, articles, fatawa, and scholarly Q&A — rooted in the Quran and Sunnah, accessible to every Muslim.
              </p>

              {/* CTA row — primary action + ghost links */}
              <div className="flex flex-wrap gap-3 mb-9">
                <Link href="/fatawa"   className="btn btn-primary btn-lg">Browse Fatawa</Link>
                <Link href="/books"    className="btn btn-secondary btn-lg">Free Books</Link>
                <Link href="/services" className="btn btn-ghost btn-lg">Our Services</Link>
              </div>

              {/* Trust badges — horizontal compact */}
              <div className="flex flex-wrap gap-2">
                {[
                  { icon: '📚', label: '4,000+ Fatawa'      },
                  { icon: '🎓', label: 'Verified Scholars'   },
                  { icon: '🌍', label: 'Urdu · Arabic · EN'  },
                  { icon: '✓',  label: 'Always Free'         },
                ].map(({ icon, label }) => (
                  <span key={label}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium"
                    style={{ background: 'rgba(255,255,255,0.65)', backdropFilter: 'blur(6px)', border: '1px solid rgba(5,150,105,0.14)', color: 'var(--color-emerald-800)' }}>
                    <span style={{ fontSize: '0.7rem' }}>{icon}</span>
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════════
            § 2  MARQUEE TRUST STRIP — dark band, scrolling Arabic/English
        ════════════════════════════════════════════════════════════════ */}
        <div className="relative overflow-hidden" style={{
          background: 'linear-gradient(135deg, var(--color-emerald-800), #064e3b)',
          borderTop: '1px solid rgba(52,211,153,0.15)',
          borderBottom: '1px solid rgba(52,211,153,0.15)',
          padding: '0.65rem 0',
        }}>
          <div className="absolute inset-0 opacity-[0.06] pointer-events-none" style={{ backgroundImage: TILE_BG }}/>
          {/* Scrolling marquee via CSS animation */}
          <style>{`
            @keyframes marquee { from { transform: translateX(0) } to { transform: translateX(-50%) } }
            .marquee-inner { display: flex; gap: 0; animation: marquee 32s linear infinite; width: max-content; }
            .marquee-inner:hover { animation-play-state: paused; }
          `}</style>
          <div className="marquee-inner">
            {[...Array(2)].map((_, rep) => (
              <div key={rep} className="flex items-center">
                {[
                  { en: '4,000+ Fatawa',        ar: 'فتویٰ'        },
                  { en: '200+ Free Books',       ar: 'كتب مجانية'   },
                  { en: 'Verified Scholars',     ar: 'علماء معتمدون' },
                  { en: 'Urdu & Arabic',         ar: 'اردو وعربي'   },
                  { en: 'Always Free',           ar: 'مجاناً دائماً' },
                  { en: '500+ Active Students',  ar: 'طلاب نشطون'   },
                  { en: 'Pakistan & Worldwide',  ar: 'باكستان والعالم'},
                ].map(({ en, ar }, i) => (
                  <div key={i} className="flex items-center shrink-0">
                    <div className="flex items-center gap-2 px-8">
                      <span style={{ color: 'rgba(251,191,36,0.50)', fontSize: '0.45rem' }}>✦</span>
                      <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.75)', letterSpacing: '0.1em' }}>{en}</span>
                      <span style={{ fontFamily: 'Amiri, serif', fontSize: '0.85rem', color: 'rgba(251,191,36,0.55)', lineHeight: 1.8, marginLeft: 6 }} aria-hidden="true">{ar}</span>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════
            § 3  FEATURE TILES — 4 pillars of the platform
        ════════════════════════════════════════════════════════════════ */}
        <section className="page-container py-14">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                href: '/fatawa', ar: 'فتاوى', en: 'Fatawa',
                desc: 'Rulings from qualified scholars on everyday matters.',
                color: '#059669', lightBg: '#ecfdf5',
                icon: (
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                    <path d="M6 4h16v2H6zM5 8h18v2H5zM7 12l7-2 7 2v10l-7 3-7-3V12z" fill="currentColor" fillOpacity=".18"/>
                    <path d="M14 10l7 2v10l-7 3-7-3V12l7-2z" stroke="currentColor" strokeWidth="1.2" fill="none"/>
                    <path d="M14 10v15M7 12l7-2M21 12l-7-2" stroke="currentColor" strokeWidth="0.9" strokeOpacity=".5"/>
                  </svg>
                ),
              },
              {
                href: '/articles', ar: 'مقالات', en: 'Articles',
                desc: 'In-depth Islamic articles by qualified scholars.',
                color: '#0284c7', lightBg: '#f0f9ff',
                icon: (
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                    <rect x="5" y="5" width="18" height="18" rx="3" fill="currentColor" fillOpacity=".12" stroke="currentColor" strokeWidth="1.2"/>
                    <line x1="9" y1="10" x2="19" y2="10" stroke="currentColor" strokeWidth="1.1"/>
                    <line x1="9" y1="13.5" x2="19" y2="13.5" stroke="currentColor" strokeWidth="1.1"/>
                    <line x1="9" y1="17" x2="15" y2="17" stroke="currentColor" strokeWidth="1.1"/>
                  </svg>
                ),
              },
              {
                href: '/books', ar: 'كتب', en: 'Free Books',
                desc: 'Download hundreds of Islamic books in PDF, free.',
                color: '#7c3aed', lightBg: '#f5f3ff',
                icon: (
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                    <path d="M7 5h14v18H7z" fill="currentColor" fillOpacity=".12" stroke="currentColor" strokeWidth="1.2"/>
                    <path d="M7 5h4v18H7z" fill="currentColor" fillOpacity=".18"/>
                    <line x1="13" y1="9" x2="19" y2="9" stroke="currentColor" strokeWidth="1.0"/>
                    <line x1="13" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="1.0"/>
                    <line x1="13" y1="15" x2="17" y2="15" stroke="currentColor" strokeWidth="1.0"/>
                  </svg>
                ),
              },
              {
                href: '/services', ar: 'خدمات', en: 'Services',
                desc: 'Courses, consultations & Quran classes with scholars.',
                color: '#d97706', lightBg: '#fffbeb',
                icon: (
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                    <circle cx="14" cy="10" r="4.5" fill="currentColor" fillOpacity=".18" stroke="currentColor" strokeWidth="1.2"/>
                    <path d="M6 23c0-4.4 3.6-8 8-8s8 3.6 8 8" stroke="currentColor" strokeWidth="1.2" fill="none"/>
                    <path d="M19 13l2.5 2.5M21.5 13l-2.5 2.5" stroke="currentColor" strokeWidth="1.0" strokeLinecap="round"/>
                  </svg>
                ),
              },
            ].map(({ href, ar, en, desc, color, lightBg, icon }) => (
              <Link key={href} href={href}
                className="group relative rounded-2xl overflow-hidden flex flex-col"
                style={{ background: 'white', border: `1px solid ${color}18`, boxShadow: 'var(--shadow-card)', padding: '1.4rem 1.3rem', textDecoration: 'none', transition: 'box-shadow 0.2s, transform 0.2s' }}>
                {/* Faint khatam */}
                <div className="absolute pointer-events-none" style={{ right: '-8%', bottom: '-8%', width: 80, opacity: 0.06 }}>
                  <KhatamStar size={80} color={color} id={`ft-${en}`}/>
                </div>
                {/* Colour top bar */}
                <div className="h-0.5 w-8 rounded-full mb-4" style={{ background: color }}/>
                {/* Icon */}
                <div className="rounded-xl mb-3 flex items-center justify-center shrink-0" style={{ width: 48, height: 48, background: lightBg, color }}>
                  {icon}
                </div>
                <p style={{ fontFamily: 'Amiri, serif', fontSize: '0.85rem', color, lineHeight: 2, opacity: 0.70 }} aria-hidden="true">{ar}</p>
                <h3 className="font-bold mb-1.5 leading-tight" style={{ color: 'var(--color-ink)', fontSize: '0.95rem' }}>{en}</h3>
                <p className="text-xs leading-relaxed flex-1" style={{ color: 'var(--color-ink-muted)' }}>{desc}</p>
                {/* Arrow */}
                <div className="mt-3 flex items-center gap-1 text-xs font-semibold" style={{ color }}>
                  Explore
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="transition-transform group-hover:translate-x-0.5">
                    <path d="M2 6h8M6.5 2.5l3.5 3.5-3.5 3.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
                  </svg>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════════
            § 4  LATEST ARTICLES — full-width editorial section
        ════════════════════════════════════════════════════════════════ */}
        {articles.length > 0 && (
          <section className="relative overflow-hidden py-12">
            {/* Subtle section bg shift */}
            <div className="absolute inset-0 pointer-events-none" style={{
              background: 'radial-gradient(ellipse 65% 80% at 5% 50%, rgba(5,150,105,0.06) 0%, transparent 65%), radial-gradient(ellipse 55% 70% at 95% 50%, rgba(245,158,11,0.04) 0%, transparent 65%)',
            }}/>
            <div className="page-container relative z-10">
              <SectionHeader title="Latest Articles" titleAr="أحدث المقالات" href="/articles" accentColor="var(--color-emerald-600)"/>
              <div className="content-grid">
                {(articles as any[]).map((article, i) => (
                  <ArticleCard key={article.id} article={article} priority={i === 0}/>
                ))}
              </div>
            </div>
          </section>
        )}

        <SectionDivider/>

        {/* ════════════════════════════════════════════════════════════════
            § 5  FATAWA — dark immersive panel (high conversion)
        ════════════════════════════════════════════════════════════════ */}
        {fatawa.length > 0 && (
          <section className="relative overflow-hidden py-14">
            {/* Dark rich bg — this section should STOP the scroll */}
            <div className="absolute inset-0" style={{ background: 'linear-gradient(158deg, #052e16 0%, #064e3b 40%, var(--color-ink) 100%)' }}/>
            <div className="absolute inset-0 opacity-[0.07] pointer-events-none" style={{ backgroundImage: TILE_BG }}/>
            <div className="absolute inset-0 pointer-events-none" style={{
              background: `radial-gradient(ellipse 60% 70% at 5% 50%, rgba(52,211,153,0.10) 0%, transparent 58%), radial-gradient(ellipse 50% 65% at 95% 45%, rgba(245,158,11,0.08) 0%, transparent 58%)`,
            }}/>
            {/* Decorative mandala cluster */}
            <div className="absolute pointer-events-none" style={{ right: '-4%', top: '50%', transform: 'translateY(-50%)', width: 320, opacity: 0.10 }}>
              <MandalaIcon size={320} primary="#34d399" accent="#fbbf24" petal="#6ee7b7" id="fw-m-r"/>
            </div>
            <div className="absolute pointer-events-none" style={{ left: '-2%', bottom: '-12%', width: 180, opacity: 0.07 }}>
              <MandalaIcon size={180} primary="#10b981" accent="#d97706" petal="#34d399" id="fw-m-l"/>
            </div>

            <div className="page-container relative z-10">
              {/* Section header — on dark bg */}
              <div className="flex items-end justify-between mb-7">
                <div>
                  <p style={{ fontFamily: 'Amiri, serif', fontSize: '0.85rem', color: 'rgba(251,191,36,0.65)', lineHeight: 2 }} aria-hidden="true">أحدث الفتاوى</p>
                  <h2 className="font-bold text-white leading-none" style={{ fontSize: 'clamp(1.3rem,3vw,1.75rem)' }}>Recent Fatawa</h2>
                </div>
                <Link href="/fatawa" className="inline-flex items-center gap-1.5 text-sm font-semibold transition-opacity hover:opacity-80"
                  style={{ color: 'rgba(209,250,229,0.80)' }}>
                  All Fatawa
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 7h10M8 3.5l3.5 3.5L8 10.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </Link>
              </div>

              {/* Fatawa list */}
              <div className="space-y-3">
                {(fatawa as any[]).map((f) => (
                  <FatwaCard key={f.id} fatwa={f}/>
                ))}
              </div>

              {/* Inline CTA */}
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/fatawa" className="btn btn-gold btn-lg">Browse All Fatawa</Link>
                <Link href="/services" className="btn btn-secondary btn-sm" style={{ color: 'rgba(255,255,255,0.75)', borderColor: 'rgba(255,255,255,0.18)', background: 'rgba(255,255,255,0.08)' }}>
                  Ask a Scholar
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* ════════════════════════════════════════════════════════════════
            § 6  FREE BOOKS
        ════════════════════════════════════════════════════════════════ */}
        {books.length > 0 && (
          <section className="page-container py-12">
            <SectionHeader title="Free Books" titleAr="كتب مجانية" href="/books" label="All books →" accentColor="#7c3aed"/>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.25rem' }}>
  {(books as any[]).map((book, i) => (
    <BookCard key={book.id} book={book} priority={i === 0} mandalaVariant={i}/>
  ))}
</div>
          </section>
        )}

        <SectionDivider flip/>

        {/* ════════════════════════════════════════════════════════════════
            § 7  BOOKSHOP — compact cards on warm-tinted bg
        ════════════════════════════════════════════════════════════════ */}
        {shopItems.length > 0 && (
          <section className="relative overflow-hidden py-12">
            <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(217,119,6,0.05) 0%, transparent 65%), linear-gradient(180deg, #f5faf6 0%, rgba(255,251,235,0.4) 50%, #f5faf6 100%)' }}/>
            <div className="page-container relative z-10">
              <SectionHeader title="BookShop" titleAr="المكتبة" href="/bookshop" label="Shop all →" accentColor="#d97706"/>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(148px,1fr))', gap: '1.25rem' }}>
                {(shopItems as any[]).map((item, i) => (
                  <BookShopCard key={item.id} item={item} priority={i < 4} mandalaVariant={(i%4) as 0|1|2|3}/>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ════════════════════════════════════════════════════════════════
            § 8  SERVICES CTA — split layout, not centred text box
        ════════════════════════════════════════════════════════════════ */}
        <div className="page-container py-16">
          <section className="relative rounded-3xl overflow-hidden" style={{ minHeight: 280 }}>
            {/* Rich dark bg */}
            <div className="absolute inset-0" style={{ background: 'linear-gradient(142deg, #052e16 0%, #064e3b 35%, var(--color-ink) 70%, #081612 100%)' }}/>
            <div className="absolute inset-0 pointer-events-none" style={{
              background: `radial-gradient(ellipse 55% 70% at 7%  50%, rgba(52,211,153,0.13) 0%, transparent 55%), radial-gradient(ellipse 45% 60% at 95% 42%, rgba(245,158,11,0.10) 0%, transparent 55%)`,
            }}/>
            <div className="absolute inset-0 opacity-[0.055] pointer-events-none" style={{ backgroundImage: TILE_BG }}/>

            {/* Giant faint mandala — right */}
            <div className="absolute pointer-events-none" style={{ right: '-6%', top: '50%', transform: 'translateY(-50%)', width: 380, opacity: 0.12 }}>
              <MandalaIcon size={380} primary="#34d399" accent="#fbbf24" petal="#6ee7b7" id="svc-cta-mr"/>
            </div>
            {/* Small khatam — lower left */}
            <div className="absolute pointer-events-none" style={{ left: '2%', bottom: '-5%', width: 130, opacity: 0.08 }}>
              <KhatamStar size={130} color="#fbbf24" id="svc-cta-kl"/>
            </div>

            {/* Content — asymmetric split, not centred */}
            <div className="relative z-10 page-container py-12 flex flex-col lg:flex-row items-center lg:items-stretch justify-between gap-10">

              {/* Left: text */}
              <div className="max-w-lg">
                <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--color-gold-400)' }}>
                  ✦ Scholarship · Guidance · Learning ✦
                </p>
                <p style={{ fontFamily: 'Amiri, serif', fontSize: '1.1rem', color: 'rgba(251,191,36,0.60)', lineHeight: 2 }} aria-hidden="true">
                  تعلم مع العلماء
                </p>
                <h2 className="font-bold text-white leading-tight mb-3" style={{ fontSize: 'clamp(1.5rem,3.5vw,2.5rem)', letterSpacing: '-0.02em' }}>
                  Learn with<br/>Qualified Scholars
                </h2>
                <p className="text-sm leading-relaxed mb-7" style={{ color: 'rgba(209,250,229,0.70)', maxWidth: '46ch' }}>
                  Online courses, one-on-one consultations, Quran classes, and fatawa documentation — rooted in authentic classical scholarship.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link href="/services" className="btn btn-gold btn-lg">Explore Services</Link>
                  <Link href="/about"    className="btn btn-secondary btn-sm" style={{ color: 'rgba(255,255,255,0.75)', borderColor: 'rgba(255,255,255,0.18)', background: 'rgba(255,255,255,0.07)' }}>
                    About Us
                  </Link>
                </div>
              </div>

              {/* Right: 2×2 service mini-cards */}
              <div className="grid grid-cols-2 gap-3 w-full lg:w-auto lg:min-w-[320px] self-center">
                {[
                  { title: 'Online Courses',       ar: 'دروس',     color: '#059669' },
                  { title: 'Consultation',          ar: 'استشارة', color: '#d97706' },
                  { title: 'Quran Classes',         ar: 'تحفيظ',   color: '#0284c7' },
                  { title: 'Research & Writing',    ar: 'بحث',      color: '#7c3aed' },
                ].map(({ title, ar, color }) => (
                  <Link key={title} href="/services"
                    className="group rounded-xl p-3.5 text-left"
                    style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.10)', backdropFilter: 'blur(8px)', textDecoration: 'none', transition: 'background 0.2s' }}>
                    <div className="h-0.5 w-6 rounded-full mb-2.5" style={{ background: color }}/>
                    <p style={{ fontFamily: 'Amiri, serif', fontSize: '0.78rem', color, lineHeight: 2, opacity: 0.75 }} aria-hidden="true">{ar}</p>
                    <p className="text-xs font-semibold text-white leading-tight">{title}</p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* ════════════════════════════════════════════════════════════════
            § 9  QURANIC VERSE FOOTER BAND
        ════════════════════════════════════════════════════════════════ */}
        <div className="page-container pb-16">
          <div className="relative rounded-2xl overflow-hidden text-center" style={{ padding: 'clamp(2rem,5vw,3rem)', background: 'linear-gradient(135deg, #ecfdf5, rgba(255,251,235,0.6), #ecfdf5)', border: '1px solid var(--color-emerald-100)' }}>
            <div className="absolute pointer-events-none" style={{ right: '-4%', top: '50%', transform: 'translateY(-50%)', width: 200, opacity: 0.08 }}>
              <MandalaIcon size={200} primary="#059669" accent="#f59e0b" petal="#34d399" id="footer-m"/>
            </div>
            <div className="absolute pointer-events-none" style={{ left: '-2%', top: '50%', transform: 'translateY(-50%)', width: 140, opacity: 0.07 }}>
              <KhatamStar size={140} color="#059669" id="footer-k"/>
            </div>
            <div className="relative z-10">
              <p style={{ fontFamily: 'Amiri, serif', fontSize: 'clamp(1.3rem,4vw,2rem)', color: 'var(--color-emerald-800)', lineHeight: 2.4, direction: 'rtl' }}>
                ﴿ وَقُل رَّبِّ زِدۡنِي عِلۡمٗا ﴾
              </p>
              <p className="text-sm italic mt-1" style={{ color: 'var(--color-ink-muted)' }}>
                "My Lord, increase me in knowledge." — Surah Ta-Ha 20:114
              </p>
              <div className="flex justify-center mt-6 gap-3">
                <Link href="/contact" className="btn btn-primary">Get in Touch</Link>
                <Link href="/fatawa"  className="btn btn-secondary">Browse Fatawa</Link>
              </div>
            </div>
          </div>
        </div>

      </div>
    </>
  )
}