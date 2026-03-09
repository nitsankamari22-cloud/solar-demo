/**
 * Power BI scraper v3 — sends a precise querydata POST for
 * city × band × answerType → DC_Ans_Public
 *
 * Run: node scraper/powerbi_scraper3.mjs
 */

import { chromium } from 'playwright'
import fs from 'fs'
import path from 'path'

const REPORT_URL =
  'https://app.powerbi.com/view?r=eyJrIjoiM2EwOGYwNDktNmFkOC00YmU0LTllZTEtNDRlZDJmZGFlOTU0IiwidCI6ImUxYjY2OThlLTlhMTQtNDNkOC05ZWJhLTUzNDBiZjc5MDkxMCIsImMiOjl9'
const OUT_DIR = path.join(import.meta.dirname, '.')

const RESOURCE_KEY  = '3a08f049-6ad8-4be4-9ee1-44ed2fdae954'
const QUERYDATA_URL = 'https://wabi-west-europe-api.analysis.windows.net/public/reports/querydata?synchronous=true'

// The exact query for city × band × answerType → count/capacity
// Based on reverse-engineering the existing requests:
//   "למס" table  → שם יישוב  (city)
//   "תשובת מחלק" → הספק      (band)
//   "תשובת מחלק" → תשובת מחלק (answer type)
//   "Measures (2)" → DC_Ans_Public (total kW installed/applied)
const CITY_BAND_QUERY = {
  version: '1.0.0',
  queries: [{
    Query: {
      Commands: [{
        SemanticQueryDataShapeCommand: {
          Query: {
            Version: 2,
            From: [
              { Name: 'ת', Entity: 'תשובת מחלק', Type: 0 },
              { Name: 'ל', Entity: 'למס',         Type: 0 },
              { Name: 'm', Entity: 'Measures (2)', Type: 0 },
            ],
            Select: [
              {
                Column: { Expression: { SourceRef: { Source: 'ל' } }, Property: 'שם יישוב' },
                Name: 'למס.שם יישוב',
              },
              {
                Column: { Expression: { SourceRef: { Source: 'ת' } }, Property: 'הספק' },
                Name: 'תשובת מחלק.הספק',
              },
              {
                Column: { Expression: { SourceRef: { Source: 'ת' } }, Property: 'תשובת מחלק' },
                Name: 'תשובת מחלק.תשובת מחלק',
              },
              {
                Measure: { Expression: { SourceRef: { Source: 'm' } }, Property: 'DC_Ans_Public' },
                Name: 'Measures (2).DC_Ans_Public',
              },
            ],
          },
          Binding: {
            Primary: {
              Groupings: [{ Projections: [0, 1, 2, 3] }],
            },
            DataReduction: {
              DataVolume: 4,
              Primary: { Top: { Count: 50000 } },
            },
            Version: 1,
          },
          ExecutionMetricsKind: 1,
        },
      }],
    },
    CacheKey: `{"custom":"city_band_answer_${Date.now()}"}`,
    QueryId: '',
    ApplicationContext: {
      DatasetId: '',
      Sources: [{ ReportId: RESOURCE_KEY }],
    },
  }],
  cancelQueries: [],
  modelId: 6914316,
}

;(async () => {
  console.log('🚀 Starting browser to borrow cookies/session...')
  const browser = await chromium.launch({ headless: true })
  const context = await browser.newContext()
  const page    = await context.newPage()

  // Capture real headers from the Power BI session
  let capturedHeaders = null
  await page.route('**', async (route) => {
    const req = route.request()
    if (req.url().includes('querydata') && !capturedHeaders) {
      const h = await req.allHeaders()
      if (h['x-powerbi-resourcekey']) {
        capturedHeaders = h
        console.log('🔑 Captured session headers')
      }
    }
    await route.continue()
  })

  console.log('🌐 Loading report to get session...')
  await page.goto(REPORT_URL, { waitUntil: 'domcontentloaded', timeout: 60_000 })
  await page.waitForTimeout(20_000)

  // Use captured headers or fallback to known resource key
  const headers = capturedHeaders ? {
    'Content-Type': 'application/json;charset=UTF-8',
    'X-PowerBI-ResourceKey': capturedHeaders['x-powerbi-resourcekey'] ?? RESOURCE_KEY,
    'ActivityId':  capturedHeaders['activityid']  ?? crypto.randomUUID(),
    'RequestId':   crypto.randomUUID(),
    'Origin':      'https://app.powerbi.com',
    'Referer':     'https://app.powerbi.com/',
    'User-Agent':  capturedHeaders['user-agent'] ?? 'Mozilla/5.0',
  } : {
    'Content-Type': 'application/json;charset=UTF-8',
    'X-PowerBI-ResourceKey': RESOURCE_KEY,
    'RequestId': crypto.randomUUID(),
    'Origin': 'https://app.powerbi.com',
    'Referer': 'https://app.powerbi.com/',
  }

  console.log('\n📡 Sending city × band × answer query...')
  const result = await page.evaluate(async ({ url, body, headers }) => {
    const r = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    })
    return { status: r.status, data: await r.json() }
  }, { url: QUERYDATA_URL, body: CITY_BAND_QUERY, headers })

  console.log(`Status: ${result.status}`)
  fs.writeFileSync(path.join(OUT_DIR, 'city_band_response.json'),
    JSON.stringify(result.data, null, 2))
  console.log('📁 Saved: city_band_response.json')

  // Parse it
  parseResponse(result.data)

  await browser.close()
})()


const ANSWER_MAP = {
  'חיובית': 'approved', 'חיובית חלקית': 'partial',
  'חיובית מוגבלת': 'limited', 'שלילית': 'rejected',
}

const BAND_NORMALIZE = {
  '0-15kw': '0-15', '15-100kw': '15-100', '100-200kw': '100-200',
  '200-630kw': '200-630', '630-5000kw': '630-5000',
  '0-15': '0-15', '15-100': '15-100', '100-200': '100-200',
  '200-630': '200-630', '630-5000': '630-5000',
}
function nb(s) { return s ? BAND_NORMALIZE[s.trim()] ?? BAND_NORMALIZE[(s||'').toLowerCase().replace(/\s*[-–]\s*/,'-').trim()] ?? null : null }

function parseResponse(body) {
  const ds = body?.results?.[0]?.result?.data?.dsr?.DS
  if (!ds) {
    console.log('❌ No DS in response:', JSON.stringify(body).slice(0, 300))
    return
  }

  const cityApprovals = {}

  for (const dataset of ds) {
    const vd   = dataset.ValueDicts ?? {}
    const rows = dataset?.PH?.[0]?.DM0 ?? []

    console.log(`\n📊 ValueDicts:`)
    for (const [k, v] of Object.entries(vd)) {
      console.log(`  ${k} (${v.length}): ${v.slice(0, 8).join(', ')}...`)
    }
    console.log(`📊 Rows: ${rows.length}`)

    let schema = null
    let prev   = {}

    for (const row of rows) {
      if (row.S) {
        schema = row.S.map(f => ({ name: f.N, dictKey: f.DN }))
        prev = {}
      }
      if (!schema) continue

      const R     = row.R ?? 0
      const cells = [...(row.C ?? [])]
      const cur   = { ...prev }
      let ci = 0
      for (let fi = 0; fi < schema.length; fi++) {
        if (R & (1 << fi)) continue
        if (ci >= cells.length) break
        cur[schema[fi].name] = cells[ci++]
      }
      prev = { ...cur }

      // Decode dict indices
      const dec = {}
      for (const f of schema) {
        const val = cur[f.name]
        dec[f.name] = (f.dictKey && vd[f.dictKey] && typeof val === 'number')
          ? vd[f.dictKey][val]
          : val
      }

      // G0 = city, G1 = band, G2 = answer, M0 = value
      const city   = typeof dec.G0 === 'string' ? dec.G0 : null
      const band   = nb(typeof dec.G1 === 'string' ? dec.G1 : null)
      const ans    = ANSWER_MAP[typeof dec.G2 === 'string' ? dec.G2 : ''] ?? null
      const val    = typeof dec.M0 === 'string' ? parseFloat(dec.M0) : dec.M0

      if (!city || !band || !ans || val == null || isNaN(val)) continue

      if (!cityApprovals[city]) cityApprovals[city] = {}
      if (!cityApprovals[city][band]) {
        cityApprovals[city][band] = { approved: 0, partial: 0, limited: 0, rejected: 0, total: 0 }
      }
      cityApprovals[city][band][ans]   += val
      cityApprovals[city][band].total  += val
    }
  }

  const cityCount = Object.keys(cityApprovals).length
  console.log(`\n🏙️  Parsed ${cityCount} cities`)

  if (cityCount > 0) {
    // Show sample
    const sample = Object.entries(cityApprovals).slice(0, 3)
    sample.forEach(([city, bands]) => {
      console.log(`  ${city}:`, Object.keys(bands).map(b => `${b}(total:${bands[b].total.toFixed(1)})`).join(', '))
    })

    const result = Object.fromEntries(
      Object.entries(cityApprovals).map(([city, bands]) => [city, { bands }])
    )
    const js = `// Auto-generated ${new Date().toISOString()}\nexport const CITY_APPROVALS = ${JSON.stringify(result, null, 2)}\n`
    const outFile = path.join(OUT_DIR, 'cityApprovals_new.js')
    fs.writeFileSync(outFile, js)
    console.log(`\n✅ Saved: ${outFile}`)
    console.log('   → copy to src/data/cityApprovals.js')
  }
}
