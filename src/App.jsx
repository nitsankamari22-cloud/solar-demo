import { useState } from 'react'
import InputForm from './components/InputForm'
import ResultsSection from './components/ResultsSection'
import PermitProcess from './components/PermitProcess'
import { calculateSolar } from './utils/solarCalculations'

export default function App() {
  const [results, setResults] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [lastInput, setLastInput] = useState(null)
  const [selectedPropertyType, setSelectedPropertyType] = useState('private')

  async function handleSubmit(formData) {
    setIsLoading(true)
    setResults(null)
    await new Promise(r => setTimeout(r, 900))
    const calculated = calculateSolar(formData)
    setLastInput(formData)
    setResults(calculated)
    setIsLoading(false)
    setTimeout(() => {
      document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 100)
  }

  function handleReset() {
    setResults(null)
    setLastInput(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-base)', color: 'var(--text-primary)' }}>

      {/* Header */}
      <header style={{ borderBottom: '1px solid var(--border)', background: 'rgba(8,13,24,0.9)', backdropFilter: 'blur(12px)' }}
        className="sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xl"
              style={{ background: 'var(--accent-dim)', border: '1px solid rgba(245,158,11,0.3)' }}>
              ☀️
            </div>
            <div>
              <div className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>בודק פוטנציאל סולארי</div>
              <div className="text-xs font-medium" style={{ color: 'var(--accent)' }}>בדיקת היתכנות מהירה לנכסים בישראל</div>
            </div>
          </div>
          {results && (
            <button onClick={handleReset} className="btn-secondary text-sm">
              ← בדיקה חדשה
            </button>
          )}
        </div>
      </header>

      {/* Hero */}
      {!results && !isLoading && (
        <div className="hero-bg py-16 px-5 text-center" style={{ borderBottom: '1px solid var(--border)' }}>
          <div className="max-w-2xl mx-auto space-y-5">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold fade-up fade-up-1"
              style={{ background: 'var(--accent-dim)', border: '1px solid rgba(245,158,11,0.25)', color: 'var(--accent)' }}>
              ⚡ מופעל על בסיס נתוני חח"י רשמיים
            </div>

            <h1 className="text-4xl sm:text-5xl font-black leading-tight fade-up fade-up-2"
              style={{ color: 'var(--text-primary)' }}>
              בדיקת היתכנות<br />
              <span style={{ color: 'var(--accent)' }}>לפרוייקט</span>
            </h1>

            <p className="text-base leading-relaxed fade-up fade-up-3" style={{ color: 'var(--text-secondary)' }}>
              הזן את פרטי הנכס וקבל תוך שניות הערכת גודל מערכת, חיסכון שנתי, עלויות,
              היסטוריית תשובות מחלק ביישוב שלך ובדיקת היתכנות רגולטורית.
            </p>

            <div className="flex flex-wrap justify-center gap-4 text-sm fade-up fade-up-4">
              {[
                { icon: '✦', text: 'מבוסס רגולציה עדכנית' },
                { icon: '✦', text: 'נתוני חח״י רשמיים' },
                { icon: '✦', text: 'ללא עלות' },
              ].map(f => (
                <span key={f.text} className="flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
                  <span style={{ color: 'var(--accent)' }}>{f.icon}</span> {f.text}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main */}
      <main className="max-w-5xl mx-auto px-4 py-10 space-y-8">
        <InputForm onSubmit={handleSubmit} isLoading={isLoading} onPropertyTypeChange={setSelectedPropertyType} />

        {!results && !isLoading && <PermitProcess propertyType={selectedPropertyType} />}

        {isLoading && (
          <div className="card flex flex-col items-center gap-5 py-16">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-2 animate-spin"
                style={{ borderColor: 'var(--border)', borderTopColor: 'var(--accent)' }} />
              <div className="absolute inset-3 rounded-full"
                style={{ background: 'var(--accent-dim)' }} />
            </div>
            <div className="text-center space-y-1">
              <p className="font-semibold text-lg" style={{ color: 'var(--text-primary)' }}>מחשב פוטנציאל סולארי...</p>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>בודק נתוני קרינה, גבולות רגולטוריים ועלויות</p>
            </div>
          </div>
        )}

        {results && lastInput && (
          <div id="results">
            <ResultsSection
              results={results}
              address={lastInput.address}
              propertyType={lastInput.propertyType}
              roofArea={lastInput.roofArea}
              unknownArea={lastInput.unknownArea}
            />
          </div>
        )}
      </main>

      <footer className="text-center py-8 text-xs" style={{ color: 'var(--text-muted)', borderTop: '1px solid var(--border)' }}>
        © 2025 בודק פוטנציאל סולארי · כל הנתונים הם הערכה בלבד ואינם מהווים ייעוץ מקצועי
      </footer>
    </div>
  )
}
