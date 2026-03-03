// app/(public)/about/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title:       'About — Oushi Foundation',
  description: 'Learn about Oushi Foundation — our mission, scholars, and commitment to authentic Islamic education.',
  alternates:  { canonical: '/about' },
}

/* ─── Shared constants ────────────────────────────────────────────────────── */
const TILE_BG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Cg transform='translate(40,40)' stroke='%2334d399' stroke-width='0.55' fill='none' opacity='0.11'%3E%3Cpolygon points='0,-22 15.6,-15.6 22,0 15.6,15.6 0,22 -15.6,15.6 -22,0 -15.6,-15.6'/%3E%3Crect x='-11' y='-11' width='22' height='22'/%3E%3Crect x='-11' y='-11' width='22' height='22' transform='rotate(45)'/%3E%3Cline x1='0' y1='-22' x2='0' y2='22'/%3E%3Cline x1='-22' y1='0' x2='22' y2='0'/%3E%3C/g%3E%3Ccircle cx='0' cy='0' r='1.1' fill='%23f59e0b' opacity='0.10'/%3E%3Ccircle cx='80' cy='80' r='1.1' fill='%23f59e0b' opacity='0.10'/%3E%3C/svg%3E")`

/* ═══════════════════════════════════════════════════════════════════════════
   SVG ILLUSTRATION COMPONENTS
═══════════════════════════════════════════════════════════════════════════ */

function MandalaIcon({ size = 400, primary = '#059669', accent = '#f59e0b', petal = '#34d399', opacity = 1, id = 'mandala' }: {
  size?: number; primary?: string; accent?: string; petal?: string; opacity?: number; id?: string
}) {
  const c = size / 2; const f = 12
  const pt = (r: number, d: number) => ({ x: c + r * Math.cos(d * Math.PI / 180), y: c + r * Math.sin(d * Math.PI / 180) })
  const pp = (oR: number, iR: number, hs: number, sd: number) => {
    const tip = pt(oR,sd), l = pt(iR,sd-hs), r2 = pt(iR,sd+hs), cp1 = pt(oR*.72,sd-hs*.55), cp2 = pt(oR*.72,sd+hs*.55)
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

/** Muqarnas-inspired stepped arch illustration */
function MuqarnasArch({ width = 320, height = 200, color = '#059669' }: { width?: number; height?: number; color?: string }) {
  const w = width, h = height, c = w / 2
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="mq-fill" cx="50%" cy="0%" r="100%">
          <stop offset="0%" stopColor={color} stopOpacity="0.12"/>
          <stop offset="100%" stopColor={color} stopOpacity="0.02"/>
        </radialGradient>
        <filter id="mq-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3"/>
        </filter>
      </defs>
      {/* Main pointed arch */}
      <path d={`M${w*.06},${h} L${w*.06},${h*.52} Q${w*.06},${h*.06} ${c},${h*.02} Q${w*.94},${h*.06} ${w*.94},${h*.52} L${w*.94},${h}`}
        fill="url(#mq-fill)" stroke={color} strokeWidth="1.2" strokeOpacity="0.30"/>
      {/* Inner arch 1 */}
      <path d={`M${w*.16},${h} L${w*.16},${h*.56} Q${w*.16},${h*.14} ${c},${h*.10} Q${w*.84},${h*.14} ${w*.84},${h*.56} L${w*.84},${h}`}
        fill="none" stroke={color} strokeWidth="0.8" strokeOpacity="0.18"/>
      {/* Inner arch 2 */}
      <path d={`M${w*.26},${h} L${w*.26},${h*.60} Q${w*.26},${h*.22} ${c},${h*.18} Q${w*.74},${h*.22} ${w*.74},${h*.60} L${w*.74},${h}`}
        fill="none" stroke={color} strokeWidth="0.6" strokeOpacity="0.13"/>
      {/* Muqarnas stepping — left */}
      {[0.06,0.11,0.16,0.21].map((x,i) => (
        <rect key={i} x={w*x} y={h*(0.52-i*0.04)} width={w*0.05} height={h*0.04}
          fill={color} fillOpacity={0.06+i*0.02} stroke={color} strokeWidth="0.5" strokeOpacity="0.20"/>
      ))}
      {/* Muqarnas stepping — right */}
      {[0.06,0.11,0.16,0.21].map((x,i) => (
        <rect key={i} x={w*(0.94-x-0.05)} y={h*(0.52-i*0.04)} width={w*0.05} height={h*0.04}
          fill={color} fillOpacity={0.06+i*0.02} stroke={color} strokeWidth="0.5" strokeOpacity="0.20"/>
      ))}
      {/* Keystone rosette */}
      {[0,60,120,180,240,300].map(a=>(
        <line key={a} x1={c+5*Math.cos(a*Math.PI/180)} y1={h*.02+5*Math.sin(a*Math.PI/180)}
          x2={c+9*Math.cos(a*Math.PI/180)} y2={h*.02+9*Math.sin(a*Math.PI/180)}
          stroke={color} strokeWidth="1.0" strokeOpacity="0.45"/>
      ))}
      <circle cx={c} cy={h*.02} r="3.5" fill={color} fillOpacity="0.55"/>
      {/* Base ornament row */}
      {Array.from({length:9},(_,i)=>(
        <g key={i} transform={`translate(${w*0.06+i*w*0.10},${h*0.98})`}>
          <rect x="-4" y="-4" width="8" height="8" transform="rotate(45)" fill={color} fillOpacity="0.18"/>
        </g>
      ))}
    </svg>
  )
}

/** Geometric border frame */
function GeometricFrame({ size = 180, color = '#059669' }: { size?: number; color?: string }) {
  const s = size
  return (
    <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} fill="none" aria-hidden="true">
      {/* Outer square */}
      <rect x={s*.04} y={s*.04} width={s*.92} height={s*.92} stroke={color} strokeWidth="0.8" strokeOpacity="0.22"/>
      {/* Rotated square */}
      <rect x={s*.04} y={s*.04} width={s*.92} height={s*.92} stroke={color} strokeWidth="0.6" strokeOpacity="0.14" transform={`rotate(45 ${s/2} ${s/2})`}/>
      {/* Corner ornaments */}
      {[[s*.04,s*.04],[s*.96,s*.04],[s*.04,s*.96],[s*.96,s*.96]].map(([cx,cy],i)=>(
        <g key={i}>
          <circle cx={cx} cy={cy} r={s*.04} stroke={color} strokeWidth="0.8" strokeOpacity="0.28" fill="none"/>
          <circle cx={cx} cy={cy} r={s*.016} fill={color} fillOpacity="0.35"/>
        </g>
      ))}
      {/* Inner frame */}
      <rect x={s*.14} y={s*.14} width={s*.72} height={s*.72} stroke={color} strokeWidth="0.5" strokeOpacity="0.12"/>
      {/* Centre khatam hint */}
      {Array.from({length:8},(_,i)=>{
        const a=(i*45-22.5)*Math.PI/180, r1=s*.18, r2=s*.28
        return <line key={i} x1={s/2+r1*Math.cos(a)} y1={s/2+r1*Math.sin(a)} x2={s/2+r2*Math.cos(a)} y2={s/2+r2*Math.sin(a)} stroke={color} strokeWidth="0.7" strokeOpacity="0.22"/>
      })}
      <circle cx={s/2} cy={s/2} r={s*.14} stroke={color} strokeWidth="0.6" strokeOpacity="0.18" fill="none"/>
    </svg>
  )
}

/** Ornamental horizontal divider */
function GoldDivider({ color = '#d97706', width = 280 }: { color?: string; width?: number }) {
  return (
    <svg width={width} height="24" viewBox={`0 0 ${width} 24`} fill="none" aria-hidden="true">
      {[width*.12,width*.25,width*.38,width*.50,width*.62,width*.75,width*.88].map((x) => (
        <g key={x} transform={`translate(${x},12)`}>
          <rect x="-3.5" y="-3.5" width="7" height="7" transform="rotate(45)" fill={color} fillOpacity="0.22"/>
          <rect x="-2" y="-2" width="4" height="4" transform="rotate(45)" fill={color} fillOpacity="0.40"/>
        </g>
      ))}
      <line x1={width*.12} y1="12" x2={width*.88} y2="12" stroke={color} strokeWidth="0.5" strokeOpacity="0.22"/>
      {[width*.06, width*.94].map(cx=>(
        <g key={cx}>
          <circle cx={cx} cy="12" r="5.5" stroke={color} strokeWidth="0.7" strokeOpacity="0.28" fill="none"/>
          <circle cx={cx} cy="12" r="2.5" fill={color} fillOpacity="0.30"/>
          {[0,60,120,180,240,300].map(a=>(
            <line key={a} x1={cx+3*Math.cos(a*Math.PI/180)} y1={12+3*Math.sin(a*Math.PI/180)} x2={cx+5.5*Math.cos(a*Math.PI/180)} y2={12+5.5*Math.sin(a*Math.PI/180)} stroke={color} strokeWidth="0.7" strokeOpacity="0.32"/>
          ))}
        </g>
      ))}
    </svg>
  )
}

/* ─── Data ────────────────────────────────────────────────────────────────── */
const VALUES = [
  { ar: 'صدق',    en: 'Authenticity', desc: 'Every ruling and lesson is grounded in the Quran, Sunnah, and the consensus of recognised scholars.' },
  { ar: 'إخلاص', en: 'Sincerity',     desc: 'Our work is done purely for the sake of Allah, free from commercial pressures or ideological bias.' },
  { ar: 'علم',   en: 'Knowledge',     desc: 'We foster deep, structured learning — not soundbites, but genuine understanding of the Islamic sciences.' },
  { ar: 'خدمة',  en: 'Service',       desc: 'We exist to serve the ummah — from the individual seeking clarity to the institution needing research support.' },
]

const TIMELINE = [
  { year: '2015', ar: 'التأسيس', en: 'Founded',           desc: 'Oushi Foundation established with a small circle of scholars and students in Pakistan.' },
  { year: '2017', ar: 'التوسع',  en: 'Expansion',         desc: 'Launched online courses and began digital fatawa documentation, reaching students across 12 countries.' },
  { year: '2019', ar: 'الشراكة', en: 'Partnerships',      desc: 'Formed institutional partnerships with Islamic universities for research and curriculum verification.' },
  { year: '2022', ar: 'الرقمي',  en: 'Digital Platform',  desc: 'Launched oushifoundation.com — a comprehensive platform for articles, books, fatawa, and Q&A.' },
  { year: '2024', ar: 'النمو',   en: 'Growth',            desc: 'Over 500 active students, 4,000+ published fatawa, and a library of 200+ free Islamic books.' },
]

const SCHOLARS = [
  { initials: 'MA', nameEn: 'Mufti Abdullah',  nameAr: 'مفتي عبدالله',  role: 'Head Scholar & Fatawa',    color: '#059669' },
  { initials: 'SH', nameEn: 'Sheikh Hassan',   nameAr: 'الشيخ حسن',     role: 'Quran & Tajweed',           color: '#d97706' },
  { initials: 'UA', nameEn: 'Ustadh Ahmad',    nameAr: 'الأستاذ أحمد',  role: 'Arabic Language & Grammar', color: '#0284c7' },
  { initials: 'MZ', nameEn: 'Mufti Zubair',   nameAr: 'مفتي زبير',     role: 'Fiqh & Contemporary Issues', color: '#7c3aed' },
]

const STATS = [
  { value: '4,000+', labelEn: 'Fatawa Published',  labelAr: 'فتویٰ'     },
  { value: '200+',   labelEn: 'Free Books',         labelAr: 'كتب'       },
  { value: '500+',   labelEn: 'Active Students',    labelAr: 'طالب علم'  },
  { value: '12+',    labelEn: 'Countries Reached',  labelAr: 'دولة'      },
]

/* ═══════════════════════════════════════════════════════════════════════════
   PAGE
═══════════════════════════════════════════════════════════════════════════ */
export default function AboutPage() {
  return (
    <div style={{ backgroundColor: '#f5faf6', backgroundImage: TILE_BG, minHeight: '100vh' }}>

      {/* ══ HERO ═══════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden" style={{ paddingTop: '4.5rem', paddingBottom: '5rem' }}>
        <div className="absolute inset-0 pointer-events-none" style={{
          background: `
            radial-gradient(ellipse 80% 70% at 5%   45%, rgba(5,150,105,0.12)  0%, transparent 65%),
            radial-gradient(ellipse 55% 60% at 95%  55%, rgba(217,119,6,0.09)  0%, transparent 65%),
            radial-gradient(ellipse 40% 45% at 50%  5%,  rgba(5,150,105,0.07)  0%, transparent 55%),
            linear-gradient(168deg, rgba(236,253,245,0.97) 0%, rgba(255,255,255,0.85) 50%, rgba(240,253,244,0.97) 100%)
          `,
        }}/>

        {/* Mandala — right */}
        <div className="absolute pointer-events-none" style={{ right: '-4%', top: '50%', transform: 'translateY(-50%)', width: 'clamp(280px,34vw,480px)', opacity: 0.28 }}>
          <MandalaIcon size={480} primary="#059669" accent="#d97706" petal="#6ee7b7" id="abt-hero-r"/>
        </div>
        {/* Khatam — top left */}
        <div className="absolute pointer-events-none" style={{ left: '2%', top: '8%', width: 110, opacity: 0.13 }}>
          <KhatamStar size={110} color="#059669" id="abt-hero-kl"/>
        </div>
        {/* Geometric frame — floating mid left */}
        <div className="absolute pointer-events-none" style={{ left: '4%', bottom: '10%', width: 100, opacity: 0.10 }}>
          <GeometricFrame size={100} color="#d97706"/>
        </div>
        {/* Bottom vignette */}
        <div className="absolute bottom-0 left-0 right-0 h-28 pointer-events-none" style={{ background: 'linear-gradient(to bottom, transparent, #f5faf6)' }}/>

        <div className="page-container relative z-10">
          <nav className="flex items-center gap-2 mb-6 text-sm" style={{ color: 'var(--color-ink-muted)' }}>
            <Link href="/" className="hover:text-emerald-700 transition-colors">Home</Link>
            <span style={{ color: 'var(--color-mist-gray)' }}>›</span>
            <span style={{ color: 'var(--color-emerald-600)' }}>About</span>
          </nav>

          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-3" aria-hidden="true">
              <span className="h-px w-8 opacity-25" style={{ background: 'var(--color-emerald-600)' }}/>
              <p style={{ fontFamily: 'Amiri, serif', fontSize: '1.1rem', color: 'var(--color-emerald-700)', lineHeight: 2 }}>من نحن</p>
              <span className="h-px w-8 opacity-25" style={{ background: 'var(--color-emerald-600)' }}/>
            </div>

            <h1 className="font-bold mb-4" style={{ fontSize: 'clamp(2.2rem, 5.5vw, 3.5rem)', color: 'var(--color-ink)', letterSpacing: '-0.025em', lineHeight: 1.15 }}>
              Rooted in Tradition,<br/>
              <span style={{ color: 'var(--color-emerald-700)' }}>Built for Today</span>
            </h1>

            <div className="mb-5" aria-hidden="true">
              <GoldDivider/>
            </div>

            <p style={{ fontSize: 'clamp(1rem, 2vw, 1.15rem)', color: 'var(--color-ink-muted)', lineHeight: 1.85, maxWidth: '54ch' }}>
              Oushi Foundation is a non-profit Islamic education and research organisation dedicated to
              making authentic Islamic knowledge accessible to Muslims everywhere — through structured learning,
              scholarly consultation, and a growing library of free resources.
            </p>

            <div className="flex flex-wrap gap-3 mt-8">
              <Link href="/services" className="btn btn-primary btn-lg">Our Services</Link>
              <Link href="/fatawa"   className="btn btn-secondary btn-lg">Browse Fatawa</Link>
            </div>
          </div>
        </div>
      </section>

      {/* ══ STATS BAR ══════════════════════════════════════════════════════════ */}
      <div className="relative overflow-hidden" style={{ background: 'linear-gradient(135deg, var(--color-emerald-800), var(--color-ink))', borderTop: '1px solid rgba(52,211,153,0.12)', borderBottom: '1px solid rgba(52,211,153,0.12)' }}>
        <div className="absolute inset-0 opacity-[0.06] pointer-events-none" style={{ backgroundImage: TILE_BG }}/>
        <div className="absolute pointer-events-none" style={{ right: '-1%', top: '50%', transform: 'translateY(-50%)', width: 180, opacity: 0.07 }}>
          <MandalaIcon size={180} primary="#34d399" accent="#fbbf24" petal="#6ee7b7" id="abt-stats-m"/>
        </div>
        <div className="page-container relative z-10 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {STATS.map(({ value, labelEn, labelAr }) => (
              <div key={labelEn}>
                <p className="font-bold text-white" style={{ fontSize: 'clamp(1.6rem,4vw,2.4rem)', lineHeight: 1 }}>{value}</p>
                <p className="text-xs uppercase tracking-wider mt-1.5" style={{ color: 'rgba(209,250,229,0.55)' }}>{labelEn}</p>
                <p style={{ fontFamily: 'Amiri, serif', fontSize: '0.85rem', color: 'rgba(251,191,36,0.45)', lineHeight: 2 }} aria-hidden="true">{labelAr}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══ MISSION + ARCH ILLUSTRATION ════════════════════════════════════════ */}
      <section className="page-container py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center max-w-5xl mx-auto">

          {/* Illustration side */}
          <div className="relative flex items-center justify-center order-2 lg:order-1">
            {/* Layered geometric art */}
            <div className="relative" style={{ width: 'clamp(240px,40vw,360px)', aspectRatio: '1' }}>
              {/* Background mandala */}
              <div className="absolute inset-0" style={{ opacity: 0.18 }}>
                <MandalaIcon size={360} primary="#059669" accent="#d97706" petal="#34d399" id="abt-miss-m"/>
              </div>
              {/* Muqarnas arch overlay */}
              <div className="absolute inset-x-0" style={{ top: '8%', padding: '0 5%' }}>
                <MuqarnasArch color="#059669" width={340} height={200}/>
              </div>
              {/* Corner frames */}
              <div className="absolute" style={{ top: '-5%', left: '-5%', width: '30%', opacity: 0.22 }}>
                <GeometricFrame size={100} color="#d97706"/>
              </div>
              <div className="absolute" style={{ bottom: '-5%', right: '-5%', width: '25%', opacity: 0.18 }}>
                <GeometricFrame size={90} color="#059669"/>
              </div>
              {/* Khatam stars */}
              <div className="absolute" style={{ top: '60%', left: '5%', width: '18%', opacity: 0.25 }}>
                <KhatamStar size={64} color="#d97706" id="abt-miss-kl"/>
              </div>
              <div className="absolute" style={{ top: '15%', right: '3%', width: '15%', opacity: 0.20 }}>
                <KhatamStar size={54} color="#059669" id="abt-miss-kr"/>
              </div>
              {/* Central Arabic text */}
              <div className="absolute inset-0 flex items-center justify-center">
                <p style={{ fontFamily: 'Amiri, serif', fontSize: 'clamp(1.6rem,4vw,2.2rem)', color: 'var(--color-emerald-800)', lineHeight: 2, textAlign: 'center', opacity: 0.80, maxWidth: '8ch' }} aria-hidden="true">
                  اقرأ<br/>باسم<br/>ربك
                </p>
              </div>
            </div>
          </div>

          {/* Text side */}
          <div className="order-1 lg:order-2">
            <div className="flex items-center gap-2 mb-3" aria-hidden="true">
              <span className="h-px w-5 opacity-25" style={{ background: 'var(--color-emerald-600)' }}/>
              <span style={{ fontFamily: 'Amiri, serif', fontSize: '0.95rem', color: 'var(--color-gold-600)', lineHeight: 2 }}>رسالتنا</span>
              <span className="h-px w-5 opacity-25" style={{ background: 'var(--color-emerald-600)' }}/>
            </div>
            <h2 className="font-bold mb-4" style={{ fontSize: 'clamp(1.5rem,3.5vw,2.2rem)', color: 'var(--color-ink)', lineHeight: 1.2 }}>
              Our Mission
            </h2>
            <p className="leading-relaxed mb-4" style={{ color: 'var(--color-ink-muted)', fontSize: '1rem' }}>
              We believe that authentic Islamic knowledge should be freely accessible to every Muslim,
              regardless of geography or background. Our mission is to preserve the classical Islamic
              sciences while making them understandable and applicable in the modern world.
            </p>
            <p className="leading-relaxed mb-6" style={{ color: 'var(--color-ink-muted)', fontSize: '1rem' }}>
              Through our scholars, courses, fatawa, and published works, we bridge the gap between
              traditional scholarship and the contemporary Muslim seeking guidance.
            </p>
            {/* Arabic quote */}
            <div className="rounded-2xl p-5 border-l-4 relative overflow-hidden" style={{ background: 'var(--color-emerald-50)', borderLeftColor: 'var(--color-emerald-500)' }}>
              <div className="absolute pointer-events-none" style={{ right: '-5%', top: '50%', transform: 'translateY(-50%)', width: 80, opacity: 0.07 }}>
                <KhatamStar size={80} color="#059669" id="abt-q-k"/>
              </div>
              <p style={{ fontFamily: 'Amiri, serif', fontSize: '1.2rem', color: 'var(--color-emerald-800)', lineHeight: 2.2, direction: 'rtl', textAlign: 'right' }}>
                ﴿ وَقُل رَّبِّ زِدْنِي عِلْمًا ﴾
              </p>
              <p className="text-sm mt-1" style={{ color: 'var(--color-ink-muted)' }}>
                "My Lord, increase me in knowledge." — Surah Ta-Ha 20:114
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ══ CORE VALUES ════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden py-16">
        <div className="absolute inset-0 pointer-events-none" style={{
          background: `
            radial-gradient(ellipse 60% 80% at 5%  50%, rgba(5,150,105,0.06) 0%, transparent 65%),
            radial-gradient(ellipse 50% 70% at 95% 50%, rgba(217,119,6,0.05) 0%, transparent 65%),
            linear-gradient(180deg, #f5faf6 0%, rgba(236,253,245,0.6) 50%, #f5faf6 100%)
          `,
        }}/>
        <div className="page-container relative z-10">
          <div className="text-center mb-10">
            <div className="flex items-center justify-center gap-2 mb-2" aria-hidden="true">
              <KhatamStar size={16} color="#d97706" opacity={0.65} id="val-hdr-k"/>
              <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--color-gold-600)' }}>What Guides Us</span>
              <KhatamStar size={16} color="#d97706" opacity={0.65} id="val-hdr-k2"/>
            </div>
            <h2 className="font-bold" style={{ fontSize: 'clamp(1.5rem,4vw,2.2rem)', color: 'var(--color-ink)' }}>Core Values</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {VALUES.map(({ ar, en, desc }, i) => {
              const colors = ['#059669','#d97706','#0284c7','#7c3aed']
              const col = colors[i % colors.length]
              return (
                <div key={en} className="relative rounded-2xl overflow-hidden"
                  style={{ background: 'white', border: `1px solid ${col}18`, boxShadow: 'var(--shadow-card)', padding: '1.75rem 1.5rem' }}>
                  {/* Faint bg khatam */}
                  <div className="absolute pointer-events-none" style={{ right: '-8%', bottom: '-8%', width: 100, opacity: 0.06 }}>
                    <KhatamStar size={100} color={col} id={`val-k-${i}`}/>
                  </div>
                  {/* Top accent */}
                  <div className="h-0.5 w-8 rounded-full mb-4" style={{ background: col }}/>
                  {/* Arabic */}
                  <p style={{ fontFamily: 'Amiri, serif', fontSize: '2rem', color: col, lineHeight: 1.6, opacity: 0.80 }} aria-hidden="true">{ar}</p>
                  <h3 className="font-bold mb-2" style={{ color: 'var(--color-ink)' }}>{en}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--color-ink-muted)' }}>{desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ══ TIMELINE ═══════════════════════════════════════════════════════════ */}
      <section className="page-container py-16">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-2" aria-hidden="true">
            <span className="h-px w-10 opacity-20" style={{ background: 'var(--color-emerald-600)' }}/>
            <span style={{ fontFamily: 'Amiri, serif', fontSize: '1rem', color: 'var(--color-gold-600)', lineHeight: 2 }}>تاريخنا</span>
            <span className="h-px w-10 opacity-20" style={{ background: 'var(--color-emerald-600)' }}/>
          </div>
          <h2 className="font-bold" style={{ fontSize: 'clamp(1.5rem,4vw,2.2rem)', color: 'var(--color-ink)' }}>Our Journey</h2>
        </div>

        <div className="relative max-w-3xl mx-auto">
          {/* Vertical line */}
          <div className="absolute left-[50%] top-0 bottom-0 w-px hidden md:block"
            style={{ background: 'linear-gradient(to bottom, transparent, var(--color-emerald-200), var(--color-gold-200), var(--color-emerald-200), transparent)', opacity: 0.6 }}/>

          <div className="space-y-8">
            {TIMELINE.map(({ year, ar, en, desc }, i) => {
              const isLeft = i % 2 === 0
              return (
                <div key={year} className={`relative grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 items-center ${isLeft ? '' : 'md:[direction:rtl]'}`}>
                  {/* Card */}
                  <div className={`relative rounded-xl overflow-hidden md:[direction:ltr] ${isLeft ? 'md:text-right' : 'md:text-left'}`}
                    style={{ background: 'white', border: '1px solid var(--color-mist-gray)', boxShadow: 'var(--shadow-card)', padding: '1.25rem 1.5rem' }}>
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className="badge badge-published" style={{ fontSize: '0.65rem' }}>{year}</span>
                      <span style={{ fontFamily: 'Amiri, serif', fontSize: '0.9rem', color: 'var(--color-gold-600)', lineHeight: 2 }} aria-hidden="true">{ar}</span>
                    </div>
                    <h3 className="font-semibold mb-1" style={{ color: 'var(--color-ink)' }}>{en}</h3>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--color-ink-muted)' }}>{desc}</p>
                  </div>

                  {/* Centre dot — desktop */}
                  <div className="hidden md:flex absolute left-[50%] top-[50%] transform -translate-x-1/2 -translate-y-1/2 z-10">
                    <div className="rounded-full flex items-center justify-center"
                      style={{ width: 32, height: 32, background: 'white', border: '2px solid var(--color-emerald-300)', boxShadow: '0 0 0 4px var(--color-emerald-50)' }}>
                      <div className="rounded-full" style={{ width: 10, height: 10, background: 'var(--color-emerald-500)' }}/>
                    </div>
                  </div>

                  {/* Spacer */}
                  <div className="hidden md:block"/>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ══ SCHOLARS ═══════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden py-16">
        <div className="absolute inset-0" style={{
          background: 'linear-gradient(155deg, var(--color-emerald-900, #064e3b) 0%, var(--color-ink) 65%, #0a1f17 100%)',
        }}/>
        <div className="absolute inset-0 opacity-[0.07] pointer-events-none" style={{ backgroundImage: TILE_BG }}/>
        {/* Decorative mandalas */}
        <div className="absolute pointer-events-none" style={{ right: '-3%', top: '50%', transform: 'translateY(-50%)', width: 280, opacity: 0.10 }}>
          <MandalaIcon size={280} primary="#34d399" accent="#fbbf24" petal="#6ee7b7" id="sch-m-r"/>
        </div>
        <div className="absolute pointer-events-none" style={{ left: '-2%', bottom: '-10%', width: 160, opacity: 0.07 }}>
          <MandalaIcon size={160} primary="#047857" accent="#d97706" petal="#10b981" id="sch-m-l"/>
        </div>

        <div className="page-container relative z-10">
          <div className="text-center mb-10">
            <p style={{ fontFamily: 'Amiri, serif', fontSize: '1rem', color: 'rgba(251,191,36,0.60)', lineHeight: 2 }} aria-hidden="true">علماؤنا</p>
            <h2 className="font-bold text-white" style={{ fontSize: 'clamp(1.5rem,4vw,2.2rem)' }}>Our Scholars</h2>
            <p className="mt-2 text-sm" style={{ color: 'rgba(209,250,229,0.60)' }}>
              Every fatwa, course, and consultation is delivered by verified, qualified scholars.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {SCHOLARS.map(({ initials, nameEn, nameAr, role, color }) => (
              <div key={nameEn} className="relative rounded-2xl overflow-hidden text-center"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.10)', backdropFilter: 'blur(8px)', padding: '2rem 1.5rem' }}>
                {/* Faint khatam behind */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ opacity: 0.07 }}>
                  <KhatamStar size={140} color={color} id={`sch-k-${initials}`}/>
                </div>
                {/* Top colour bar */}
                <div className="h-0.5 w-12 rounded-full mx-auto mb-5" style={{ background: color }}/>
                {/* Avatar */}
                <div className="mx-auto mb-4 rounded-full flex items-center justify-center"
                  style={{ width: 64, height: 64, background: `linear-gradient(135deg, ${color}cc, ${color}66)`, boxShadow: `0 0 0 3px ${color}30` }}>
                  <span className="font-bold text-white" style={{ fontSize: '1.1rem' }}>{initials}</span>
                </div>
                <p style={{ fontFamily: 'Amiri, serif', fontSize: '1rem', color: `${color}cc`, lineHeight: 2 }} aria-hidden="true">{nameAr}</p>
                <h3 className="font-semibold text-white mb-1" style={{ fontSize: '0.9rem' }}>{nameEn}</h3>
                <p className="text-xs" style={{ color: 'rgba(209,250,229,0.55)' }}>{role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ CTA ════════════════════════════════════════════════════════════════ */}
      <div className="page-container py-16">
        <section className="relative rounded-2xl overflow-hidden" style={{ padding: 'clamp(2rem,5vw,3.5rem)' }}>
          <div className="absolute inset-0" style={{ background: 'linear-gradient(138deg, var(--color-emerald-800) 0%, var(--color-ink) 55%, #081612 100%)' }}/>
          <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 55% 65% at 8% 50%, rgba(52,211,153,0.10) 0%, transparent 58%), radial-gradient(ellipse 45% 55% at 92% 42%, rgba(245,158,11,0.09) 0%, transparent 58%)' }}/>
          <div className="absolute inset-0 opacity-[0.055] pointer-events-none" style={{ backgroundImage: TILE_BG }}/>
          <div className="absolute pointer-events-none" style={{ right: '-2%', top: '50%', transform: 'translateY(-50%)', width: 220, opacity: 0.10 }}>
            <MandalaIcon size={220} primary="#34d399" accent="#fbbf24" petal="#6ee7b7" id="abt-cta-m"/>
          </div>
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
            <div>
              <p style={{ fontFamily: 'Amiri, serif', fontSize: '1rem', color: 'rgba(251,191,36,0.60)', lineHeight: 2 }} aria-hidden="true">انضم إلينا</p>
              <h2 className="font-bold text-white mb-2" style={{ fontSize: 'clamp(1.3rem,3vw,2rem)' }}>Join Our Community</h2>
              <p style={{ color: 'rgba(209,250,229,0.70)', maxWidth: '44ch', fontSize: '0.9375rem' }}>
                Whether you want to learn, seek guidance, or contribute — we welcome you.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link href="/contact" className="btn btn-gold btn-lg">Get in Touch</Link>
              <Link href="/services" className="btn btn-secondary btn-sm" style={{ color: 'rgba(255,255,255,0.80)', borderColor: 'rgba(255,255,255,0.18)', background: 'rgba(255,255,255,0.07)' }}>
                Our Services
              </Link>
            </div>
          </div>
        </section>
      </div>

    </div>
  )
}