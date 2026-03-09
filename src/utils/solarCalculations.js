// Solar calculation constants based on Israeli standards
const KW_PER_SQM = 0.15             // ~1 panel per 6-7 m²
const COST_PER_KW_MIN = 2500        // NIS per kW installed (low estimate)
const COST_PER_KW_MAX = 4000        // NIS per kW installed (high estimate)
const ANNUAL_HOURS = 1659           // annual production hours (Israel average)

// Tiered feed-in tariff (NIS per kWh) by system size band
const TARIFF_TIERS = [
  { max: 15,  rate: 0.48   },
  { max: 100, rate: 0.3731 },
  { max: 300, rate: 0.3437 },
  { max: 630, rate: 0.2844 },
]

function calcAnnualIncome(systemKW) {
  let income = 0
  let prev = 0
  for (const { max, rate } of TARIFF_TIERS) {
    if (systemKW <= prev) break
    const inTier = Math.min(systemKW, max) - prev
    income += inTier * ANNUAL_HOURS * rate
    prev = max
  }
  return income
}

const PRIVATE_MAX_KW = 15  // מסלול ירוק לבית פרטי

// Default roof areas (m²) when user doesn't know — typical Israeli averages
export const DEFAULT_ROOF_AREA = {
  private: 100,
  agricultural: 500,
  industrial: 1500,
  nachlah: 1000,
  greenhouse: 1000,
  other: 80,
}

export function calculateSolar({ propertyType, roofArea }) {
  const roof = parseFloat(roofArea)
  if (!roof || roof <= 0) return null

  const rawSystemSize = roof * KW_PER_SQM
  const systemSizeKW = propertyType === 'private'
    ? Math.min(rawSystemSize, PRIVATE_MAX_KW)
    : rawSystemSize

  const annualProductionKWh = systemSizeKW * ANNUAL_HOURS
  const annualSavingsNIS = calcAnnualIncome(systemSizeKW)
  const systemCostMinNIS = systemSizeKW * COST_PER_KW_MIN
  const systemCostMaxNIS = systemSizeKW * COST_PER_KW_MAX
  const paybackYears = systemCostMaxNIS / annualSavingsNIS

  const monthlyProductionKWh = annualProductionKWh / 12
  const monthlySavingsNIS = annualSavingsNIS / 12
  const co2SavedTonnes = (annualProductionKWh * 0.000468).toFixed(1) // tCO₂/year (Israel grid factor)

  const cappedByRegulation = propertyType === 'private' && rawSystemSize > PRIVATE_MAX_KW

  return {
    systemSizeKW: systemSizeKW.toFixed(1),
    rawSystemSizeKW: rawSystemSize.toFixed(1),
    annualProductionKWh: Math.round(annualProductionKWh).toLocaleString('he-IL'),
    monthlyProductionKWh: Math.round(monthlyProductionKWh).toLocaleString('he-IL'),
    annualSavingsNIS: Math.round(annualSavingsNIS).toLocaleString('he-IL'),
    monthlySavingsNIS: Math.round(monthlySavingsNIS).toLocaleString('he-IL'),
    systemCostMinNIS: Math.round(systemCostMinNIS).toLocaleString('he-IL'),
    systemCostMaxNIS: Math.round(systemCostMaxNIS).toLocaleString('he-IL'),
    paybackYears: paybackYears.toFixed(1),
    co2SavedTonnes,
    cappedByRegulation,
    maxSizeKW: propertyType === 'private' ? PRIVATE_MAX_KW : rawSystemSize,
  }
}

export const PROPERTY_TYPES = [
  { value: 'private', label: 'בית פרטי' },
  { value: 'agricultural', label: 'מבנה חקלאי' },
  { value: 'industrial', label: 'מבנה תעשייתי' },
  { value: 'nachlah', label: 'נחלה א׳' },
  { value: 'greenhouse', label: 'חממות' },
  { value: 'other', label: 'אחר' },
]
