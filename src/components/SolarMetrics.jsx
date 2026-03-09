export default function SolarMetrics({ results, unknownArea }) {
  const metrics = [
    {
      icon: '⚡',
      label: 'גודל מערכת מוצעת',
      value: `${results.systemSizeKW}`,
      unit: 'kW',
      highlight: true,
    },
    {
      icon: '🌞',
      label: 'ייצור שנתי משוער',
      value: results.annualProductionKWh,
      unit: 'kWh',
      sub: `כ-${results.monthlyProductionKWh} kWh לחודש`,
    },
    {
      icon: '💰',
      label: 'הכנסה שנתית משוערת',
      value: `₪${results.annualSavingsNIS}`,
      unit: '',
      sub: `כ-₪${results.monthlySavingsNIS} לחודש`,
      highlight: true,
    },
    {
      icon: '🏗️',
      label: 'עלות התקנה משוערת',
      value: `₪${results.systemCostMinNIS} – ₪${results.systemCostMaxNIS}`,
      unit: '',
      sub: 'טווח עלות (חומרים + התקנה)',
    },
    {
      icon: '📅',
      label: 'תקופת החזר השקעה',
      value: results.paybackYears,
      unit: 'שנים',
      sub: 'על בסיס מחירי חשמל נוכחיים',
      highlight: true,
    },
    {
      icon: '🌿',
      label: 'הפחתת CO₂',
      value: results.co2SavedTonnes,
      unit: 'טון/שנה',
      sub: 'תרומה לסביבה',
    },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
          style={{ background: 'var(--accent-dim)', border: '1px solid rgba(245,158,11,0.2)' }}>
          📊
        </div>
        <div>
          <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>תוצאות החישוב</h2>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>על בסיס נתוני קרינה ורגולציה ישראלית</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map((m, i) => (
          <div
            key={i}
            className={`metric-card fade-up`}
            style={{
              animationDelay: `${i * 0.06}s`,
              ...(m.highlight ? {
                borderColor: 'rgba(245,158,11,0.35)',
                background: 'linear-gradient(135deg, var(--bg-card) 0%, rgba(245,158,11,0.05) 100%)',
              } : {}),
            }}
          >
            <span className="text-2xl">{m.icon}</span>
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              {m.label}
            </p>
            <p className="text-2xl font-black number-glow"
              style={{ color: m.highlight ? 'var(--accent)' : 'var(--text-primary)' }}>
              {m.value}
              {m.unit && <span className="text-sm font-medium ms-1.5" style={{ color: 'var(--text-secondary)' }}>{m.unit}</span>}
            </p>
            {m.sub && (
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{m.sub}</p>
            )}
          </div>
        ))}
      </div>

      {unknownArea && (
        <div className="rounded-xl px-4 py-3 text-sm"
          style={{ background: 'var(--info-dim)', border: '1px solid rgba(59,130,246,0.2)', color: '#93c5fd' }}>
          ℹ️ החישוב מבוסס על שטח גג ממוצע לסוג נכס זה. לתוצאה מדויקת יותר, הזן את השטח בפועל.
        </div>
      )}
      <p className="text-xs text-center" style={{ color: 'var(--text-muted)' }}>
        * החישובים הם הערכה בלבד, בהתבסס על תקן ישראלי של 5.5 שעות שיא ביום.
      </p>
    </div>
  )
}
