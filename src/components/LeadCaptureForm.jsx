import { useState } from 'react'

const inputStyle = {
  width: '100%',
  background: 'var(--bg-surface)',
  border: '1px solid var(--border)',
  borderRadius: '10px',
  padding: '0.75rem 1rem',
  color: 'var(--text-primary)',
  fontFamily: 'Heebo, sans-serif',
  fontSize: '0.9375rem',
  outline: 'none',
  transition: 'border-color 0.2s, box-shadow 0.2s',
}

function Field({ id, label, type = 'text', dir, placeholder, value, onChange, error }) {
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <input
        id={id} type={type} dir={dir} placeholder={placeholder}
        value={value} onChange={onChange}
        style={inputStyle}
        onFocus={e => { e.target.style.borderColor = 'var(--accent)'; e.target.style.boxShadow = '0 0 0 3px var(--accent-dim)' }}
        onBlur={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none' }}
      />
      {error && <p className="text-sm mt-1.5" style={{ color: 'var(--error)' }}>{error}</p>}
    </div>
  )
}

export default function LeadCaptureForm({ address, propertyType, systemSize }) {
  const [clientType, setClientType] = useState('private')
  const [submitted, setSubmitted]   = useState(false)
  const [errors, setErrors]         = useState({})
  const [privateForm, setPrivateForm] = useState({ name: '', phone: '', email: '' })
  const [solarForm, setSolarForm]     = useState({ company: '', contact: '', phone: '' })

  function validatePrivate() {
    const errs = {}
    if (!privateForm.name.trim()) errs.name = 'נא להזין שם'
    if (!privateForm.phone.trim() || !/^0\d{8,9}$/.test(privateForm.phone.replace(/[-\s]/g, '')))
      errs.phone = 'נא להזין מספר טלפון תקין'
    if (privateForm.email && !/\S+@\S+\.\S+/.test(privateForm.email))
      errs.email = 'כתובת מייל לא תקינה'
    return errs
  }

  function validateSolar() {
    const errs = {}
    if (!solarForm.company.trim()) errs.company = 'נא להזין שם חברה'
    if (!solarForm.contact.trim()) errs.contact = 'נא להזין שם איש קשר'
    if (!solarForm.phone.trim() || !/^0\d{8,9}$/.test(solarForm.phone.replace(/[-\s]/g, '')))
      errs.phone = 'נא להזין מספר טלפון תקין'
    return errs
  }

  function handleSubmit(e) {
    e.preventDefault()
    const errs = clientType === 'private' ? validatePrivate() : validateSolar()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="card flex flex-col items-center text-center gap-4 py-12">
        <div className="w-16 h-16 rounded-full flex items-center justify-center text-3xl"
          style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.3)' }}>
          ✅
        </div>
        <h3 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>תודה על פנייתך!</h3>
        <p className="max-w-sm text-sm" style={{ color: 'var(--text-secondary)' }}>
          {clientType === 'private'
            ? 'נציג שלנו יצור איתך קשר בהקדם עם הצעת מחיר מפורטת למערכת הסולארית.'
            : 'צוות ההיתרים שלנו יצור איתך קשר בהקדם להמשך הליך ההיתר.'}
        </p>
        <button onClick={() => setSubmitted(false)} className="btn-secondary mt-2">פנייה חדשה</button>
      </div>
    )
  }

  return (
    <div className="card space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base"
          style={{ background: 'var(--accent-dim)', border: '1px solid rgba(245,158,11,0.2)' }}>
          📬
        </div>
        <div>
          <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
            {clientType === 'private' ? 'השארת פרטים להצעת מחיר' : 'הצעת מחיר להוצאת היתר / טיפול בהליך הרישוי'}
          </h2>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>ניצור איתך קשר בהקדם</p>
        </div>
      </div>

      {/* Toggle */}
      <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}>
        {[{ value: 'private', label: 'לקוח פרטי' }, { value: 'solar', label: 'חברת סולאר' }].map(t => (
          <button
            key={t.value}
            type="button"
            onClick={() => { setClientType(t.value); setErrors({}) }}
            className="flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200"
            style={clientType === t.value ? {
              background: 'var(--bg-card-2)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border)',
            } : {
              background: 'transparent',
              color: 'var(--text-muted)',
              border: '1px solid transparent',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {clientType === 'private' ? (
          <>
            <Field id="name" label="שם מלא" placeholder="ישראל ישראלי"
              value={privateForm.name} onChange={e => setPrivateForm(p => ({ ...p, name: e.target.value }))} error={errors.name} />
            <Field id="phone" label="טלפון" type="tel" dir="ltr" placeholder="050-0000000"
              value={privateForm.phone} onChange={e => setPrivateForm(p => ({ ...p, phone: e.target.value }))} error={errors.phone} />
            <Field id="email" label="אימייל (אופציונלי)" type="email" dir="ltr" placeholder="example@email.com"
              value={privateForm.email} onChange={e => setPrivateForm(p => ({ ...p, email: e.target.value }))} error={errors.email} />
            <button type="submit" className="btn-primary w-full" style={{ fontSize: '1rem', padding: '0.875rem' }}>
              ☀️ קבלת הצעת מחיר
            </button>
          </>
        ) : (
          <>
            <Field id="company" label="שם החברה" placeholder="חברת סולאר בע״מ"
              value={solarForm.company} onChange={e => setSolarForm(p => ({ ...p, company: e.target.value }))} error={errors.company} />
            <Field id="contact" label="איש קשר" placeholder="שם מלא"
              value={solarForm.contact} onChange={e => setSolarForm(p => ({ ...p, contact: e.target.value }))} error={errors.contact} />
            <Field id="solarPhone" label="טלפון" type="tel" dir="ltr" placeholder="050-0000000"
              value={solarForm.phone} onChange={e => setSolarForm(p => ({ ...p, phone: e.target.value }))} error={errors.phone} />
            <button type="submit" className="btn-primary w-full" style={{ fontSize: '1rem', padding: '0.875rem' }}>
              📄 הוצאת היתר
            </button>
          </>
        )}
        <input type="hidden" value={address} />
        <input type="hidden" value={propertyType} />
        <input type="hidden" value={systemSize} />
      </form>
    </div>
  )
}
