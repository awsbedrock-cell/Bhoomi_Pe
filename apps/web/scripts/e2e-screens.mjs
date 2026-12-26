/**
 * e2e: opens every project-hub screen (src/data/screen.ts → sampleUrl) as its demo persona in a real browser
 * and checks it renders: no page errors, not the "no permission" / "sign in" guard, not the 404 page.
 * Run after `npm run build`: node scripts/e2e-screens.mjs [--shots]
 */
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'

const src = readFileSync('../../src/data/screen.ts', 'utf8')
const screens = [...src.matchAll(/^  (\{"id": "scr-.*\}),$/gm)].map((m) => JSON.parse(m[1]))
const shots = process.argv.includes('--shots')
if (shots) mkdirSync('smoke-screens/hub', { recursive: true })
const PORT = 4190
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore', detached: true })
await new Promise((r) => setTimeout(r, 2500))
const exe = process.env.CHROME_PATH || (process.platform === 'linux' ? '/usr/bin/google-chrome' : undefined)
const browser = await chromium.launch(exe ? { executablePath: exe } : {})
let fail = 0
for (const s of screens) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } })
  await ctx.addInitScript((personaId) => {
    try {
      localStorage.setItem('app:session', JSON.stringify({ personaId, dark: false, guestSessionId: 'gs-e2e', signedInAccountId: '', signedInAt: new Date().toISOString() }))
      localStorage.setItem('app:signup:draft', JSON.stringify({ language: 'EN', mobile: '9876543210', name: 'Test Buyer', termsAccepted: false, intent: '', sellIntent: '', inviteId: '' }))
      localStorage.setItem('app:listing:draft', JSON.stringify({ mine: true, submitterRole: 'OWNER', propertyType: 'AGRICULTURAL_LAND', title: '', district: '', taluka: '', village: '', locationText: 'Test', pin: null, landSizeValue: '1', landSizeUnit: 'ACRE', askingPriceInr: '', priceVisible: true, plotRefs: '', roadAccess: true, roadType: 'KACHA', landmark: '', disputed: false, ownerName: '', ownerMobile: '', photos: [], declaredDocuments: ['ROR'], description: '', termsAccepted: false, copyFrom: '' }))
      localStorage.setItem('app:employee:draft', JSON.stringify({ team: 'CUSTOMERS', role: 'SUPPORT', employeeType: 'INTERNAL', name: 'Test Person', companyEmail: 'test@bhoomipe.in', mobile: '', personalMobile: '', teamLeadId: '', tempUntil: '', createdId: 'emp-002' }))
      localStorage.setItem('app:fieldAgent:draft', JSON.stringify({ name: 'Test Agent', mobile: '9437012000', verified: true }))
      localStorage.setItem('app:fieldAgent:requestId', JSON.stringify('emp-013'))
      localStorage.setItem('app:reels:pref', JSON.stringify({ text: 'farmland near Mysuru 20 lakh', district: '', budget: '20 lakh' }))
    } catch { /* ignore */ }
  }, s.persona)
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(`http://localhost:${PORT}/#${s.sampleUrl}`)
  await page.waitForTimeout(450)
  const text = await page.locator('main').innerText().catch(() => '')
  const problems = [...errors]
  if (/Your current role cannot open this area|Sign in to continue|Page not found/.test(text)) problems.push(text.split('\n').slice(0, 2).join(' / '))
  if (text.trim().length < 20) problems.push('empty screen')
  if (problems.length) { fail++; console.log(`FAIL ${s.hubKey} ${s.sampleUrl} (${s.persona}): ${problems.join(' | ').slice(0, 300)}`) }
  if (shots) await page.screenshot({ path: `smoke-screens/hub/${s.hubKey}.png`, fullPage: false })
  await ctx.close()
}
console.log(`${screens.length - fail}/${screens.length} hub screens render`)
await browser.close()
process.kill(-server.pid)
process.exit(fail ? 1 : 0)
