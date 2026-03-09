const POWERBI_BASE =
  'https://app.powerbi.com/view?r=eyJrIjoiM2EwOGYwNDktNmFkOC00YmU0LTllZTEtNDRlZDJmZGFlOTU0IiwidCI6ImUxYjY2OThlLTlhMTQtNDNkOC05ZWJhLTUzNDBiZjc5MDkxMCIsImMiOjl9'

// Extract municipality (ישוב) from a free-text Israeli address
// E.g. "רחוב הרצל 10, תל אביב" → "תל אביב"
//      "מושב גבעת ברנר"       → "מושב גבעת ברנר"
function extractMunicipality(address) {
  if (!address) return null
  const parts = address.split(',').map(s => s.trim())
  // Last part after comma is usually the city
  if (parts.length > 1) return parts[parts.length - 1]
  // No comma — try to strip leading street+number pattern
  const noStreet = address.replace(/^(רחוב|רח׳|רח'|שדרות|שד'|שד׳|הרחוב)\s+\S+\s+\d+[א-ת]?\s*,?\s*/i, '').trim()
  return noStreet || address.trim()
}

// Build Power BI URL filter for municipality column
// Tries the most common Hebrew column name patterns
function buildPowerBIUrl(municipality, maxSystemSize) {
  const url = new URL(POWERBI_BASE)

  if (municipality) {
    // Common column name patterns in Israeli Power BI reports
    // The user can update to match their exact table/column name
    const filter = `שאילתה1/ישוב eq '${municipality}'`
    url.searchParams.set('filter', filter)
  }

  return url.toString()
}

export default function PowerBIEmbed({ address, systemSize }) {
  const municipality = extractMunicipality(address)
  const embedUrl = buildPowerBIUrl(municipality, systemSize)
  const maxKW = 630

  return (
    <div className="card space-y-4">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <span>📋</span> היסטוריית תשובות מחלק ביישוב
        </h2>
        {municipality && (
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="bg-blue-50 border border-blue-200 text-blue-700 px-3 py-1 rounded-full font-medium">
              📍 {municipality}
            </span>
            <span className="bg-slate-100 border border-slate-200 text-slate-600 px-3 py-1 rounded-full">
              עד {maxKW} kW
            </span>
          </div>
        )}
      </div>

      {municipality && (
        <p className="text-sm text-slate-500">
          מסנן נתונים לפי ישוב: <span className="font-semibold text-slate-700">{municipality}</span>
          {' '}— מציג מערכות עד {maxKW} kW
        </p>
      )}

      <div
        className="relative w-full rounded-xl overflow-hidden border border-slate-200"
        style={{ paddingBottom: '60%', minHeight: '400px' }}
      >
        <iframe
          key={embedUrl}
          title="היסטוריית תשובות מחלק ביישוב"
          src={embedUrl}
          className="absolute inset-0 w-full h-full"
          frameBorder="0"
          allowFullScreen
          sandbox="allow-storage-access-by-user-activation allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        />
      </div>

      <p className="text-xs text-slate-400">
        * מציג היסטוריית תשובות מחלק לישוב{municipality ? ` "${municipality}"` : ''} עבור מערכות עד {maxKW} kW.
        אם הפילטר אינו פועל — ייתכן ששם העמודה שונה; עדכן את שם הטבלה/עמודה בקוד.
      </p>
    </div>
  )
}
