/**
 * Power BI final scraper — fetches city × band × answerType → COUNT of installations
 * Run: node scraper/powerbi_final.mjs
 */
import { chromium } from 'playwright'
import fs from 'fs'
import path from 'path'

const RESOURCE_KEY  = '3a08f049-6ad8-4be4-9ee1-44ed2fdae954'
const QUERYDATA_URL = 'https://wabi-west-europe-api.analysis.windows.net/public/reports/querydata?synchronous=true'
const REPORT_URL    = 'https://app.powerbi.com/view?r=eyJrIjoiM2EwOGYwNDktNmFkOC00YmU0LTllZTEtNDRlZDJmZGFlOTU0IiwidCI6ImUxYjY2OThlLTlhMTQtNDNkOC05ZWJhLTUzNDBiZjc5MDkxMCIsImMiOjl9'
const OUT_DIR = path.join(import.meta.dirname, '.')

function buildQuery(skip = 0) {
  return {
    version: '1.0.0',
    queries: [{
      Query: { Commands: [{ SemanticQueryDataShapeCommand: {
        Query: {
          Version: 2,
          From: [
            { Name: 'ת', Entity: 'תשובת מחלק', Type: 0 },
            { Name: 'ל', Entity: 'למס', Type: 0 },
          ],
          Select: [
            { Column: { Expression: { SourceRef: { Source: 'ל' } }, Property: 'שם יישוב' }, Name: 'city' },
            { Column: { Expression: { SourceRef: { Source: 'ת' } }, Property: 'הספק' }, Name: 'band' },
            { Column: { Expression: { SourceRef: { Source: 'ת' } }, Property: 'תשובת מחלק' }, Name: 'answer' },
            {
              Aggregation: {
                Expression: { Column: { Expression: { SourceRef: { Source: 'ת' } }, Property: 'תשובת מחלק' } },
                Function: 5,
              },
              Name: 'count',
            },
          ],
        },
        Binding: {
          Primary: { Groupings: [{ Projections: [0,1,2,3] }] },
          DataReduction: {
            DataVolume: 4,
            Primary: { Window: { Count: 30000, RestartTokens: skip > 0 ? [`${skip}`] : undefined } },
          },
          Version: 1,
        },
      }}]},
      CacheKey: `{"custom":"final_count_${skip}_${Date.now()}"}`, QueryId: '',
      ApplicationContext: { DatasetId: '', Sources: [{ ReportId: RESOURCE_KEY }] },
    }],
    cancelQueries: [], modelId: 6914316,
  }
}

const ANSWER_MAP = {
  'חיובית': 'approved', 'חיובית חלקית': 'partial',
  'חיובית מוגבלת': 'limited', 'שלילית': 'rejected',
}
const BANDS = new Set(['0-15','15-100','100-200','200-630','630-5000'])

function parseDS(ds) {
  const rows = []
  for (const dataset of ds) {
    const vd   = dataset.ValueDicts ?? {}
    const drows = dataset?.PH?.[0]?.DM0 ?? []
    let schema = null, prev = {}
    for (const row of drows) {
      if (row.S) { schema = row.S.map(f => ({ name: f.N, dictKey: f.DN })); prev = {} }
      if (!schema) continue
      const R = row.R ?? 0; const cells = [...(row.C ?? [])]; const cur = { ...prev }; let ci = 0
      for (let fi = 0; fi < schema.length; fi++) {
        if (R & (1 << fi)) continue
        if (ci >= cells.length) break
        cur[schema[fi].name] = cells[ci++]
      }
      prev = { ...cur }
      const dec = {}
      for (const f of schema) {
        const v = cur[f.name]
        dec[f.name] = (f.dictKey && vd[f.dictKey] && typeof v === 'number') ? vd[f.dictKey][v] : v
      }
      rows.push(dec)
    }
  }
  return rows
}

;(async () => {
  console.log('🚀 Launching browser...')
  const browser = await chromium.launch({ headless: true })
  const page    = await (await browser.newContext()).newPage()

  let headers = null
  await page.route('**', async (route) => {
    const req = route.request()
    if (req.url().includes('querydata') && !headers) {
      const h = await req.allHeaders()
      if (h['x-powerbi-resourcekey']) {
        headers = {
          'Content-Type': 'application/json;charset=UTF-8',
          'X-PowerBI-ResourceKey': h['x-powerbi-resourcekey'],
          'RequestId': crypto.randomUUID(),
          'Origin': 'https://app.powerbi.com',
          'Referer': 'https://app.powerbi.com/',
          'User-Agent': h['user-agent'] ?? 'Mozilla/5.0',
        }
        console.log('🔑 Headers captured')
      }
    }
    await route.continue()
  })

  await page.goto(REPORT_URL, { waitUntil: 'domcontentloaded', timeout: 60000 })
  await page.waitForTimeout(20000)

  if (!headers) { console.log('❌ Could not capture headers'); await browser.close(); return }

  const cityApprovals = {}
  let totalRows = 0

  // Fetch in one shot (up to 30k rows, we have ~8k)
  console.log('📡 Fetching all city×band×answer counts...')
  const result = await page.evaluate(async ({ url, body, h }) => {
    const r = await fetch(url, { method: 'POST', headers: h, body: JSON.stringify(body) })
    return { status: r.status, data: await r.json() }
  }, { url: QUERYDATA_URL, body: buildQuery(0), h: headers })

  console.log('Status:', result.status)
  const err = result.data?.results?.[0]?.result?.data?.dsr?.DataShapes?.[0]?.['odata.error']?.message?.value
  if (err) { console.log('❌ Error:', err); await browser.close(); return }

  const ds = result.data?.results?.[0]?.result?.data?.dsr?.DS
  if (!ds) { console.log('❌ No DS'); await browser.close(); return }

  const rows = parseDS(ds)
  totalRows = rows.length
  console.log(`📊 Got ${totalRows} rows`)

  for (const dec of rows) {
    const city   = typeof dec.G0 === 'string' ? dec.G0.trim() : null
    const band   = typeof dec.G1 === 'string' && BANDS.has(dec.G1.trim()) ? dec.G1.trim() : null
    const ans    = ANSWER_MAP[typeof dec.G2 === 'string' ? dec.G2.trim() : ''] ?? null
    const count  = typeof dec.M0 === 'number' ? dec.M0 : (typeof dec.M0 === 'string' ? parseFloat(dec.M0) : null)

    if (!city || !band || !ans || count == null || isNaN(count)) continue

    if (!cityApprovals[city]) cityApprovals[city] = {}
    if (!cityApprovals[city][band]) {
      cityApprovals[city][band] = { approved: 0, partial: 0, limited: 0, rejected: 0, total: 0 }
    }
    cityApprovals[city][band][ans]  += count
    cityApprovals[city][band].total += count
  }

  const cityCount = Object.keys(cityApprovals).length
  console.log(`🏙️  ${cityCount} cities parsed`)

  // Sample
  const sample = Object.entries(cityApprovals).filter(([c]) => ['נהרייה','חיפה','ירושלים','אשדוד'].includes(c))
  for (const [city, bands] of sample) {
    console.log(`\n  ${city}:`)
    for (const [b, d] of Object.entries(bands)) {
      console.log(`    ${b}: total=${d.total} (approved=${d.approved})`)
    }
  }

  // Save
  const result2 = Object.fromEntries(Object.entries(cityApprovals).map(([city, bands]) => [city, { bands }]))
  const js = `// Auto-generated ${new Date().toISOString()} — ${cityCount} cities, counts from Power BI\nexport const CITY_APPROVALS = ${JSON.stringify(result2, null, 2)}\n`

  const outFile = path.join(OUT_DIR, 'cityApprovals_final.js')
  fs.writeFileSync(outFile, js)
  console.log(`\n✅ Saved ${outFile}`)

  await browser.close()
})()
