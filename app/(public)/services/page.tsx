// app/(public)/services/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import { SERVICES, CONTACT_EMAIL } from '@/constants/services'
import type { Service } from '@/constants/services'

export const metadata: Metadata = {
  title:       'Services & Courses — Oushi Foundation',
  description: 'Islamic courses, consultations, and educational programs by Oushi Foundation.',
  alternates:  { canonical: '/services' },
}

/* ─────────────────────────────────────────────────────────────────────────────
   DESIGN TOKENS (local, matches globals.css palette)
───────────────────────────────────────────────────────────────────────────── */
const TILE_BG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Cg transform='translate(40,40)' stroke='%2334d399' stroke-width='0.55' fill='none' opacity='0.11'%3E%3Cpolygon points='0,-22 15.6,-15.6 22,0 15.6,15.6 0,22 -15.6,15.6 -22,0 -15.6,-15.6'/%3E%3Crect x='-11' y='-11' width='22' height='22'/%3E%3Crect x='-11' y='-11' width='22' height='22' transform='rotate(45)'/%3E%3Cline x1='0' y1='-22' x2='0' y2='22'/%3E%3Cline x1='-22' y1='0' x2='22' y2='0'/%3E%3C/g%3E%3Ccircle cx='0' cy='0' r='1.1' fill='%23f59e0b' opacity='0.10'/%3E%3Ccircle cx='80' cy='80' r='1.1' fill='%23f59e0b' opacity='0.10'/%3E%3C/svg%3E")`

/* ─────────────────────────────────────────────────────────────────────────────
   GEOMETRIC ISLAMIC ART — pure SVG, self-contained
───────────────────────────────────────────────────────────────────────────── */

/** Full 12-fold mandala — used for hero & section bg */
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
        <radialGradient id={`${uid}-wc`}  cx="50%" cy="50%" r="50%"><stop offset="0%"   stopColor={primary} stopOpacity=".22"/><stop offset="55%"  stopColor={petal}   stopOpacity=".08"/><stop offset="100%" stopColor={primary} stopOpacity="0"/></radialGradient>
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

/** 8-pointed star (khatam — classic Islamic geometry) */
function KhatamStar({ size = 120, color = '#059669', opacity = 0.18, id = 'khatam' }: {
  size?: number; color?: string; opacity?: number; id?: string
}) {
  const c = size / 2; const r = size * 0.44; const ri = size * 0.22
  const uid = id.replace(/[^a-z0-9]/gi, '')
  const pts = Array.from({length:16}, (_, i) => {
    const rad = (i * 22.5 - 90) * Math.PI / 180
    const dist = i % 2 === 0 ? r : ri
    return `${c + dist * Math.cos(rad)},${c + dist * Math.sin(rad)}`
  }).join(' ')
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" aria-hidden="true" style={{ opacity }}>
      <defs>
        <radialGradient id={`${uid}-k`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={color} stopOpacity="0.55"/>
          <stop offset="100%" stopColor={color} stopOpacity="0.05"/>
        </radialGradient>
        <filter id={`${uid}-kb`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={size * 0.018}/>
        </filter>
      </defs>
      <polygon points={pts} fill={`url(#${uid}-k)`} filter={`url(#${uid}-kb)`}/>
      <polygon points={pts} stroke={color} strokeWidth={size * 0.006} strokeOpacity="0.35" fill="none"/>
      {/* Inner ring */}
      <circle cx={c} cy={c} r={ri * 0.9} stroke={color} strokeWidth={size * 0.005} strokeOpacity="0.25" fill="none"/>
      {/* Centre */}
      <circle cx={c} cy={c} r={size * 0.04} fill={color} fillOpacity="0.55"/>
    </svg>
  )
}

/** Arabesque arch — decorative frame for service cards */
function ArabesqueArch({ color = '#059669', size = 80 }: { color?: string; size?: number }) {
  const w = size; const h = size * 0.85
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" aria-hidden="true">
      {/* Pointed arch outline */}
      <path
        d={`M${w*.12},${h} L${w*.12},${h*.55} Q${w*.12},${h*.08} ${w*.5},${h*.04} Q${w*.88},${h*.08} ${w*.88},${h*.55} L${w*.88},${h}`}
        stroke={color} strokeWidth="1.2" strokeOpacity="0.28" fill={color} fillOpacity="0.04"
      />
      {/* Inner arch — muqarnas hint */}
      <path
        d={`M${w*.22},${h} L${w*.22},${h*.58} Q${w*.22},${h*.18} ${w*.5},${h*.14} Q${w*.78},${h*.18} ${w*.78},${h*.58} L${w*.78},${h}`}
        stroke={color} strokeWidth="0.8" strokeOpacity="0.18" fill="none"
      />
      {/* Keystone */}
      <circle cx={w*.5} cy={h*.05} r={w*.045} fill={color} fillOpacity="0.35"/>
      {/* Side ornaments */}
      <circle cx={w*.12} cy={h*.55} r={w*.025} fill={color} fillOpacity="0.25"/>
      <circle cx={w*.88} cy={h*.55} r={w*.025} fill={color} fillOpacity="0.25"/>
    </svg>
  )
}

/** Calligraphic bismillah-style ornamental band */
function OrnamentBand({ color = '#d97706' }: { color?: string }) {
  return (
    <svg width="240" height="28" viewBox="0 0 240 28" fill="none" aria-hidden="true">
      {/* Central diamond chain */}
      {[30, 60, 90, 120, 150, 180, 210].map((x) => (
        <g key={x} transform={`translate(${x}, 14)`}>
          <rect x="-4" y="-4" width="8" height="8" transform="rotate(45)" fill={color} fillOpacity="0.22"/>
          <rect x="-2.5" y="-2.5" width="5" height="5" transform="rotate(45)" fill={color} fillOpacity="0.40"/>
        </g>
      ))}
      {/* Connecting line */}
      <line x1="30" y1="14" x2="210" y2="14" stroke={color} strokeWidth="0.6" strokeOpacity="0.25"/>
      {/* End rosettes */}
      {[15, 225].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="14" r="6" stroke={color} strokeWidth="0.8" strokeOpacity="0.30" fill="none"/>
          <circle cx={cx} cy="14" r="3" fill={color} fillOpacity="0.30"/>
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <line key={a}
              x1={cx + 3.5 * Math.cos(a * Math.PI / 180)} y1={14 + 3.5 * Math.sin(a * Math.PI / 180)}
              x2={cx + 6   * Math.cos(a * Math.PI / 180)} y2={14 + 6   * Math.sin(a * Math.PI / 180)}
              stroke={color} strokeWidth="0.8" strokeOpacity="0.35"
            />
          ))}
        </g>
      ))}
    </svg>
  )
}

/** Per-service decorative icon — geometric, not emoji */
function ServiceIcon({ type, color, size = 56 }: { type: Service['icon']; color: string; size?: number }) {
  const c = size / 2; const uid = `svc-${type}`
  if (type === 'courses') {
    // Open book with geometric rosette
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-bg`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={color} stopOpacity="0.18"/>
            <stop offset="100%" stopColor={color} stopOpacity="0.04"/>
          </radialGradient>
        </defs>
        <circle cx={c} cy={c} r={c*.9} fill={`url(#${uid}-bg)`}/>
        {/* Book pages */}
        <path d={`M${c*.35},${c*.38} L${c*.35},${c*1.45} Q${c},${c*1.28} ${c},${c*1.45} Q${c*2},${c*1.28} ${c*1.65},${c*1.45} L${c*1.65},${c*.38} Q${c},${c*.55} ${c*.35},${c*.38}Z`}
          fill={color} fillOpacity="0.14" stroke={color} strokeWidth="0.8" strokeOpacity="0.45"/>
        <line x1={c} y1={c*.45} x2={c} y2={c*1.44} stroke={color} strokeWidth="0.9" strokeOpacity="0.35"/>
        {/* Page lines */}
        {[0.65, 0.8, 0.95, 1.1].map((y) => (
          <line key={y} x1={c*.48} y1={c*y} x2={c*.92} y2={c*y} stroke={color} strokeWidth="0.6" strokeOpacity="0.30"/>
        ))}
        {[0.65, 0.8, 0.95, 1.1].map((y) => (
          <line key={y} x1={c*1.08} y1={c*y} x2={c*1.52} y2={c*y} stroke={color} strokeWidth="0.6" strokeOpacity="0.30"/>
        ))}
        {/* Top rosette */}
        {[0,60,120,180,240,300].map((a) => (
          <line key={a} x1={c + 4*Math.cos(a*Math.PI/180)} y1={c*.38 + 4*Math.sin(a*Math.PI/180)}
            x2={c + 7.5*Math.cos(a*Math.PI/180)} y2={c*.38 + 7.5*Math.sin(a*Math.PI/180)}
            stroke={color} strokeWidth="0.9" strokeOpacity="0.45"/>
        ))}
        <circle cx={c} cy={c*.38} r="2.5" fill={color} fillOpacity="0.65"/>
      </svg>
    )
  }
  if (type === 'consultation') {
    // Crescent + stars
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-bg`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={color} stopOpacity="0.18"/>
            <stop offset="100%" stopColor={color} stopOpacity="0.04"/>
          </radialGradient>
        </defs>
        <circle cx={c} cy={c} r={c*.9} fill={`url(#${uid}-bg)`}/>
        {/* Crescent */}
        <path d={`M${c},${c*.22} A${c*.58},${c*.58} 0 1 1 ${c},${c*1.78} A${c*.38},${c*.58} 0 1 0 ${c},${c*.22}Z`}
          fill={color} fillOpacity="0.25" stroke={color} strokeWidth="0.9" strokeOpacity="0.55"/>
        {/* Stars */}
        {[[c*1.52, c*.32, 4], [c*1.68, c*.68, 2.8], [c*1.38, c*.58, 2.2]].map(([sx, sy, sr], i) => {
          const pts6 = Array.from({length:12},(_,j)=>{
            const ang = (j*30-90)*Math.PI/180
            const dist = j%2===0 ? sr : sr*.45
            return `${(sx as number)+dist*Math.cos(ang)},${(sy as number)+dist*Math.sin(ang)}`
          }).join(' ')
          return <polygon key={i} points={pts6} fill={color} fillOpacity="0.70"/>
        })}
      </svg>
    )
  }
  if (type === 'quran') {
    // Geometric quran / tablet
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-bg`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={color} stopOpacity="0.18"/>
            <stop offset="100%" stopColor={color} stopOpacity="0.04"/>
          </radialGradient>
        </defs>
        <circle cx={c} cy={c} r={c*.9} fill={`url(#${uid}-bg)`}/>
        {/* Book outline */}
        <rect x={c*.28} y={c*.22} width={c*1.44} height={c*1.56} rx={size*.06}
          fill={color} fillOpacity="0.12" stroke={color} strokeWidth="0.9" strokeOpacity="0.45"/>
        {/* Spine */}
        <line x1={c*.28+c*.72} y1={c*.22} x2={c*.28+c*.72} y2={c*.22+c*1.56} stroke={color} strokeWidth="0.8" strokeOpacity="0.30"/>
        {/* Arabic lines (decorative) */}
        {[0.42, 0.57, 0.72, 0.87, 1.02, 1.17, 1.32].map((y, i) => (
          <line key={i} x1={c*.38} y1={c*y} x2={c*(i%2===0 ? 0.96 : 0.88)} y2={c*y}
            stroke={color} strokeWidth="0.7" strokeOpacity="0.28"/>
        ))}
        {[0.42, 0.57, 0.72, 0.87, 1.02, 1.17, 1.32].map((y, i) => (
          <line key={i} x1={c*1.04} y1={c*y} x2={c*(i%2===0 ? 1.62 : 1.54)} y2={c*y}
            stroke={color} strokeWidth="0.7" strokeOpacity="0.28"/>
        ))}
        {/* Gold bookmark */}
        <polygon points={`${c*1.40},${c*.22} ${c*1.55},${c*.22} ${c*1.55},${c*.62} ${c*1.475},${c*.54} ${c*1.40},${c*.62}`}
          fill={color} fillOpacity="0.45"/>
      </svg>
    )
  }
  // research — geometric pen / compass
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-bg`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={color} stopOpacity="0.18"/>
          <stop offset="100%" stopColor={color} stopOpacity="0.04"/>
        </radialGradient>
      </defs>
      <circle cx={c} cy={c} r={c*.9} fill={`url(#${uid}-bg)`}/>
      {/* Compass arc */}
      <path d={`M${c*.35},${c*1.55} L${c},${c*.28} L${c*1.65},${c*1.55}`}
        stroke={color} strokeWidth="1.1" strokeOpacity="0.45" strokeLinecap="round" fill="none"/>
      <path d={`M${c*.48},${c*1.20} A${c*.52},${c*.52} 0 0 0 ${c*1.52},${c*1.20}`}
        stroke={color} strokeWidth="0.9" strokeOpacity="0.35" fill="none"/>
      {/* Pencil nib */}
      <polygon points={`${c*.92},${c*.35} ${c*1.08},${c*.35} ${c},${c*.18}`}
        fill={color} fillOpacity="0.55"/>
      {/* Centre rosette */}
      {[0,45,90,135,180,225,270,315].map((a) => (
        <line key={a} x1={c + 4*Math.cos(a*Math.PI/180)} y1={c + 4*Math.sin(a*Math.PI/180)}
          x2={c + 7*Math.cos(a*Math.PI/180)} y2={c + 7*Math.sin(a*Math.PI/180)}
          stroke={color} strokeWidth="0.9" strokeOpacity="0.45"/>
      ))}
      <circle cx={c} cy={c} r="3" fill={color} fillOpacity="0.60"/>
    </svg>
  )
}

/* ─────────────────────────────────────────────────────────────────────────────
   SERVICE CARD
───────────────────────────────────────────────────────────────────────────── */
function ServiceCard({ service, index }: { service: Service; index: number }) {
  const isEven = index % 2 === 0
  return (
    <div
      className="relative overflow-hidden rounded-2xl group"
      style={{
        background:  'white',
        border:      `1px solid ${service.accentColor}22`,
        boxShadow:   'var(--shadow-card)',
        transition:  'box-shadow 0.2s, transform 0.2s',
      }}
    >
      {/* Accent top bar */}
      <div className="h-1 w-full" style={{ background: `linear-gradient(90deg, ${service.accentColor}, ${service.accentColor}55, transparent)` }}/>

      {/* Faint bg khatam */}
      <div className="absolute pointer-events-none" aria-hidden="true" style={{
        right: isEven ? '-6%' : undefined,
        left:  isEven ? undefined : '-6%',
        bottom: '-10%',
        opacity: 0.06,
      }}>
        <KhatamStar size={160} color={service.accentColor} opacity={1} id={`ks-${service.id}`}/>
      </div>

      {/* Arch watermark — top corner */}
      <div className="absolute pointer-events-none" aria-hidden="true" style={{
        top: 12, right: 16, opacity: 0.55,
      }}>
        <ArabesqueArch color={service.accentColor} size={52}/>
      </div>

      <div className="relative z-10 p-6 lg:p-8">
        {/* Arabic label */}
        <p
          className="text-right mb-1"
          style={{ fontFamily: 'Amiri, serif', fontSize: '1.4rem', color: service.accentColor, lineHeight: 1.8, opacity: 0.72 }}
          aria-hidden="true"
        >
          {service.arabicLabel}
        </p>

        {/* Icon + title row */}
        <div className="flex items-start gap-4 mb-4">
          <div
            className="shrink-0 rounded-xl flex items-center justify-center"
            style={{ width: 56, height: 56, background: service.accentLight, padding: 4 }}
          >
            <ServiceIcon type={service.icon} color={service.accentColor} size={48}/>
          </div>
          <div>
            <h2 className="font-bold leading-tight mb-0.5" style={{ fontSize: '1.1rem', color: 'var(--color-ink)' }}>
              {service.title}
            </h2>
            <p
              style={{ fontFamily: 'Jameel Noori Nastaleeq, Amiri, serif', fontSize: '0.85rem', color: service.accentColor, lineHeight: 2.0, opacity: 0.75 }}
              aria-hidden="true"
            >
              {service.titleUrdu}
            </p>
          </div>
        </div>

        {/* Description */}
        <p className="text-sm leading-relaxed mb-5" style={{ color: 'var(--color-ink-muted)' }}>
          {service.desc}
        </p>

        {/* Feature pills */}
        <div className="flex flex-wrap gap-2 mb-5">
          {service.features.map((f) => (
            <span key={f}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium"
              style={{ background: service.accentLight, color: service.accentColor, border: `1px solid ${service.accentColor}22` }}>
              <span style={{ fontSize: '0.5rem' }}>◆</span>
              {f}
            </span>
          ))}
        </div>

        {/* CTA */}
        <a
          href={`mailto:${CONTACT_EMAIL}?subject=Inquiry: ${service.title}`}
          className="inline-flex items-center gap-2 text-sm font-semibold transition-colors"
          style={{ color: service.accentColor }}
        >
          Inquire now
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </a>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────────────────
   STATS ROW
───────────────────────────────────────────────────────────────────────────── */
const STATS = [
  { value: '500+', labelEn: 'Students Enrolled',   labelAr: 'طالب علم'  },
  { value: '12+',  labelEn: 'Qualified Scholars',  labelAr: 'علماء'     },
  { value: '4',    labelEn: 'Core Programmes',     labelAr: 'برامج'     },
  { value: '100%', labelEn: 'Authentic Teaching',  labelAr: 'تعليم أصيل'},
]

/* ─────────────────────────────────────────────────────────────────────────────
   PAGE
───────────────────────────────────────────────────────────────────────────── */
export default function ServicesPage() {
  return (
    <div style={{ backgroundColor: '#f5faf6', backgroundImage: TILE_BG, minHeight: '100vh' }}>

      {/* ══ HERO ═══════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden" style={{ paddingTop: '4rem', paddingBottom: '4rem' }}>

        {/* Layered watercolor bg */}
        <div className="absolute inset-0 pointer-events-none" style={{
          background: `
            radial-gradient(ellipse 75% 70% at 5%   45%, rgba(5,150,105,0.11)  0%, transparent 65%),
            radial-gradient(ellipse 55% 65% at 95%  55%, rgba(217,119,6,0.09)  0%, transparent 65%),
            radial-gradient(ellipse 45% 40% at 52%  5%,  rgba(2,132,199,0.07)  0%, transparent 55%),
            radial-gradient(ellipse 60% 50% at 50% 100%, rgba(124,58,237,0.05) 0%, transparent 55%),
            linear-gradient(168deg, rgba(236,253,245,0.97) 0%, rgba(255,255,255,0.85) 50%, rgba(240,253,244,0.97) 100%)
          `,
        }}/>

        {/* Large mandala — right */}
        <div className="absolute pointer-events-none" aria-hidden="true" style={{
          right: '-4%', top: '50%', transform: 'translateY(-50%)',
          width: 'clamp(260px, 32vw, 440px)', opacity: 0.30,
        }}>
          <MandalaIcon size={440} primary="#059669" accent="#d97706" petal="#6ee7b7" opacity={1} id="svc-hero-r"/>
        </div>

        {/* Small khatam — top left */}
        <div className="absolute pointer-events-none" aria-hidden="true"
          style={{ left: '3%', top: '8%', width: 120, opacity: 0.14 }}>
          <KhatamStar size={120} color="#059669" opacity={1} id="svc-hero-kl"/>
        </div>

        {/* Small khatam — bottom right offset */}
        <div className="absolute pointer-events-none" aria-hidden="true"
          style={{ left: '18%', bottom: '6%', width: 80, opacity: 0.10 }}>
          <KhatamStar size={80} color="#d97706" opacity={1} id="svc-hero-kr"/>
        </div>

        {/* Vignette */}
        <div className="absolute bottom-0 left-0 right-0 h-24 pointer-events-none"
          style={{ background: 'linear-gradient(to bottom, transparent, #f5faf6)' }}/>

        <div className="page-container relative z-10">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 mb-6 text-sm" style={{ color: 'var(--color-ink-muted)' }}>
            <Link href="/" className="hover:text-emerald-700 transition-colors">Home</Link>
            <span style={{ color: 'var(--color-mist-gray)' }}>›</span>
            <span style={{ color: 'var(--color-emerald-600)' }}>Services</span>
          </nav>

          <div className="max-w-2xl">
            {/* Arabic header */}
            <div className="flex items-center gap-3 mb-3" aria-hidden="true">
              <span className="h-px w-8 opacity-25" style={{ background: 'var(--color-emerald-600)' }}/>
              <p style={{ fontFamily: 'Amiri, serif', fontSize: '1.15rem', color: 'var(--color-emerald-700)', lineHeight: 2 }}>
                خدمات ودورات
              </p>
              <span className="h-px w-8 opacity-25" style={{ background: 'var(--color-emerald-600)' }}/>
            </div>

            <h1 className="font-bold leading-tight mb-4"
              style={{ fontSize: 'clamp(2rem, 5vw, 3.2rem)', color: 'var(--color-ink)', letterSpacing: '-0.025em' }}>
              Services &<br/>
              <span style={{ color: 'var(--color-emerald-700)' }}>Courses</span>
            </h1>

            {/* Ornament */}
            <div className="mb-5" aria-hidden="true">
              <OrnamentBand color="#d97706"/>
            </div>

            <p style={{ fontSize: 'clamp(1rem, 2vw, 1.15rem)', color: 'var(--color-ink-muted)', lineHeight: 1.75, maxWidth: '52ch' }}>
              Educational programmes and scholarly consultations rooted in authentic Islamic tradition —
              available to individuals, families, and institutions worldwide.
            </p>

            <div className="flex flex-wrap gap-3 mt-8">
              <a href={`mailto:${CONTACT_EMAIL}`} className="btn btn-primary btn-lg">
                Get in Touch
              </a>
              <a href="#services" className="btn btn-secondary btn-lg">
                View Services ↓
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ══ STATS STRIP ════════════════════════════════════════════════════════ */}
      <div style={{
        background:    'linear-gradient(135deg, var(--color-emerald-800) 0%, var(--color-ink) 100%)',
        borderTop:     '1px solid rgba(52,211,153,0.15)',
        borderBottom:  '1px solid rgba(52,211,153,0.15)',
        overflow:      'hidden',
        position:      'relative',
      }}>
        {/* Tile overlay */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.06]" style={{ backgroundImage: TILE_BG }}/>
        {/* Faint mandala */}
        <div className="absolute pointer-events-none" style={{ right: '-2%', top: '50%', transform: 'translateY(-50%)', width: 200, opacity: 0.07 }}>
          <MandalaIcon size={200} primary="#34d399" accent="#fbbf24" petal="#6ee7b7" opacity={1} id="svc-stats-m"/>
        </div>
        <div className="page-container relative z-10 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map(({ value, labelEn, labelAr }) => (
              <div key={labelEn} className="text-center">
                <p className="font-bold text-white" style={{ fontSize: 'clamp(1.5rem, 4vw, 2.2rem)', lineHeight: 1 }}>{value}</p>
                <p className="text-xs mt-1.5 uppercase tracking-wider" style={{ color: 'rgba(209,250,229,0.60)' }}>{labelEn}</p>
                <p style={{ fontFamily: 'Amiri, serif', fontSize: '0.85rem', color: 'rgba(251,191,36,0.50)', lineHeight: 2 }} aria-hidden="true">{labelAr}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══ SERVICES GRID ══════════════════════════════════════════════════════ */}
      <section id="services" className="page-container py-16">

        {/* Section header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 mb-3" aria-hidden="true">
            <KhatamStar size={18} color="#d97706" opacity={0.65} id="svc-hdr-star"/>
            <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--color-gold-600)' }}>What We Offer</span>
            <KhatamStar size={18} color="#d97706" opacity={0.65} id="svc-hdr-star2"/>
          </div>
          <h2 className="font-bold mb-3" style={{ fontSize: 'clamp(1.5rem, 4vw, 2.2rem)', color: 'var(--color-ink)' }}>
            Our Programmes
          </h2>
          <p className="mx-auto" style={{ maxWidth: '50ch', color: 'var(--color-ink-muted)', fontSize: '0.9375rem' }}>
            From Quran memorisation to scholarly fatawa — every service delivered by verified scholars.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {SERVICES.map((service, i) => (
            <ServiceCard key={service.id} service={service} index={i}/>
          ))}
        </div>
      </section>

      {/* ══ ISLAMIC ART INTERLUDE ══════════════════════════════════════════════ */}
      <section className="relative overflow-hidden py-14">
        {/* Dark bg */}
        <div className="absolute inset-0" style={{
          background: 'linear-gradient(155deg, var(--color-emerald-900, #064e3b) 0%, var(--color-ink) 60%, #0a1f17 100%)',
        }}/>
        <div className="absolute inset-0 opacity-[0.07] pointer-events-none" style={{ backgroundImage: TILE_BG }}/>

        {/* Decorative khatam cluster */}
        <div className="absolute left-0 top-0 bottom-0 flex items-center pointer-events-none" aria-hidden="true"
          style={{ width: 'clamp(140px, 22vw, 260px)', opacity: 0.14 }}>
          <div style={{ position: 'relative', width: '100%', paddingBottom: '100%' }}>
            <div style={{ position: 'absolute', top: '10%', left: '10%', width: '80%' }}>
              <KhatamStar size={200} color="#34d399" opacity={1} id="art-kl1"/>
            </div>
            <div style={{ position: 'absolute', top: '35%', left: '35%', width: '55%' }}>
              <KhatamStar size={140} color="#fbbf24" opacity={1} id="art-kl2"/>
            </div>
          </div>
        </div>

        {/* Right mandala cluster */}
        <div className="absolute right-0 top-0 bottom-0 flex items-center pointer-events-none" aria-hidden="true"
          style={{ width: 'clamp(160px, 24vw, 300px)', opacity: 0.12 }}>
          <MandalaIcon size={300} primary="#34d399" accent="#fbbf24" petal="#6ee7b7" opacity={1} id="art-m-r"/>
        </div>

        <div className="page-container relative z-10 text-center">
          {/* Large Arabic calligraphic quote */}
          <p
            className="mb-4"
            style={{
              fontFamily: 'Amiri, serif',
              fontSize:   'clamp(1.8rem, 5vw, 3rem)',
              color:      'rgba(255,255,255,0.92)',
              lineHeight: 2.2,
              letterSpacing: '0.04em',
            }}
            aria-label="Arabic verse about seeking knowledge"
          >
            طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَىٰ كُلِّ مُسْلِمٍ
          </p>
          <p className="text-sm italic mb-6" style={{ color: 'rgba(209,250,229,0.65)' }}>
            &ldquo;Seeking knowledge is an obligation upon every Muslim.&rdquo; — Hadith
          </p>
          <div className="flex justify-center" aria-hidden="true">
            <OrnamentBand color="#fbbf24"/>
          </div>
        </div>
      </section>

      {/* ══ HOW IT WORKS ═══════════════════════════════════════════════════════ */}
      <section className="page-container py-16">
        <div className="text-center mb-10">
          <h2 className="font-bold mb-2" style={{ fontSize: 'clamp(1.4rem, 3.5vw, 2rem)', color: 'var(--color-ink)' }}>
            How to Get Started
          </h2>
          <p style={{ color: 'var(--color-ink-muted)', fontSize: '0.9375rem' }}>Three simple steps to begin your learning journey</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-4xl mx-auto relative">
          {/* Connector line — desktop only */}
          <div className="hidden sm:block absolute top-7 left-[16%] right-[16%] h-px"
            style={{ background: 'linear-gradient(90deg, transparent, var(--color-emerald-300), var(--color-gold-300), transparent)', opacity: 0.5 }}/>

          {[
            { step: '01', titleAr: 'تواصل', title: 'Contact Us',     desc: 'Send us an email or WhatsApp message describing what you need.' },
            { step: '02', titleAr: 'استشر', title: 'Consultation',   desc: 'We assess your goals and match you with the right scholar or programme.' },
            { step: '03', titleAr: 'ابدأ',  title: 'Start Learning', desc: 'Begin your course or consultation at a time that suits you.' },
          ].map(({ step, titleAr, title, desc }, i) => (
            <div key={step} className="text-center relative">
              {/* Step circle with khatam */}
              <div className="relative inline-flex items-center justify-center mb-4">
                <div style={{ width: 56, height: 56, position: 'relative' }}>
                  <div style={{ position: 'absolute', inset: 0, opacity: 0.25 }}>
                    <KhatamStar size={56} color="#059669" opacity={1} id={`step-k${i}`}/>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="font-bold" style={{ fontSize: '1rem', color: 'var(--color-emerald-700)' }}>{step}</span>
                  </div>
                </div>
              </div>
              <p style={{ fontFamily: 'Amiri, serif', fontSize: '1rem', color: 'var(--color-gold-600)', lineHeight: 2 }} aria-hidden="true">{titleAr}</p>
              <h3 className="font-semibold mb-1" style={{ color: 'var(--color-ink)' }}>{title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--color-ink-muted)' }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══ CTA BAND ════════════════════════════════════════════════════════════ */}
      <div className="page-container pb-16">
        <section className="relative rounded-2xl overflow-hidden" style={{ padding: 'clamp(2rem, 5vw, 3.5rem)' }}>
          <div className="absolute inset-0"
            style={{ background: 'linear-gradient(138deg, var(--color-emerald-800) 0%, var(--color-ink) 55%, #081612 100%)' }}/>
          <div className="absolute inset-0 pointer-events-none" style={{
            background: `
              radial-gradient(ellipse 55% 65% at 8%  50%, rgba(52,211,153,0.12) 0%, transparent 58%),
              radial-gradient(ellipse 45% 55% at 92% 42%, rgba(245,158,11,0.09) 0%, transparent 58%)
            `,
          }}/>
          <div className="absolute inset-0 opacity-[0.055] pointer-events-none" style={{ backgroundImage: TILE_BG }}/>

          {/* Khatam decorations */}
          <div className="absolute pointer-events-none" aria-hidden="true"
            style={{ right: '-2%', top: '50%', transform: 'translateY(-50%)', width: 220, opacity: 0.10 }}>
            <MandalaIcon size={220} primary="#34d399" accent="#fbbf24" petal="#6ee7b7" opacity={1} id="svc-cta-m"/>
          </div>
          <div className="absolute pointer-events-none" aria-hidden="true"
            style={{ left: '-1%', bottom: '-10%', width: 120, opacity: 0.08 }}>
            <KhatamStar size={120} color="#fbbf24" opacity={1} id="svc-cta-k"/>
          </div>

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="text-center md:text-left">
              <p style={{ fontFamily: 'Amiri, serif', fontSize: '1rem', color: 'rgba(251,191,36,0.65)', lineHeight: 2 }} aria-hidden="true">
                تواصل معنا
              </p>
              <h2 className="font-bold text-white mb-2"
                style={{ fontSize: 'clamp(1.3rem, 3vw, 2rem)' }}>
                Ready to Begin Your Journey?
              </h2>
              <p style={{ color: 'rgba(209,250,229,0.70)', fontSize: '0.9375rem', maxWidth: '44ch' }}>
                Reach out today — our team will guide you to the right programme or scholar.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
              <a href={`mailto:${CONTACT_EMAIL}`} className="btn btn-gold btn-lg">
                Contact Us
              </a>
              <Link href="/fatawa" className="btn btn-secondary btn-sm"
                style={{ color: 'rgba(255,255,255,0.80)', borderColor: 'rgba(255,255,255,0.18)', background: 'rgba(255,255,255,0.07)' }}>
                Browse Fatawa
              </Link>
            </div>
          </div>
        </section>
      </div>

    </div>
  )
}