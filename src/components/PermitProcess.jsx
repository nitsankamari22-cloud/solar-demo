import { useEffect, useState } from 'react'

/* ─── SVG Icons ───────────────────────────────────────────── */
const icons = {
  feasibility: (active, green) => {
    const c = active ? '#080d18' : green ? '#10b981' : '#f59e0b'
    const s = active ? '#080d18' : '#7b8db5'
    return (
      <svg viewBox="0 0 32 32" fill="none" width="26" height="26">
        <rect x="4" y="3" width="16" height="20" rx="2" stroke={c} strokeWidth="1.8" />
        <line x1="8" y1="9"  x2="16" y2="9"  stroke={c} strokeWidth="1.6" strokeLinecap="round"/>
        <line x1="8" y1="13" x2="14" y2="13" stroke={c} strokeWidth="1.6" strokeLinecap="round"/>
        <circle cx="22" cy="22" r="5.5" stroke={s} strokeWidth="1.8"/>
        <line x1="26" y1="26" x2="29" y2="29" stroke={s} strokeWidth="2" strokeLinecap="round"/>
        <line x1="20" y1="22" x2="24" y2="22" stroke={s} strokeWidth="1.5" strokeLinecap="round"/>
        <line x1="22" y1="20" x2="22" y2="24" stroke={s} strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    )
  },
  electric: (active, green) => {
    const c = active ? '#080d18' : green ? '#10b981' : '#f59e0b'
    const s = active ? '#080d18' : '#4a5878'
    return (
      <svg viewBox="0 0 32 32" fill="none" width="26" height="26">
        <path d="M18 4 L10 17 H16 L14 28 L24 13 H18 Z" stroke={c} strokeWidth="1.8" strokeLinejoin="round" fill={active ? 'rgba(8,13,24,0.2)' : green ? 'rgba(16,185,129,0.12)' : 'rgba(245,158,11,0.12)'}/>
        <circle cx="6"  cy="26" r="2" fill={s}/>
        <circle cx="26" cy="6"  r="2" fill={s}/>
        <line x1="7" y1="25" x2="11" y2="21" stroke={s} strokeWidth="1.4" strokeLinecap="round" strokeDasharray="2 2"/>
        <line x1="25" y1="7" x2="21" y2="11" stroke={s} strokeWidth="1.4" strokeLinecap="round" strokeDasharray="2 2"/>
      </svg>
    )
  },
  install: (active, green) => {
    const c = active ? '#080d18' : green ? '#10b981' : '#f59e0b'
    const s = active ? '#080d18' : '#7b8db5'
    return (
      <svg viewBox="0 0 32 32" fill="none" width="26" height="26">
        {/* Wrench */}
        <path d="M8 24 L18 14" stroke={c} strokeWidth="2" strokeLinecap="round"/>
        <circle cx="7" cy="25" r="3.5" stroke={c} strokeWidth="1.8"/>
        {/* Solar mini panel */}
        <rect x="17" y="4" width="11" height="7" rx="1.5" stroke={s} strokeWidth="1.6"/>
        <line x1="17" y1="7.5" x2="28" y2="7.5" stroke={s} strokeWidth="1.2"/>
        <line x1="22.5" y1="4" x2="22.5" y2="11" stroke={s} strokeWidth="1.2"/>
        {/* Rays */}
        <line x1="22.5" y1="2" x2="22.5" y2="1" stroke={s} strokeWidth="1.4" strokeLinecap="round"/>
        <line x1="26" y1="3" x2="27" y2="2"  stroke={s} strokeWidth="1.4" strokeLinecap="round"/>
        <line x1="19" y1="3" x2="18" y2="2"  stroke={s} strokeWidth="1.4" strokeLinecap="round"/>
      </svg>
    )
  },
  folder: (active, green) => {
    const c = active ? '#080d18' : green ? '#10b981' : '#f59e0b'
    const s = active ? '#080d18' : '#7b8db5'
    return (
      <svg viewBox="0 0 32 32" fill="none" width="26" height="26">
        <path d="M3 9 C3 7.9 3.9 7 5 7 H12 L14.5 10 H27 C28.1 10 29 10.9 29 12 V24 C29 25.1 28.1 26 27 26 H5 C3.9 26 3 25.1 3 24 Z" stroke={c} strokeWidth="1.8" fill={active ? 'rgba(8,13,24,0.15)' : 'rgba(245,158,11,0.08)'}/>
        <line x1="10" y1="18" x2="22" y2="18" stroke={s} strokeWidth="1.6" strokeLinecap="round"/>
        <line x1="10" y1="22" x2="18" y2="22" stroke={s} strokeWidth="1.6" strokeLinecap="round"/>
        <circle cx="25" cy="9" r="5" fill={active ? '#d97706' : '#1a2540'} stroke={c} strokeWidth="1.5"/>
        <line x1="25" y1="7" x2="25" y2="11" stroke={active ? '#080d18' : c} strokeWidth="1.6" strokeLinecap="round"/>
        <line x1="23" y1="9"  x2="27" y2="9"  stroke={active ? '#080d18' : c} strokeWidth="1.6" strokeLinecap="round"/>
      </svg>
    )
  },
  permit: (active, green) => {
    const c = active ? '#080d18' : green ? '#10b981' : '#f59e0b'
    const s = active ? '#080d18' : '#7b8db5'
    return (
      <svg viewBox="0 0 32 32" fill="none" width="26" height="26">
        <rect x="5" y="3" width="18" height="24" rx="2" stroke={c} strokeWidth="1.8"/>
        <line x1="9" y1="10" x2="19" y2="10" stroke={s} strokeWidth="1.5" strokeLinecap="round"/>
        <line x1="9" y1="14" x2="19" y2="14" stroke={s} strokeWidth="1.5" strokeLinecap="round"/>
        <line x1="9" y1="18" x2="15" y2="18" stroke={s} strokeWidth="1.5" strokeLinecap="round"/>
        <circle cx="23" cy="23" r="6" fill={active ? '#d97706' : '#1a2540'} stroke={c} strokeWidth="1.5"/>
        <path d="M20 23 L22 25 L26 21" stroke={active ? '#080d18' : '#10b981'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    )
  },
  solar: (active, green) => {
    const c = active ? '#080d18' : green ? '#10b981' : '#f59e0b'
    const r = active ? '#080d18' : green ? '#10b981' : '#fbbf24'
    return (
      <svg viewBox="0 0 32 32" fill="none" width="26" height="26">
        <rect x="3" y="12" width="26" height="14" rx="2" stroke={c} strokeWidth="1.8"/>
        <line x1="3"  y1="19" x2="29" y2="19" stroke={c} strokeWidth="1.4"/>
        <line x1="12" y1="12" x2="12" y2="26" stroke={c} strokeWidth="1.4"/>
        <line x1="20" y1="12" x2="20" y2="26" stroke={c} strokeWidth="1.4"/>
        <circle cx="16" cy="6" r="3" stroke={r} strokeWidth="1.6"/>
        <line x1="16" y1="2"  x2="16" y2="1"  stroke={r} strokeWidth="1.5" strokeLinecap="round"/>
        <line x1="20" y1="3"  x2="21" y2="2"  stroke={r} strokeWidth="1.5" strokeLinecap="round"/>
        <line x1="22" y1="6"  x2="23" y2="6"  stroke={r} strokeWidth="1.5" strokeLinecap="round"/>
        <line x1="12" y1="3"  x2="11" y2="2"  stroke={r} strokeWidth="1.5" strokeLinecap="round"/>
        <line x1="10" y1="6"  x2="9"  y2="6"  stroke={r} strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    )
  },
  grid: (active, green) => {
    const c = active ? '#080d18' : green ? '#10b981' : '#f59e0b'
    const s = active ? '#080d18' : '#7b8db5'
    const d = active ? '#080d18' : '#4a5878'
    return (
      <svg viewBox="0 0 32 32" fill="none" width="26" height="26">
        <circle cx="16" cy="16" r="4" stroke={c} strokeWidth="1.8"/>
        <circle cx="5"  cy="8"  r="2.5" stroke={s} strokeWidth="1.5"/>
        <circle cx="27" cy="8"  r="2.5" stroke={s} strokeWidth="1.5"/>
        <circle cx="5"  cy="24" r="2.5" stroke={s} strokeWidth="1.5"/>
        <circle cx="27" cy="24" r="2.5" stroke={s} strokeWidth="1.5"/>
        <line x1="7"  y1="9"  x2="13" y2="14" stroke={d} strokeWidth="1.4" strokeLinecap="round"/>
        <line x1="25" y1="9"  x2="19" y2="14" stroke={d} strokeWidth="1.4" strokeLinecap="round"/>
        <line x1="7"  y1="23" x2="13" y2="18" stroke={d} strokeWidth="1.4" strokeLinecap="round"/>
        <line x1="25" y1="23" x2="19" y2="18" stroke={d} strokeWidth="1.4" strokeLinecap="round"/>
        <circle cx="16" cy="16" r="2" fill={c}/>
      </svg>
    )
  },
  checkShield: (active) => (
    <svg viewBox="0 0 32 32" fill="none" width="26" height="26">
      <path d="M16 3 L27 7 V15 C27 21.5 22 27 16 29 C10 27 5 21.5 5 15 V7 Z"
        stroke={active ? '#080d18' : '#10b981'} strokeWidth="1.8"
        fill={active ? 'rgba(8,13,24,0.2)' : 'rgba(16,185,129,0.1)'}/>
      <path d="M11 16 L14 19 L21 12"
        stroke={active ? '#080d18' : '#10b981'} strokeWidth="2.2"
        strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
}

/* ─── Step definitions ────────────────────────────────────── */
const PRIVATE_STEPS = [
  { icon: 'checkShield', title: 'בדיקת זכאות לפטור', desc: 'וידוא שהמערכת עד 15kW ועומדת בתנאי הפטור מהיתר בנייה' },
  { icon: 'electric',    title: 'תשובת מחלק חח"י',   desc: 'הגשת בקשה לחיבור לרשת וקבלת אישור מחלק' },
  { icon: 'install',     title: 'התקנה ע"י קבלן מורשה', desc: 'התקנת פאנלים, אינוורטר וחיבור חשמלי' },
  { icon: 'grid',        title: 'חיבור והפעלה',       desc: 'חיבור לרשת החשמל והפעלה מסחרית' },
]

const OTHER_STEPS = [
  { icon: 'feasibility', title: 'בדיקת היתכנות רגולטורית', desc: 'בדיקה האם הנכס עומד בתנאי הסף' },
  { icon: 'electric',    title: 'אישור מחלק חח"י',          desc: 'קבלת תשובת מחלק לחיבור לרשת' },
  { icon: 'folder',      title: 'בקשה לתיק מידע',           desc: 'פנייה לועדה המקומית לתיק תכנוני' },
  { icon: 'permit',      title: 'הוצאת היתר בנייה',         desc: 'תוכניות הנדסיות והגשה לועדה' },
  { icon: 'solar',       title: 'קבלת היתר והקמה',          desc: 'התקנת הפאנלים והמערכת המלאה' },
  { icon: 'grid',        title: 'חיבור לגריד',              desc: 'הפעלה מסחרית וייצור אנרגיה' },
]

/* ─── Component ───────────────────────────────────────────── */
export default function PermitProcess({ propertyType = 'private' }) {
  const isGreenTrack = ['private', 'agricultural', 'industrial'].includes(propertyType)
  const STEPS        = isGreenTrack ? PRIVATE_STEPS : OTHER_STEPS
  const green        = isGreenTrack

  // Reset animation when track switches
  const [revealed, setRevealed]         = useState(0)
  const [activeStep, setActiveStep]     = useState(0)
  const [lineProgress, setLineProgress] = useState([])

  useEffect(() => {
    setRevealed(0)
    setActiveStep(0)
    setLineProgress(Array(STEPS.length - 1).fill(0))
  }, [propertyType])

  // Reveal steps
  useEffect(() => {
    if (revealed >= STEPS.length) return
    const t = setTimeout(() => setRevealed(v => v + 1), revealed === 0 ? 400 : 220)
    return () => clearTimeout(t)
  }, [revealed, STEPS.length])

  // Animate connector lines
  useEffect(() => {
    const idx = revealed - 2
    if (idx < 0 || idx >= STEPS.length - 1) return
    const t = setTimeout(() => {
      setLineProgress(prev => { const n = [...prev]; n[idx] = 100; return n })
    }, 60)
    return () => clearTimeout(t)
  }, [revealed, STEPS.length])

  // Cycle active highlight
  useEffect(() => {
    if (revealed < STEPS.length) return
    const interval = setInterval(() => setActiveStep(v => (v + 1) % STEPS.length), 1800)
    return () => clearInterval(interval)
  }, [revealed, STEPS.length])

  const accentColor    = green ? '#10b981' : 'var(--accent)'
  const accentDim      = green ? 'rgba(16,185,129,0.1)' : 'var(--accent-dim)'
  const accentBorder   = green ? 'rgba(16,185,129,0.25)' : 'rgba(245,158,11,0.2)'
  const accentGlow     = green ? 'rgba(16,185,129,0.35)' : 'rgba(245,158,11,0.35)'
  const accentRing     = green ? 'rgba(16,185,129,0.38)' : 'rgba(245,158,11,0.38)'
  const activeBg       = green ? 'linear-gradient(135deg, #10b981, #059669)' : 'linear-gradient(135deg, #f59e0b, #d97706)'
  const activeTextCard = green ? 'rgba(16,185,129,0.07)' : 'rgba(245,158,11,0.07)'
  const activeCardBdr  = green ? 'rgba(16,185,129,0.28)' : 'rgba(245,158,11,0.28)'
  const lineGrad       = green
    ? 'linear-gradient(to left, #10b981, rgba(16,185,129,0.35))'
    : 'linear-gradient(to left, var(--accent), rgba(245,158,11,0.35))'

  return (
    <div className="card overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base flex-shrink-0"
          style={{ background: accentDim, border: `1px solid ${accentBorder}` }}>
          🗺️
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>תהליך הרישוי</h2>
            {propertyType === 'private' && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full"
                style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981', border: '1px solid rgba(16,185,129,0.25)' }}>
                ✓ מסלול ירוק — פטור מהיתר בנייה
              </span>
            )}
            {(propertyType === 'agricultural' || propertyType === 'industrial') && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full"
                style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981', border: '1px solid rgba(16,185,129,0.25)' }}>
                ✓ פטור מהיתר בנייה — שימוש בהיתר המבנה הקיים
              </span>
            )}
          </div>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {propertyType === 'private'
              ? 'בית פרטי עד 15kW — מסלול פשוט ומהיר'
              : propertyType === 'agricultural'
              ? 'מבנה חקלאי — משתמש בהיתר המבנה הקיים'
              : propertyType === 'industrial'
              ? 'מבנה תעשייתי — משתמש בהיתר המבנה הקיים'
              : 'נחלה א׳ \u00a0·\u00a0 חממות — נדרש היתר בנייה'}
          </p>
        </div>
      </div>

      {/* Horizontal timeline */}
      <div className="overflow-x-auto pb-2">
        <div style={{ minWidth: `${STEPS.length * 130}px`, position: 'relative', padding: '0 12px' }}>

          {/* Grey track */}
          <div style={{
            position: 'absolute', top: '56px',
            right: `calc(100% / ${STEPS.length * 2})`,
            left:  `calc(100% / ${STEPS.length * 2})`,
            height: '2px', background: 'var(--border)', zIndex: 0,
          }} />

          {/* Animated fill + dot per segment */}
          {STEPS.slice(0, -1).map((_, i) => {
            const seg   = 100 / (STEPS.length - 1)
            const right = (STEPS.length - 2 - i) * seg
            return (
              <div key={i} style={{
                position: 'absolute', top: '55px',
                right:  `calc(100%/${STEPS.length * 2} + ${right}%)`,
                width:  `${seg}%`,
                height: '4px', overflow: 'hidden', zIndex: 1,
              }}>
                <div style={{
                  position: 'absolute', top: 0, right: 0, bottom: 0,
                  width: `${lineProgress[i] ?? 0}%`,
                  background: lineGrad,
                  transition: 'width 0.5s ease', borderRadius: '2px',
                }} />
                {lineProgress[i] === 100 && (
                  <div style={{
                    position: 'absolute', top: '50%', transform: 'translateY(-50%)',
                    width: '7px', height: '7px', borderRadius: '50%',
                    background: '#fff',
                    boxShadow: `0 0 8px 3px ${accentGlow}`,
                    animation: 'flowLeft 1.8s linear infinite',
                    animationDelay: `${i * 0.3}s`,
                  }} />
                )}
              </div>
            )
          })}

          {/* Steps grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${STEPS.length}, 1fr)`,
            gap: '8px', position: 'relative', zIndex: 2,
          }}>
            {STEPS.map((step, i) => {
              const isActive  = i === activeStep && revealed >= STEPS.length
              const isVisible = revealed > i
              return (
                <div key={i} style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
                  opacity:   isVisible ? 1 : 0,
                  transform: isVisible ? 'translateY(0) scale(1)' : 'translateY(20px) scale(0.88)',
                  transition: 'opacity 0.45s cubic-bezier(.22,1,.36,1), transform 0.45s cubic-bezier(.22,1,.36,1)',
                  transitionDelay: `${i * 0.06}s`,
                }}>

                  {/* Step number */}
                  <div style={{
                    height: '22px', minWidth: '22px', borderRadius: '11px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    padding: '0 7px', fontSize: '11px', fontWeight: 800, letterSpacing: '0.02em',
                    background: isActive ? accentColor : 'var(--bg-surface)',
                    color:      isActive ? '#080d18'   : 'var(--text-muted)',
                    border: `1.5px solid ${isActive ? accentColor : 'var(--border)'}`,
                    transition: 'all 0.4s ease',
                  }}>
                    {i + 1}
                  </div>

                  {/* Circle */}
                  <div style={{
                    width: '52px', height: '52px', borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0, position: 'relative',
                    background: isActive ? activeBg : 'var(--bg-card-2)',
                    border: `2px solid ${isActive ? accentColor : 'var(--border)'}`,
                    boxShadow: isActive ? `0 0 0 5px ${accentDim}, 0 0 22px ${accentGlow}` : 'none',
                    transition: 'all 0.4s ease', zIndex: 3,
                  }}>
                    {icons[step.icon]?.(isActive, green)}
                    {isActive && (
                      <div style={{
                        position: 'absolute', inset: '-8px', borderRadius: '50%',
                        border: `2px solid ${accentRing}`,
                        animation: 'pulseRing 1s ease-out infinite',
                        pointerEvents: 'none',
                      }} />
                    )}
                  </div>

                  {/* Text card */}
                  <div style={{
                    background: isActive ? activeTextCard : 'var(--bg-surface)',
                    border: `1px solid ${isActive ? activeCardBdr : 'var(--border)'}`,
                    borderRadius: '12px', padding: '10px 8px',
                    textAlign: 'center', width: '100%', transition: 'all 0.4s ease',
                  }}>
                    <p style={{
                      fontSize: '13px', fontWeight: 700,
                      color: isActive ? accentColor : 'var(--text-primary)',
                      lineHeight: 1.35, marginBottom: '5px', transition: 'color 0.4s ease',
                    }}>
                      {step.title}
                    </p>
                    <p style={{ fontSize: '11.5px', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                      {step.desc}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes flowLeft {
          0%   { right: -8px; opacity: 0; }
          10%  { opacity: 1; }
          90%  { opacity: 1; }
          100% { right: calc(100% + 8px); opacity: 0; }
        }
        @keyframes pulseRing {
          0%   { transform: scale(1);   opacity: 0.7; }
          100% { transform: scale(1.5); opacity: 0; }
        }
      `}</style>
    </div>
  )
}
