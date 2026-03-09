import { POWERBI_STATS } from '../data/powerbiStats'
import { DISTRICT_STATS, CITY_TO_DISTRICT } from '../data/districtStats'
import { ALL_SETTLEMENTS_TO_DISTRICT } from '../data/allSettlements'
import { CITY_APPROVALS } from '../data/cityApprovals'

// Normalize Hebrew spelling variations
function nh(s) {
  return s
    .replace(/יי/g, 'י')      // double yod  (נהרייה → נהריה)
    .replace(/וו/g, 'ו')      // double vav
    .replace(/\u05be/g, ' ')  // maqaf → space
    .trim()
}

// Build normalized lookup tables so all three dicts are queryable by normalized key
// normApprovals[normalizedCity] = approval data
// normDistrict[normalizedCity]  = district name
// normDisplay[normalizedCity]   = preferred display name (CITY_APPROVALS spelling wins)
const normApprovals = {}
const normDistrict  = {}
const normDisplay   = {}

for (const [k, v] of Object.entries(ALL_SETTLEMENTS_TO_DISTRICT)) {
  normDistrict[nh(k)] = v
  normDisplay[nh(k)]  = normDisplay[nh(k)] || k
}
for (const [k, v] of Object.entries(CITY_TO_DISTRICT)) {
  normDistrict[nh(k)] = v
  normDisplay[nh(k)]  = k   // district keys take precedence for display
}
for (const [k, v] of Object.entries(CITY_APPROVALS)) {
  normApprovals[nh(k)] = v
  normDisplay[nh(k)]   = k  // approval keys take highest precedence for display
}

const allNormKeys = [...new Set([
  ...Object.keys(normApprovals),
  ...Object.keys(normDistrict),
])]

// Returns a normalized city key, or null
function findSettlement(address) {
  if (!address) return null
  const addr = address.trim()
  const parts = addr.split(',').map(s => s.trim()).filter(Boolean)
  for (let i = parts.length - 1; i >= 0; i--) {
    const n = nh(parts[i])
    if (normApprovals[n] || normDistrict[n]) return n
  }
  // Substring fallback over normalized keys
  const normAddr = nh(addr)
  let best = null
  for (const nk of allNormKeys) {
    if (normAddr.includes(nk) && (!best || nk.length > best.length)) best = nk
  }
  return best
}

function bandKey(kw) {
  const n = parseFloat(kw)
  if (n <= 15)  return '0-15'
  if (n <= 100) return '15-100'
  if (n <= 200) return '100-200'
  if (n <= 630) return '200-630'
  return '630-5000'
}

function pricingBandLabel(kw) {
  const n = parseFloat(kw)
  if (n <= 15)  return '0–14 kW'
  if (n <= 100) return '15–100 kW'
  if (n <= 300) return '100–300 kW'
  return '300–630 kW'
}

const SEGMENTS = [
  { key: 'approved', color: '#10b981', label: 'חיובית' },
  { key: 'partial',  color: '#3b82f6', label: 'חיובית חלקית' },
  { key: 'limited',  color: '#f59e0b', label: 'חיובית מוגבלת' },
  { key: 'rejected', color: '#ef4444', label: 'שלילית' },
]

function StackedBar({ data }) {
  const total = data.total || (data.approved + data.partial + data.limited + data.rejected)
  if (!total) return null
  return (
    <div className="space-y-2">
      <div className="flex h-3 rounded-full overflow-hidden gap-0.5">
        {SEGMENTS.map(({ key, color }) => {
          const w = (data[key] / total) * 100
          return w > 0.5 ? (
            <div key={key} className="h-full" style={{ width: `${w}%`, background: color }} />
          ) : null
        })}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {SEGMENTS.map(({ key, color, label }) => {
          const pct = (data[key] / total) * 100
          if (pct < 0.5) return null
          return (
            <div key={key} className="flex items-center gap-1.5 text-xs">
              <span className="w-2 h-2 rounded-sm flex-shrink-0" style={{ background: color }} />
              <span style={{ color: 'var(--text-muted)' }}>{label}</span>
              <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>{pct.toFixed(0)}%</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function ApprovalCard({ data, bandLabel, subtitle, isFallback }) {
  const total = data.total || (data.approved + data.partial + data.limited + data.rejected)
  const pct   = total > 0 ? +((data.approved / total) * 100).toFixed(1) : 0
  const isHigh   = pct >= 70
  const isMedium = pct >= 45

  const borderColor = isHigh ? 'rgba(16,185,129,0.35)' : isMedium ? 'rgba(245,158,11,0.35)' : 'rgba(239,68,68,0.3)'
  const bgGradient  = isHigh
    ? 'linear-gradient(135deg, var(--bg-card) 0%, rgba(16,185,129,0.06) 100%)'
    : isMedium
    ? 'linear-gradient(135deg, var(--bg-card) 0%, rgba(245,158,11,0.06) 100%)'
    : 'linear-gradient(135deg, var(--bg-card) 0%, rgba(239,68,68,0.05) 100%)'
  const pctColor  = isHigh ? '#10b981' : isMedium ? '#f59e0b' : '#ef4444'
  const tagBg     = isHigh ? 'rgba(16,185,129,0.12)' : isMedium ? 'rgba(245,158,11,0.12)' : 'rgba(239,68,68,0.12)'
  const tagColor  = isHigh ? '#10b981' : isMedium ? '#f59e0b' : '#ef4444'
  const verdict   = isHigh ? 'סיכוי גבוה לאישור' : isMedium ? 'סיכוי בינוני לאישור' : 'סיכוי נמוך לאישור'

  return (
    <div className="rounded-2xl p-5 space-y-4" style={{ border: `1px solid ${borderColor}`, background: bgGradient }}>
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider mb-0.5" style={{ color: 'var(--text-muted)' }}>טווח גודל מערכת</p>
          <p className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{bandLabel}</p>
          {subtitle && <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{subtitle}</p>}
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full" style={{ background: tagBg, color: tagColor }}>
          {verdict}
        </span>
      </div>

      <div className="flex items-center justify-center gap-6 py-3">
        <div className="text-center">
          <p className="text-5xl font-black tabular-nums leading-none number-glow" style={{ color: pctColor }}>
            {pct}%
          </p>
          <p className="text-xs mt-1.5" style={{ color: 'var(--text-muted)' }}>תשובות חיוביות</p>
        </div>
        <div className="w-px self-stretch" style={{ background: 'var(--border)' }} />
        <div className="text-center">
          <p className="text-5xl font-black tabular-nums leading-none" style={{ color: 'var(--text-primary)' }}>
            {total >= 1 ? Math.round(total).toLocaleString('he-IL') : total.toFixed(2)}
          </p>
          <p className="text-xs mt-1.5" style={{ color: 'var(--text-muted)' }}>מספר מתקנים</p>
        </div>
      </div>

      <StackedBar data={data} />

      {isFallback && (
        <p className="text-xs text-center" style={{ color: 'var(--text-muted)' }}>* נתון ארצי — אין נתוני ישוב ספציפי לטווח זה</p>
      )}
    </div>
  )
}

export default function ApprovalHistory({ address, systemSize }) {
  const normKey      = findSettlement(address)            // normalized key
  const municipality = normKey ? normDisplay[normKey] : null  // display name
  const cityData     = normKey ? normApprovals[normKey] : null
  const district     = normKey ? normDistrict[normKey] : null

  const band         = bandKey(systemSize)
  const bandLabel    = pricingBandLabel(systemSize)
  const cityBandData = cityData?.bands?.[band]
  const nationalBand = POWERBI_STATS.find(b => b.label === band)
  const districtData = district ? DISTRICT_STATS[district] : null

  const displayData        = cityBandData || (districtData ? null : nationalBand)
  const isCityData         = !!cityBandData
  const isDistrictFallback = !cityBandData && !!districtData

  return (
    <div className="card space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
          style={{ background: 'var(--accent-dim)', border: '1px solid rgba(245,158,11,0.2)' }}>
          📋
        </div>
        <div>
          <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>היסטוריית תשובות מחלק</h2>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>נתוני חח״י רשמיים לפי ישוב ורמת הספק</p>
        </div>
      </div>

      {municipality ? (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>📍 {municipality}</span>
          {district && (
            <span className="text-xs px-2.5 py-0.5 rounded-full" style={{ background: 'var(--bg-surface)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
              מחוז {district}
            </span>
          )}
          {isCityData && (
            <span className="text-xs px-2.5 py-0.5 rounded-full font-medium" style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981' }}>
              ✓ נתוני ישוב ספציפי
            </span>
          )}
        </div>
      ) : address ? (
        <div className="rounded-xl p-3 text-sm" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
          ישוב לא זוהה מהכתובת שהוזנה
        </div>
      ) : null}

      {cityBandData ? (
        <ApprovalCard data={cityBandData} bandLabel={bandLabel} subtitle={`נתוני ${municipality}`} isFallback={false} />
      ) : isDistrictFallback ? (
        <ApprovalCard data={districtData} bandLabel={bandLabel} subtitle={`נתוני מחוז ${district} (אין נתוני ישוב לטווח זה)`} isFallback={false} />
      ) : nationalBand ? (
        <ApprovalCard data={nationalBand} bandLabel={bandLabel} subtitle={null} isFallback={true} />
      ) : municipality ? (
        <div className="rounded-xl p-3 text-sm" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
          אין נתוני מחלק עבור ישוב זה
        </div>
      ) : null}

      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
        * מקור: Power BI חברת חשמל — נתוני מחלק סולארי
      </p>
    </div>
  )
}
