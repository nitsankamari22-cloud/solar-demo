/**
 * Power BI scraper v2 — intercepts request payloads, then replays custom queries
 * to extract city × band × answerType data.
 *
 * Run: node scraper/powerbi_scraper2.mjs
 */

import { chromium } from 'playwright'
import fs from 'fs'
import path from 'path'

const REPORT_URL =
  'https://app.powerbi.com/view?r=eyJrIjoiM2EwOGYwNDktNmFkOC00YmU0LTllZTEtNDRlZDJmZGFlOTU0IiwidCI6ImUxYjY2OThlLTlhMTQtNDNkOC05ZWJhLTUzNDBiZjc5MDkxMCIsImMiOjl9'
const OUT_DIR  = path.join(import.meta.dirname, '.')
const RAW_REQ  = path.join(OUT_DIR, 'raw_requests.json')
const RAW_RESP = path.join(OUT_DIR, 'raw_responses2.json')

const capturedRequests  = []
const capturedResponses = []
let   querydataBase     = null   // base URL for querydata endpoint
let   accessToken       = null

;(async () => {
  console.log('🚀 Starting browser...')
  const browser = await chromium.launch({ headless: false })
  const context = await browser.newContext()
  const page    = await context.newPage()

  // ── Intercept requests and responses ────────────────────────────────────────
  await page.route('**', async (route) => {
    const req     = route.request()
    const url     = req.url()
    const method  = req.method()

    if (url.includes('querydata') || url.includes('conceptualschema')) {
      const postData = req.postData()

      // Capture auth token from headers
      const headers = await req.allHeaders()
      if (headers['x-powerbi-resourcekey'] && !accessToken) {
        accessToken = headers['x-powerbi-resourcekey']
        console.log('🔑 Got resourceKey:', accessToken)
      }
      if (url.includes('querydata') && !querydataBase) {
        querydataBase = url.split('?')[0]
        console.log('🔗 Querydata URL:', querydataBase)
      }

      if (postData) {
        try {
          const parsed = JSON.parse(postData)
          capturedRequests.push({ url, method, body: parsed, headers })
          fs.writeFileSync(RAW_REQ, JSON.stringify(capturedRequests, null, 2))
          console.log(`📤 Request captured (${capturedRequests.length}) → ${url.split('/').slice(-2).join('/')}`)
        } catch { /* skip */ }
      }
    }

    await route.continue()
  })

  page.on('response', async (response) => {
    const url = response.url()
    if (!url.includes('querydata') && !url.includes('conceptualschema')) return
    try {
      const body = await response.json()
      capturedResponses.push({ url, body })
      fs.writeFileSync(RAW_RESP, JSON.stringify(capturedResponses, null, 2))
      console.log(`📦 Response captured (${capturedResponses.length})`)
    } catch { /* skip */ }
  })

  console.log('🌐 Navigating...')
  await page.goto(REPORT_URL, { waitUntil: 'domcontentloaded', timeout: 60_000 })

  console.log('⏳ Waiting 30s for initial load...')
  await page.waitForTimeout(30_000)

  console.log(`\n📋 Captured ${capturedRequests.length} requests, ${capturedResponses.length} responses`)

  // ── Now replay a custom query ─────────────────────────────────────────────
  if (querydataBase && capturedRequests.length > 0) {
    console.log('\n🔄 Replaying custom city×band×answerType query...')
    await fetchAllCityData(page, querydataBase, capturedRequests, capturedResponses)
  } else {
    console.log('\n⚠️  Could not capture request template. Waiting more...')
    await page.waitForTimeout(30_000)
    if (querydataBase && capturedRequests.length > 0) {
      await fetchAllCityData(page, querydataBase, capturedRequests, capturedResponses)
    }
  }

  console.log('\n✅ Building cityApprovals from responses...')
  buildCityApprovals([...capturedResponses])

  await browser.close()
})()


async function fetchAllCityData(page, baseUrl, requests, responses) {
  // Find a suitable request template (one with queries array)
  const template = requests.find(r => r.body?.queries)
  if (!template) { console.log('No query template found'); return }

  const headers = {
    'Content-Type': 'application/json',
    'X-PowerBI-ResourceKey': template.headers?.['x-powerbi-resourcekey'] ?? '',
    'RequestId': template.headers?.['requestid'] ?? crypto.randomUUID(),
    ...Object.fromEntries(
      Object.entries(template.headers ?? {}).filter(([k]) =>
        ['x-powerbi-resourcekey','activityid','requestid','x-ms-client-session-id','x-ms-client-request-id'].includes(k.toLowerCase())
      )
    ),
  }

  // Build a query for city × band × answerType × count
  // Fields from schema: יישוב (city), הספק (band label), מחלק היסטורי (answer), N (count)
  const DIMS_TO_TRY = [
    {
      name: 'city_band_answer',
      Select: [
        { Column: { Expression: { SourceRef: { Source: 't' } }, Property: 'יישוב' }, Name: 'חיבור לרשת.יישוב' },
        { Column: { Expression: { SourceRef: { Source: 't' } }, Property: 'הספק' }, Name: 'חיבור לרשת.הספק' },
        { Column: { Expression: { SourceRef: { Source: 't' } }, Property: 'מחלק היסטורי ' }, Name: 'חיבור לרשת.מחלק_היסטורי' },
        { Measure: { Expression: { SourceRef: { Source: 't' } }, Property: 'N' }, Name: 'חיבור לרשת.N' },
      ]
    }
  ]

  for (const dim of DIMS_TO_TRY) {
    console.log(`\n📡 Querying: ${dim.name}...`)
    const queryBody = buildQueryBody(template.body, dim.Select)
    try {
      const resp = await page.evaluate(async ({ url, body, headers }) => {
        const r = await fetch(url + '?synchronous=true', {
          method: 'POST',
          headers,
          body: JSON.stringify(body),
        })
        return r.json()
      }, { url: baseUrl, body: queryBody, headers })

      responses.push({ url: baseUrl + `?custom_${dim.name}`, body: resp })
      fs.writeFileSync(path.join(import.meta.dirname, 'raw_responses2.json'),
        JSON.stringify(responses, null, 2))
      console.log(`✅ ${dim.name} query returned`)
    } catch (e) {
      console.warn(`❌ ${dim.name} query failed:`, e.message)
    }
  }
}


function buildQueryBody(template, selectItems) {
  // Clone template queries[0] and replace the select
  const q = JSON.parse(JSON.stringify(template.queries[0]))
  const cmd = q.Query?.Commands?.[0]?.SemanticQueryDataShapeCommand
  if (cmd?.Query) {
    cmd.Query.Select = selectItems
    delete cmd.Query.OrderBy
    delete cmd.Query.Top
    cmd.Binding = {
      Primary: { Groupings: [{ Projections: selectItems.map((_, i) => i) }] },
      DataReduction: { DataVolume: 4, Primary: { Top: { Count: 30000 } } },
      Version: 1,
    }
  }
  return { ...template, queries: [q] }
}


// ── Parse all responses into cityApprovals ─────────────────────────────────
const ANSWER_MAP = {
  'חיובית': 'approved', 'חיובית חלקית': 'partial',
  'חיובית מוגבלת': 'limited', 'שלילית': 'rejected',
}

const BAND_NORMALIZE = {
  '0-15kw': '0-15', '15-100kw': '15-100', '100-200kw': '100-200',
  '200-630kw': '200-630', '630-5000kw': '630-5000',
  '0-15': '0-15', '15-100': '15-100', '100-200': '100-200',
  '200-630': '200-630', '630-5000': '630-5000',
  '0 - 15': '0-15', '15 - 100': '15-100', '100 - 200': '100-200',
  '200 - 630': '200-630', '630 - 5000': '630-5000',
}

function normBand(s) {
  if (!s) return null
  return BAND_NORMALIZE[s.trim()] ?? BAND_NORMALIZE[s.toLowerCase().replace(/\s/g, '')] ?? null
}

function buildCityApprovals(responses) {
  const cityApprovals = {}

  for (const { url, body } of responses) {
    const ds = body?.results?.[0]?.result?.data?.dsr?.DS
    if (!ds) continue
    for (const dataset of ds) {
      const vd = dataset.ValueDicts ?? {}
      const ph = dataset?.PH ?? []
      for (const page of ph) {
        const dm = page?.DM0 ?? page?.DM1 ?? []

        // Determine schema from first row's S field
        let schema = null
        let prevRow = {}

        for (const row of dm) {
          if (row.S) {
            schema = row.S.map(f => ({ name: f.N, dictKey: f.DN }))
            prevRow = {}
          }
          if (!schema) continue

          // Apply "R" bitmask (repeated fields from previous row)
          const R = row.R ?? 0
          const cells = [...(row.C ?? [])]
          const current = { ...prevRow }
          let ci = 0
          for (let fi = 0; fi < schema.length; fi++) {
            if (R & (1 << fi)) continue  // repeated
            if (ci >= cells.length) break
            current[schema[fi].name] = cells[ci++]
          }
          // Handle Ø (null sentinel)
          for (const f of schema) {
            if (current[f.name] === undefined) current[f.name] = null
          }

          // Decode dict indices
          const decoded = {}
          for (const f of schema) {
            const val = current[f.name]
            if (f.dictKey && vd[f.dictKey] && typeof val === 'number') {
              decoded[f.name] = vd[f.dictKey][val]
            } else {
              decoded[f.name] = val
            }
          }

          prevRow = { ...current }

          // Extract city, band, answerType, count from decoded row
          const city       = decoded['G1'] ?? decoded['G2'] ?? null
          const band       = normBand(decoded['G0'] ?? decoded['G3'] ?? null)
          const answerType = ANSWER_MAP[decoded['G0'] ?? decoded['G4'] ?? ''] ?? null
          const count      = typeof decoded['M0'] === 'string' ? parseFloat(decoded['M0']) : decoded['M0']

          if (!city || !band || !answerType || count == null || isNaN(count)) continue

          if (!cityApprovals[city]) cityApprovals[city] = {}
          if (!cityApprovals[city][band]) {
            cityApprovals[city][band] = { approved: 0, partial: 0, limited: 0, rejected: 0, total: 0 }
          }
          cityApprovals[city][band][answerType] += count
          cityApprovals[city][band].total += count
        }
      }
    }
  }

  const cityCount = Object.keys(cityApprovals).length
  console.log(`🏙️  Parsed ${cityCount} cities`)

  if (cityCount > 0) {
    const result = {}
    for (const [city, bands] of Object.entries(cityApprovals)) {
      result[city] = { bands }
    }
    const js = `// Auto-generated ${new Date().toISOString()}\nexport const CITY_APPROVALS = ${JSON.stringify(result, null, 2)}\n`
    const outFile = path.join(import.meta.dirname, 'cityApprovals_new.js')
    fs.writeFileSync(outFile, js)
    console.log(`✅ Saved: ${outFile}`)
  } else {
    console.log('⚠️  No city data parsed. Check raw_responses2.json for structure.')
  }
}
