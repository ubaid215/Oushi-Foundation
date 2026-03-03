// app/(public)/contact/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import { CONTACT_EMAIL } from '@/constants/services'

export const metadata: Metadata = {
  title:       'Contact Us — Oushi Foundation',
  description: 'Get in touch with Oushi Foundation — for inquiries, courses, consultations, or general questions.',
  alternates:  { canonical: '/contact' },
}

/* ─── Tile BG ─────────────────────────────────────────────────────────────── */
const TILE_BG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Cg transform='translate(40,40)' stroke='%2334d399' stroke-width='0.55' fill='none' opacity='0.11'%3E%3Cpolygon points='0,-22 15.6,-15.6 22,0 15.6,15.6 0,22 -15.6,15.6 -22,0 -15.6,-15.6'/%3E%3Crect x='-11' y='-11' width='22' height='22'/%3E%3Crect x='-11' y='-11' width='22' height='22' transform='rotate(45)'/%3E%3Cline x1='0' y1='-22' x2='0' y2='22'/%3E%3Cline x1='-22' y1='0' x2='22' y2='0'/%3E%3C/g%3E%3Ccircle cx='0' cy='0' r='1.1' fill='%23f59e0b' opacity='0.10'/%3E%3Ccircle cx='80' cy='80' r='1.1' fill='%23f59e0b' opacity='0.10'/%3E%3C/svg%3E")`

/* ═══════════════════════════════════════════════════════════════════════════
   SVG COMPONENTS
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

function GoldDivider({ color = '#d97706' }: { color?: string }) {
  const w = 240
  return (
    <svg width={w} height="24" viewBox={`0 0 ${w} 24`} fill="none" aria-hidden="true">
      {[w*.12,w*.25,w*.38,w*.50,w*.62,w*.75,w*.88].map((x)=>(
        <g key={x} transform={`translate(${x},12)`}>
          <rect x="-3.5" y="-3.5" width="7" height="7" transform="rotate(45)" fill={color} fillOpacity="0.22"/>
          <rect x="-2"   y="-2"   width="4" height="4" transform="rotate(45)" fill={color} fillOpacity="0.40"/>
        </g>
      ))}
      <line x1={w*.12} y1="12" x2={w*.88} y2="12" stroke={color} strokeWidth="0.5" strokeOpacity="0.22"/>
      {[w*.06,w*.94].map(cx=>(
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

/* ─── Contact channel card ──────────────────────────────────────────────── */
function ChannelCard({ icon, labelAr, labelEn, value, href, color }: {
  icon: React.ReactNode; labelAr: string; labelEn: string; value: string; href: string; color: string
}) {
  return (
    <a href={href} target={href.startsWith('http') ? '_blank' : undefined}
      rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
      className="group relative rounded-2xl overflow-hidden block"
      style={{ background: 'white', border: `1px solid ${color}22`, boxShadow: 'var(--shadow-card)', padding: '1.5rem', textDecoration: 'none', transition: 'box-shadow 0.2s, transform 0.2s' }}>
      {/* Faint khatam bg */}
      <div className="absolute pointer-events-none" style={{ right: '-8%', bottom: '-8%', width: 90, opacity: 0.06 }}>
        <KhatamStar size={90} color={color} id={`ch-k-${labelEn}`}/>
      </div>
      {/* Top accent bar */}
      <div className="h-0.5 rounded-full w-8 mb-4" style={{ background: color }}/>
      {/* Icon circle */}
      <div className="rounded-xl mb-3 flex items-center justify-center" style={{ width: 44, height: 44, background: `${color}14` }}>
        <span style={{ color }}>{icon}</span>
      </div>
      <p style={{ fontFamily: 'Amiri, serif', fontSize: '0.85rem', color, lineHeight: 2, opacity: 0.65 }} aria-hidden="true">{labelAr}</p>
      <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: 'var(--color-ink-muted)' }}>{labelEn}</p>
      <p className="font-semibold text-sm group-hover:underline" style={{ color: 'var(--color-ink)', wordBreak: 'break-all' }}>{value}</p>
    </a>
  )
}

/* ─── Input / Textarea shared style ─────────────────────────────────────── */
const inputStyle: React.CSSProperties = {
  width:        '100%',
  padding:      '0.75rem 1rem',
  borderRadius: '0.75rem',
  border:       '1px solid var(--color-mist-gray)',
  background:   'rgba(255,255,255,0.80)',
  color:        'var(--color-ink)',
  fontSize:     '0.9375rem',
  lineHeight:   1.6,
  outline:      'none',
  transition:   'border-color 0.2s, box-shadow 0.2s',
  fontFamily:   'inherit',
}

/* ─── Subject options ────────────────────────────────────────────────────── */
const SUBJECTS = [
  'General Inquiry',
  'Online Courses',
  'Scholarly Consultation',
  'Quran Classes',
  'Research & Writing',
  'Fatawa Question',
  'Partnership / Institution',
  'Other',
]

/* ═══════════════════════════════════════════════════════════════════════════
   PAGE
═══════════════════════════════════════════════════════════════════════════ */
export default function ContactPage() {
  return (
    <div style={{ backgroundColor: '#f5faf6', backgroundImage: TILE_BG, minHeight: '100vh' }}>

      {/* ══ HERO ═══════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden" style={{ paddingTop: '4rem', paddingBottom: '4rem' }}>
        <div className="absolute inset-0 pointer-events-none" style={{
          background: `
            radial-gradient(ellipse 75% 70% at 5%   45%, rgba(5,150,105,0.12)  0%, transparent 65%),
            radial-gradient(ellipse 55% 60% at 95%  55%, rgba(217,119,6,0.09)  0%, transparent 65%),
            linear-gradient(168deg, rgba(236,253,245,0.97) 0%, rgba(255,255,255,0.85) 50%, rgba(240,253,244,0.97) 100%)
          `,
        }}/>
        {/* Mandala right */}
        <div className="absolute pointer-events-none" style={{ right: '-4%', top: '50%', transform: 'translateY(-50%)', width: 'clamp(260px,32vw,440px)', opacity: 0.28 }}>
          <MandalaIcon size={440} primary="#059669" accent="#d97706" petal="#6ee7b7" id="cnt-hero-m"/>
        </div>
        {/* Khatam tl */}
        <div className="absolute pointer-events-none" style={{ left: '2%', top: '6%', width: 100, opacity: 0.12 }}>
          <KhatamStar size={100} color="#059669" id="cnt-hero-k"/>
        </div>
        {/* Vignette */}
        <div className="absolute bottom-0 left-0 right-0 h-24 pointer-events-none" style={{ background: 'linear-gradient(to bottom, transparent, #f5faf6)' }}/>

        <div className="page-container relative z-10">
          <nav className="flex items-center gap-2 mb-6 text-sm" style={{ color: 'var(--color-ink-muted)' }}>
            <Link href="/" className="hover:text-emerald-700 transition-colors">Home</Link>
            <span style={{ color: 'var(--color-mist-gray)' }}>›</span>
            <span style={{ color: 'var(--color-emerald-600)' }}>Contact</span>
          </nav>

          <div className="max-w-xl">
            <div className="flex items-center gap-3 mb-3" aria-hidden="true">
              <span className="h-px w-8 opacity-25" style={{ background: 'var(--color-emerald-600)' }}/>
              <p style={{ fontFamily: 'Amiri, serif', fontSize: '1.1rem', color: 'var(--color-emerald-700)', lineHeight: 2 }}>تواصل معنا</p>
              <span className="h-px w-8 opacity-25" style={{ background: 'var(--color-emerald-600)' }}/>
            </div>
            <h1 className="font-bold mb-4" style={{ fontSize: 'clamp(2rem,5vw,3.2rem)', color: 'var(--color-ink)', letterSpacing: '-0.025em', lineHeight: 1.15 }}>
              Get in Touch
            </h1>
            <div className="mb-5" aria-hidden="true"><GoldDivider/></div>
            <p style={{ fontSize: 'clamp(1rem,2vw,1.1rem)', color: 'var(--color-ink-muted)', lineHeight: 1.8, maxWidth: '50ch' }}>
              Whether you have a question, want to enrol in a course, or need a scholarly consultation —
              we're here to help. We respond to all inquiries within 2–3 business days.
            </p>
          </div>
        </div>
      </section>

      {/* ══ CHANNELS + FORM ════════════════════════════════════════════════════ */}
      <div className="page-container pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-10 max-w-5xl mx-auto">

          {/* ─── Left: info panel ─── */}
          <div className="space-y-8">

            {/* Contact channels */}
            <div>
              <h2 className="font-bold mb-5" style={{ fontSize: '1.2rem', color: 'var(--color-ink)' }}>
                Contact Channels
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <ChannelCard
                  icon={<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M2.5 5.5h15v10a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1v-10Z" stroke="currentColor" strokeWidth="1.4" fill="none"/><path d="M2.5 5.5 10 11l7.5-5.5" stroke="currentColor" strokeWidth="1.4"/></svg>}
                  labelAr="البريد" labelEn="Email" value={CONTACT_EMAIL}
                  href={`mailto:${CONTACT_EMAIL}`} color="#059669"
                />
                <ChannelCard
                  icon={<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M4 2h3l1.5 4-1.75 1.75A12 12 0 0 0 10.25 12L12 10.5l4 1.5v3A1.5 1.5 0 0 1 14.5 16.5C7.5 16.5 3.5 12.5 3.5 5.5A1.5 1.5 0 0 1 4 2Z" stroke="currentColor" strokeWidth="1.4" fill="none"/></svg>}
                  labelAr="واتساب" labelEn="WhatsApp" value="Contact via WhatsApp"
                  href={`https://wa.me/?text=Assalamu+Alaykum`} color="#25d366"
                />
                <ChannelCard
                  icon={<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.4"/><path d="M10 6v4l2.5 2.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>}
                  labelAr="التوقيت" labelEn="Response Time" value="2–3 business days"
                  href={`mailto:${CONTACT_EMAIL}`} color="#d97706"
                />
                <ChannelCard
                  icon={<svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M10 2C6.69 2 4 4.69 4 8c0 4.5 6 10 6 10s6-5.5 6-10c0-3.31-2.69-6-6-6Z" stroke="currentColor" strokeWidth="1.4" fill="none"/><circle cx="10" cy="8" r="2" stroke="currentColor" strokeWidth="1.4" fill="none"/></svg>}
                  labelAr="المقر" labelEn="Location" value="Pakistan · Online Worldwide"
                  href="#" color="#0284c7"
                />
              </div>
            </div>

            {/* FAQ links */}
            <div className="relative rounded-2xl overflow-hidden" style={{ background: 'white', border: '1px solid var(--color-emerald-100)', boxShadow: 'var(--shadow-card)', padding: '1.5rem' }}>
              {/* Faint mandala */}
              <div className="absolute pointer-events-none" style={{ right: '-5%', top: '50%', transform: 'translateY(-50%)', width: 140, opacity: 0.06 }}>
                <MandalaIcon size={140} primary="#059669" accent="#f59e0b" petal="#34d399" id="cnt-info-m"/>
              </div>
              <div className="relative z-10">
                <p style={{ fontFamily: 'Amiri, serif', fontSize: '0.9rem', color: 'var(--color-gold-600)', lineHeight: 2 }} aria-hidden="true">قبل التواصل</p>
                <h3 className="font-semibold mb-3" style={{ color: 'var(--color-ink)' }}>Quick Links</h3>
                <p className="text-sm mb-4" style={{ color: 'var(--color-ink-muted)' }}>
                  Your question might already be answered in our resources:
                </p>
                <div className="space-y-2">
                  {[
                    { href: '/fatawa',   label: 'Browse Fatawa',          ar: 'الفتاوى'  },
                    { href: '/articles', label: 'Read Articles',           ar: 'المقالات' },
                    { href: '/books',    label: 'Download Free Books',     ar: 'الكتب'    },
                    { href: '/services', label: 'View Courses & Services', ar: 'الخدمات'  },
                  ].map(({ href, label, ar }) => (
                    <Link key={href} href={href}
                      className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-emerald-50 transition-colors group"
                      style={{ color: 'var(--color-ink)', textDecoration: 'none' }}>
                      <div className="flex items-center gap-2">
                        <span style={{ color: 'var(--color-gold-500)', fontSize: '0.55rem' }}>◆</span>
                        <span className="text-sm">{label}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span style={{ fontFamily: 'Amiri, serif', fontSize: '0.8rem', color: 'var(--color-ink-muted)', lineHeight: 2, opacity: 0.60 }} aria-hidden="true">{ar}</span>
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="opacity-40 group-hover:opacity-70 transition-opacity">
                          <path d="M2 6h8M6.5 2.5l3.5 3.5-3.5 3.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Hadith quote */}
            <div className="relative overflow-hidden rounded-2xl" style={{
              background: 'linear-gradient(135deg, var(--color-emerald-800), var(--color-ink))',
              padding: '1.75rem',
            }}>
              <div className="absolute inset-0 opacity-[0.06] pointer-events-none" style={{ backgroundImage: TILE_BG }}/>
              <div className="absolute pointer-events-none" style={{ right: '-5%', top: '50%', transform: 'translateY(-50%)', width: 130, opacity: 0.10 }}>
                <KhatamStar size={130} color="#fbbf24" id="cnt-q-k"/>
              </div>
              <div className="relative z-10">
                <p style={{ fontFamily: 'Amiri, serif', fontSize: 'clamp(1.2rem,3vw,1.5rem)', color: 'rgba(255,255,255,0.90)', lineHeight: 2.3, direction: 'rtl', textAlign: 'right' }}>
                  وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ
                </p>
                <p className="text-sm mt-2 italic" style={{ color: 'rgba(209,250,229,0.60)' }}>
                  "When My servants ask you about Me — I am near." — Surah Al-Baqarah 2:186
                </p>
              </div>
            </div>
          </div>

          {/* ─── Right: Contact form ─── */}
          <div className="relative">
            <div className="sticky top-6">
              <div className="relative rounded-2xl overflow-hidden"
                style={{ background: 'white', border: '1px solid var(--color-emerald-100)', boxShadow: '0 4px 40px rgba(5,150,105,0.08)' }}>
                {/* Emerald top bar */}
                <div className="h-1 w-full" style={{ background: 'linear-gradient(90deg, var(--color-emerald-500), var(--color-gold-400), var(--color-emerald-400))' }}/>
                {/* Faint mandala behind form */}
                <div className="absolute pointer-events-none" style={{ right: '-10%', bottom: '-5%', width: 220, opacity: 0.04 }}>
                  <MandalaIcon size={220} primary="#059669" accent="#f59e0b" petal="#34d399" id="cnt-form-m"/>
                </div>

                <div className="relative z-10 p-6 lg:p-8">
                  <div className="mb-6">
                    <p style={{ fontFamily: 'Amiri, serif', fontSize: '0.9rem', color: 'var(--color-gold-600)', lineHeight: 2 }} aria-hidden="true">أرسل رسالة</p>
                    <h2 className="font-bold" style={{ fontSize: '1.3rem', color: 'var(--color-ink)' }}>Send a Message</h2>
                    <p className="text-sm mt-1" style={{ color: 'var(--color-ink-muted)' }}>
                      All fields marked <span style={{ color: 'var(--color-emerald-600)' }}>*</span> are required.
                    </p>
                  </div>

                  {/* NOTE: This is a server component. Wire this form to a server action or API route. */}
                  <form action={`mailto:${CONTACT_EMAIL}`} method="GET" className="space-y-4">

                    {/* Name row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: 'var(--color-ink-muted)' }}>
                          First Name <span style={{ color: 'var(--color-emerald-600)' }}>*</span>
                        </label>
                        <input type="text" name="firstName" required placeholder="Muhammad"
                          style={inputStyle} className="focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400"/>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: 'var(--color-ink-muted)' }}>
                          Last Name
                        </label>
                        <input type="text" name="lastName" placeholder="Ali"
                          style={inputStyle} className="focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400"/>
                      </div>
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: 'var(--color-ink-muted)' }}>
                        Email Address <span style={{ color: 'var(--color-emerald-600)' }}>*</span>
                      </label>
                      <input type="email" name="email" required placeholder="you@example.com"
                        style={inputStyle} className="focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400"/>
                    </div>

                    {/* Subject */}
                    <div>
                      <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: 'var(--color-ink-muted)' }}>
                        Subject <span style={{ color: 'var(--color-emerald-600)' }}>*</span>
                      </label>
                      <select name="subject" required style={{ ...inputStyle, appearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 14 14'%3E%3Cpath d='M3 5l4 4 4-4' stroke='%23888' stroke-width='1.4' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center' }}>
                        <option value="">Select a subject…</option>
                        {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>

                    {/* Message */}
                    <div>
                      <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: 'var(--color-ink-muted)' }}>
                        Message <span style={{ color: 'var(--color-emerald-600)' }}>*</span>
                      </label>
                      <textarea name="message" required rows={5} placeholder="Write your message here — in English or Urdu/Arabic if you prefer…"
                        style={{ ...inputStyle, resize: 'vertical', minHeight: 120 }}
                        className="focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400"/>
                    </div>

                    {/* Urdu / Arabic note */}
                    <p className="text-xs" style={{ color: 'var(--color-ink-muted)' }}>
                      <span style={{ fontFamily: 'Amiri, serif', fontSize: '0.85rem', lineHeight: 2 }}>يمكنك الكتابة بالعربية أو الأردية</span>
                      {' '}— You may also write in Urdu or Arabic.
                    </p>

                    {/* Submit */}
                    <button type="submit"
                      className="btn btn-primary w-full text-center"
                      style={{ padding: '0.85rem 1.5rem', fontSize: '0.9375rem', fontWeight: 600 }}>
                      <span>Send Message</span>
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ display: 'inline', marginLeft: 8, verticalAlign: 'middle' }}>
                        <path d="M2 8h12M9.5 3.5 14 8l-4.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                  </form>

                  {/* Footer note */}
                  <p className="text-xs text-center mt-4" style={{ color: 'var(--color-ink-muted)' }}>
                    Or email us directly at{' '}
                    <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium hover:underline" style={{ color: 'var(--color-emerald-600)' }}>
                      {CONTACT_EMAIL}
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ══ CTA BAND ════════════════════════════════════════════════════════════ */}
      <div className="page-container pb-16">
        <section className="relative rounded-2xl overflow-hidden" style={{ padding: 'clamp(2rem,5vw,3rem)' }}>
          <div className="absolute inset-0" style={{ background: 'linear-gradient(138deg, var(--color-emerald-800) 0%, var(--color-ink) 55%, #081612 100%)' }}/>
          <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 55% 65% at 8% 50%, rgba(52,211,153,0.10) 0%, transparent 58%), radial-gradient(ellipse 45% 55% at 92% 42%, rgba(245,158,11,0.08) 0%, transparent 58%)' }}/>
          <div className="absolute inset-0 opacity-[0.055] pointer-events-none" style={{ backgroundImage: TILE_BG }}/>
          <div className="absolute pointer-events-none" style={{ right: '-2%', top: '50%', transform: 'translateY(-50%)', width: 200, opacity: 0.10 }}>
            <MandalaIcon size={200} primary="#34d399" accent="#fbbf24" petal="#6ee7b7" id="cnt-cta-m"/>
          </div>
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
            <div>
              <p style={{ fontFamily: 'Amiri, serif', fontSize: '1rem', color: 'rgba(251,191,36,0.60)', lineHeight: 2 }} aria-hidden="true">تعلم واستفسر</p>
              <h2 className="font-bold text-white mb-1" style={{ fontSize: 'clamp(1.2rem,3vw,1.8rem)' }}>Explore Our Resources</h2>
              <p style={{ color: 'rgba(209,250,229,0.65)', fontSize: '0.9375rem' }}>
                Thousands of free fatawa, books, and articles — available right now.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link href="/fatawa"   className="btn btn-gold">Browse Fatawa</Link>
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