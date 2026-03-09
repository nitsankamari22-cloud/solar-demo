// Source: Power BI report — IEC solar connection approvals
// Extracted via Playwright (fetch_powerbi.py)

export const POWERBI_STATS = [
  { label: "0-15",      approved: 636.3,  partial: 1.4,    limited: 0.9,   rejected: 11.3,   total: 650.0,   pct: 98.3 },
  { label: "15-100",    approved: 1323.9, partial: 180.4,  limited: 110.9, rejected: 244.2,  total: 1859.4,  pct: 86.9 },
  { label: "100-200",   approved: 1664.5, partial: 251.9,  limited: 455.1, rejected: 306.5,  total: 2678.0,  pct: 88.6 },
  { label: "200-630",   approved: 700.6,  partial: 125.7,  limited: 155.0, rejected: 170.3,  total: 1151.6,  pct: 85.2 },
  { label: "630-5000",  approved: 689.6,  partial: 1033.8, limited: 476.5, rejected: 719.9,  total: 2919.8,  pct: 75.3 },
];

// Year-by-year breakdown (all system sizes, national)
export const POWERBI_BY_YEAR = [
  { year: 2020, approved: 1454.2, partial: 246.8,  limited: 72.5,   rejected: 492.0,  pct: 78.3 },
  { year: 2021, approved: 1463.6, partial: 505.2,  limited: 351.8,  rejected: 373.1,  pct: 86.1 },
  { year: 2022, approved: 525.9,  partial: 1323.4, limited: 119.8,  rejected: 579.6,  pct: 77.3 },
  { year: 2023, approved: 374.9,  partial: 829.8,  limited: 22.7,   rejected: 125.4,  pct: 90.7 },
  { year: 2024, approved: 1526.2, partial: 1686.3, limited: 337.9,  rejected: 1673.5, pct: 68.0 },
  { year: 2025, approved: 1041.7, partial: 72.0,   limited: 2387.2, rejected: 2064.9, pct: 62.9 },
];

// Last 2 years combined (2024 + 2025)
export const LAST_2_YEARS = (() => {
  const rows = POWERBI_BY_YEAR.filter(r => r.year >= 2024)
  const approved = rows.reduce((s, r) => s + r.approved, 0)
  const partial  = rows.reduce((s, r) => s + r.partial,  0)
  const limited  = rows.reduce((s, r) => s + r.limited,  0)
  const rejected = rows.reduce((s, r) => s + r.rejected, 0)
  const total    = approved + partial + limited + rejected
  return {
    approved, partial, limited, rejected, total,
    pct: total > 0 ? +((approved + partial + limited) / total * 100).toFixed(1) : 0,
  }
})()

export function getSizeBand(kw) {
  const n = parseFloat(kw)
  if (n <= 15)  return POWERBI_STATS[0]
  if (n <= 100) return POWERBI_STATS[1]
  if (n <= 200) return POWERBI_STATS[2]
  if (n <= 630) return POWERBI_STATS[3]
  return null
}
