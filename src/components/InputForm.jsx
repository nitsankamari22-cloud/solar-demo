import { useState, useEffect, useRef } from 'react'
import { PROPERTY_TYPES, DEFAULT_ROOF_AREA } from '../utils/solarCalculations'

export default function InputForm({ onSubmit, isLoading, onPropertyTypeChange }) {
  const [address, setAddress] = useState('')
  const [propertyType, setPropertyType] = useState('private')
  const [roofArea, setRoofArea] = useState('')
  const [unknownArea, setUnknownArea] = useState(false)
  const [errors, setErrors] = useState({})
  const [acknowledgedCap, setAcknowledgedCap] = useState(false)
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const debounceRef = useRef(null)
  const wrapperRef  = useRef(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClick(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function fetchSuggestions(query) {
    clearTimeout(debounceRef.current)
    if (query.length < 2) { setSuggestions([]); return }
    debounceRef.current = setTimeout(async () => {
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=il&limit=6&addressdetails=1&accept-language=he`
        const res  = await fetch(url, { headers: { 'Accept-Language': 'he' } })
        const data = await res.json()
        const results = data.map(item => {
          const a = item.address
          const parts = [
            a.road && a.house_number ? `${a.road} ${a.house_number}` : a.road,
            a.city || a.town || a.village || a.suburb,
          ].filter(Boolean)
          return { label: parts.join(', ') || item.display_name.split(',').slice(0, 2).join(','), full: item.display_name }
        }).filter((v, i, arr) => arr.findIndex(x => x.label === v.label) === i)
        setSuggestions(results)
        setShowSuggestions(true)
      } catch {
        setSuggestions([])
      }
    }, 350)
  }

  function handleAddressChange(val) {
    setAddress(val)
    fetchSuggestions(val)
  }

  function selectSuggestion(label) {
    setAddress(label)
    setSuggestions([])
    setShowSuggestions(false)
  }

  const showPrivateCap = propertyType === 'private' && !unknownArea && parseFloat(roofArea) * 0.15 > 15

  function validate() {
    const errs = {}
    if (!address.trim()) errs.address = 'נא להזין כתובת'
    if (!unknownArea && (!roofArea || parseFloat(roofArea) <= 0))
      errs.roofArea = 'נא להזין שטח חיובי'
    return errs
  }

  function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    const area = unknownArea ? DEFAULT_ROOF_AREA[propertyType] ?? 80 : roofArea
    onSubmit({ address, propertyType, roofArea: area, unknownArea })
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-6" noValidate>
      <div className="flex items-center gap-3 mb-2">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
          style={{ background: 'var(--accent-dim)', border: '1px solid rgba(245,158,11,0.2)' }}>
          🏠
        </div>
        <div>
          <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>פרטי הנכס</h2>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>הזן את פרטי הנכס לקבלת הערכת פוטנציאל סולארי</p>
        </div>
      </div>

      {/* Address */}
      <div ref={wrapperRef} className="relative">
        <label className="label" htmlFor="address">כתובת הנכס</label>
        <input
          id="address"
          type="text"
          className="input-field"
          placeholder="לדוגמה: רחוב הרצל 10, תל אביב"
          value={address}
          onChange={e => handleAddressChange(e.target.value)}
          onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
          autoComplete="off"
        />
        {showSuggestions && suggestions.length > 0 && (
          <ul className="absolute z-50 w-full mt-1 rounded-xl overflow-hidden shadow-2xl"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            {suggestions.map((s, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => selectSuggestion(s.label)}
                  className="w-full text-right px-4 py-2.5 text-sm transition-colors"
                  style={{ color: 'var(--text-primary)', background: 'transparent' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-2)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <span style={{ color: 'var(--accent)' }}>📍</span> {s.label}
                </button>
              </li>
            ))}
          </ul>
        )}
        {errors.address && <p className="text-sm mt-1.5" style={{ color: 'var(--error)' }}>{errors.address}</p>}
      </div>

      {/* Property type */}
      <div>
        <label className="label">סוג הנכס</label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {PROPERTY_TYPES.map(pt => (
            <button
              key={pt.value}
              type="button"
              onClick={() => { setPropertyType(pt.value); setAcknowledgedCap(false); onPropertyTypeChange?.(pt.value) }}
              className="py-2.5 px-3 rounded-xl text-sm font-medium transition-all duration-200"
              style={propertyType === pt.value ? {
                background: 'var(--accent)',
                color: '#080d18',
                fontWeight: 700,
                border: '1px solid var(--accent)',
              } : {
                background: 'var(--bg-surface)',
                color: 'var(--text-secondary)',
                border: '1px solid var(--border)',
              }}
            >
              {pt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Roof area */}
      <div className="space-y-3">
        <label className="label">שטח גג / שטח פנל זמין (מ״ר)</label>

        <label className="flex items-center gap-2.5 cursor-pointer w-fit">
          <div
            onClick={() => {
              setUnknownArea(!unknownArea)
              if (!unknownArea) setErrors(prev => ({ ...prev, roofArea: undefined }))
              setAcknowledgedCap(false)
            }}
            className="w-5 h-5 rounded-md flex items-center justify-center cursor-pointer transition-all"
            style={unknownArea ? {
              background: 'var(--accent)',
              border: '2px solid var(--accent)',
            } : {
              background: 'transparent',
              border: '2px solid var(--text-muted)',
            }}
          >
            {unknownArea && <span className="text-xs font-bold" style={{ color: '#080d18' }}>✓</span>}
          </div>
          <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>לא יודע / לא בטוח</span>
          {unknownArea && (
            <span className="text-xs px-2.5 py-1 rounded-full font-medium"
              style={{ background: 'var(--accent-dim)', color: 'var(--accent)', border: '1px solid rgba(245,158,11,0.2)' }}>
              ממוצע: {DEFAULT_ROOF_AREA[propertyType]} מ״ר
            </span>
          )}
        </label>

        {!unknownArea && (
          <div>
            <input
              id="roofArea"
              type="number"
              min="1"
              step="1"
              className="input-field"
              placeholder="לדוגמה: 80"
              value={roofArea}
              onChange={e => { setRoofArea(e.target.value); setAcknowledgedCap(false) }}
            />
            {errors.roofArea && <p className="text-sm mt-1.5" style={{ color: 'var(--error)' }}>{errors.roofArea}</p>}

            {showPrivateCap && (
              <div className="mt-3 rounded-xl p-4 space-y-3"
                style={{ background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.25)' }}>
                <p className="text-sm" style={{ color: '#fbbf24' }}>
                  ⚠️ המסלול הירוק לבתים פרטיים הוא למערכות של עד <strong>15 kW</strong>. הבדיקה תחושב עם מערכת בגודל 15 kW.
                </p>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <div
                    onClick={() => setAcknowledgedCap(!acknowledgedCap)}
                    className="mt-0.5 w-5 h-5 rounded-md flex items-center justify-center cursor-pointer flex-shrink-0 transition-all"
                    style={acknowledgedCap ? {
                      background: 'var(--accent)',
                      border: '2px solid var(--accent)',
                    } : {
                      background: 'transparent',
                      border: '2px solid rgba(245,158,11,0.4)',
                    }}
                  >
                    {acknowledgedCap && <span className="text-xs font-bold" style={{ color: '#080d18' }}>✓</span>}
                  </div>
                  <span className="text-sm font-medium" style={{ color: '#fbbf24' }}>
                    הבנתי — אמשיך עם מערכת של עד 15 kW
                  </span>
                </label>
              </div>
            )}
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={isLoading || (showPrivateCap && !acknowledgedCap)}
        className="btn-primary w-full text-base"
        style={{ fontSize: '1rem', padding: '0.875rem' }}
      >
        {isLoading ? (
          <>
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            מחשב...
          </>
        ) : (
          <>☀️ בדוק פוטנציאל סולארי</>
        )}
      </button>
    </form>
  )
}
