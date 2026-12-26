// e2e: serves the Expo web export (dist/) and opens every project-hub screen (shared data/screen.ts → sampleUrl) as its
// demo persona at phone size, plus the sign-up journey end to end. Fails on a blank screen, an error screen or a page error.
import { createServer } from 'node:http'
import { readFileSync, existsSync } from 'node:fs'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const dist = fileURLToPath(new URL('../dist', import.meta.url))
if (!existsSync(join(dist, 'index.html'))) { console.error('dist/ missing — run: npx expo export --platform web --output-dir dist'); process.exit(1) }
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.json': 'application/json', '.ttf': 'font/ttf' }
const server = createServer((req, res) => {
  const url = decodeURIComponent((req.url ?? '/').split('?')[0])
  let file = join(dist, url)
  if (!existsSync(file) || url.endsWith('/')) file = join(dist, 'index.html')
  res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' })
  res.end(readFileSync(file))
}).listen(0)
const base = `http://localhost:${server.address().port}`

const src = readFileSync(fileURLToPath(new URL('../../../src/data/screen.ts', import.meta.url)), 'utf8')
const shots = [...src.matchAll(/"hubKey": "([^"]+)".*?"sampleUrl": "([^"]+)", "persona": "([^"]+)"/g)].map((m) => ({ key: m[1], url: m[2], persona: m[3] }))

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined })
const fails = []
let passed = 0
const open = async (url, persona) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  await ctx.addInitScript((p) => {
    localStorage.setItem('app:session', JSON.stringify({ personaId: p, dark: false, guestSessionId: 'gs-e2e', signedInAccountId: '', signedInAt: new Date().toISOString() }))
  }, persona)
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e.message)))
  await page.goto(base + url, { waitUntil: 'load' })
  return { ctx, page, errors }
}
for (const s of shots) {
  const { ctx, page, errors } = await open(s.url, s.persona)
  try {
    await page.waitForFunction(() => (document.body.innerText || '').trim().length > 20, null, { timeout: 15000 })
    const text = await page.evaluate(() => document.body.innerText)
    if (/Unmatched Route|Something went wrong|Uncaught Error/i.test(text)) fails.push(`${s.key} ${s.url}: error screen`)
    else if (errors.length) fails.push(`${s.key} ${s.url}: ${errors[0]}`)
    else passed++
  } catch (e) {
    fails.push(`${s.key} ${s.url}: ${String(e).split('\n')[0]}`)
  }
  await ctx.close()
}

// Journey: guest signs up with a new number → account created → buy intent → home.
{
  const { ctx, page, errors } = await open('/signup/language', 'per-guest')
  try {
    await page.getByTestId('lang-HI').click()
    await page.getByTestId('lang-continue').click()
    await page.getByTestId('signup-mobile').fill('9876501234')
    await page.getByTestId('send-code').click()
    await page.getByTestId('signup-otp').fill('000000')
    await page.getByTestId('verify-otp').click()
    await page.getByTestId('otp-error').waitFor({ timeout: 5000 })
    await page.getByTestId('signup-otp').fill('123456')
    await page.getByTestId('verify-otp').click()
    await page.getByTestId('signup-name').fill('Asha Nayak')
    await page.getByTestId('signup-terms').click()
    await page.getByTestId('create-account').click()
    await page.getByTestId('intent-buy').click()
    await page.getByTestId('home').waitFor({ timeout: 8000 })
    await page.getByTestId('tab-profile').click()
    await page.getByText('Asha Nayak').first().waitFor({ timeout: 5000 })
    if (errors.length) throw new Error(errors[0])
    passed++
    console.log('PASS sign-up journey (wrong code refused, account created, signed in)')
  } catch (e) {
    fails.push(`sign-up journey: ${String(e).split('\n')[0]}`)
  }
  await ctx.close()
}
// Journey: buyer saves a plot from the feed, it shows on Saved and survives a reload (AsyncStorage seam).
{
  const { ctx, page, errors } = await open('/', 'per-buyer')
  try {
    await page.getByTestId('view-feed').click()
    const first = page.locator('[data-testid^="listing-"]').first()
    const id = (await first.getAttribute('data-testid')).replace('listing-', '')
    await first.click()
    await page.getByTestId('pdp-title').waitFor()
    const label = await page.getByTestId('pdp-save').innerText()
    if (!/Saved/.test(label)) await page.getByTestId('pdp-save').click()
    await page.goto(base + '/buyer/saved')
    await page.getByTestId(`listing-${id}`).waitFor({ timeout: 8000 })
    await page.reload()
    await page.getByTestId(`listing-${id}`).waitFor({ timeout: 8000 })
    if (errors.length) throw new Error(errors[0])
    passed++
    console.log('PASS save journey (saved plot listed after reload)')
  } catch (e) {
    fails.push(`save journey: ${String(e).split('\n')[0]}`)
  }
  await ctx.close()
}
// Guard: a buyer cannot open an admin desk.
{
  const { ctx, page } = await open('/admin/kyc', 'per-buyer')
  try {
    await page.getByText('Your current role cannot open this area.').first().waitFor({ timeout: 8000 })
    passed++
    console.log('PASS role guard (buyer refused at /admin/kyc)')
  } catch (e) {
    fails.push(`role guard: ${String(e).split('\n')[0]}`)
  }
  await ctx.close()
}

await browser.close()
server.close()
console.log(`${passed}/${shots.length + 3} mobile checks passed (${shots.length} hub screens + 3 journeys)`)
if (fails.length) { console.error(fails.slice(0, 30).join('\n')); process.exit(1) }
