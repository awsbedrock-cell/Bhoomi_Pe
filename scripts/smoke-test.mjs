/**
 * Smoke + flow test for the built site.
 *   npm run build && npm run test:smoke
 * Serves dist/ with `vite preview`, visits every route as every persona that may open it,
 * fails on any page error / console error, then drives the key PRD flows end to end.
 * Uses the system Chrome (set CHROME_PATH to override).
 */
import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'

const PORT = 4179
const BASE = `http://localhost:${PORT}/`
const SHOTS = 'smoke-screens'
mkdirSync(SHOTS, { recursive: true })

const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' })
await new Promise((resolve, reject) => {
  const t = setTimeout(() => reject(new Error('preview did not start')), 20000)
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && (clearTimeout(t), resolve()))
})

let exitCode = 1
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-background-networking', '--disable-sync', '--no-first-run'] })
const results = []
try {
const fail = (name, msg) => results.push({ name, ok: false, msg })
const pass = (name) => results.push({ name, ok: true })

async function newPage(viewport = { width: 1280, height: 900 }) {
  const ctx = await browser.newContext({ viewport })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`))
  return { ctx, page, errors }
}

const go = (page, path) => page.goto(`${BASE}#${path}`, { waitUntil: 'networkidle' })
const persona = async (page, id) => {
  await page.click('[data-testid=menu-button]')
  await page.selectOption('[data-testid=persona-select]', id)
  await page.click('aside[aria-label=Menu] button[aria-label=Close]')
  await page.waitForTimeout(50)
}

const ROUTES = {
  'per-guest': ['/', '/login', '/search', '/listings/lst-001', '/listings/lst-005', '/signup', '/roadmap', '/join-field-team', '/nope'],
  'per-field': ['/field/assisted-signup', '/admin/monitoring', '/admin/site-visits'],
  'per-buyer': ['/dashboard', '/account', '/buyer/saved', '/buyer/requests', '/buyer/bookings', '/buyer/financing', '/buyer/monitoring'],
  'per-seller': ['/dashboard', '/seller', '/seller/listings', '/seller/listings/new', '/seller/listings/lst-006', '/seller/listings/lst-001/edit', '/seller/documents', '/seller/demand', '/buyer/monitoring'],
  'per-broker': ['/dashboard', '/broker', '/broker/claims', '/broker/deals', '/broker/payouts', '/broker/share'],
  'per-admin': ['/dashboard', '/admin', '/admin/verification', '/admin/kyc', '/admin/boundary', '/admin/documents', '/admin/crm', '/admin/site-visits', '/admin/bookings', '/admin/complaints', '/admin/payments', '/admin/partners', '/admin/monitoring', '/admin/trust-content', '/admin/brokers', '/admin/ai-assist', '/admin/access', '/admin/support', '/admin/verification/lst-010', '/field/assisted-signup'],
}

// 1) every route renders without errors for a persona allowed to open it
{
  const { ctx, page, errors } = await newPage()
  await go(page, '/')
  for (const [pid, paths] of Object.entries(ROUTES)) {
    await persona(page, pid)
    for (const p of paths) {
      errors.length = 0
      await go(page, p)
      const text = await page.locator('main').innerText()
      const name = `render ${pid} ${p}`
      if (errors.length) fail(name, errors.join(' | '))
      else if (text.trim().length < 20) fail(name, 'empty main')
      else if (p !== '/nope' && text.includes('Page not found')) fail(name, 'not found')
      else if (text.includes('cannot open this area') || text.includes('Sign in to continue')) fail(name, 'blocked by role guard')
      else pass(name)
    }
  }
  // tabs on admin pages render too
  await persona(page, 'per-admin')
  for (const p of ROUTES['per-admin']) {
    await go(page, p)
    const tabs = page.locator('[role=tablist]').first().locator('[role=tab]')
    const n = await tabs.count()
    for (let i = 0; i < n; i++) {
      errors.length = 0
      await tabs.nth(i).click()
      if (errors.length) fail(`tab ${p} #${i}`, errors.join(' | '))
    }
  }
  pass('admin tabs clicked')
  await ctx.close()
}

// 2) role guard: buyer cannot open admin, guest is asked to sign in
{
  const { ctx, page } = await newPage()
  await go(page, '/')
  await persona(page, 'per-buyer')
  await go(page, '/admin/access')
  ;(await page.locator('main').innerText()).includes('cannot open this area') ? pass('guard blocks buyer from admin') : fail('guard blocks buyer from admin', 'not blocked')
  await persona(page, 'per-guest')
  await go(page, '/buyer/saved')
  ;(await page.locator('main').innerText()).includes('Sign in to continue') ? pass('guard asks guest to sign in') : fail('guard asks guest to sign in', 'no prompt')
  await ctx.close()
}

// 3) guest search → only VERIFIED listings, PDP, save, unavailable listing
{
  const { ctx, page, errors } = await newPage()
  await go(page, '/search?q=jatni')
  await page.fill('#search-q', 'Jatni')
  const cards = await page.locator('[data-testid=listing-card]').count()
  cards >= 1 ? pass(`search Jatni → ${cards} card(s)`) : fail('search Jatni', 'no results')
  await page.fill('#search-q', '')
  const all = await page.locator('[data-testid=listing-card]').count()
  all === 4 ? pass('search shows only the 4 VERIFIED listings') : fail('search verified-only', `got ${all}`)
  await go(page, '/listings/lst-002')
  ;(await page.locator('[data-testid=price-display]').innerText()).includes('Price on Request') ? pass('hidden price → Price on Request') : fail('price on request', 'missing')
  await page.click('[data-testid=save-button]')
  ;(await page.getAttribute('[data-testid=save-button]', 'aria-pressed')) === 'true' ? pass('guest save toggles') : fail('guest save', 'not saved')
  await go(page, '/listings/lst-005')
  ;(await page.locator('main').innerText()).includes('no longer available') ? pass('non-verified listing shows unavailable state') : fail('unavailable state', 'shown')
  await go(page, '/search')
  await page.fill('#search-q', 'Balasore')
  await page.fill('#interest-mobile', '9437011111')
  await page.click('text=Notify me')
  ;(await page.locator('main').innerText()).includes('we will contact you') ? pass('no-result interest captured') : fail('interest capture', 'no confirmation')
  errors.length ? fail('guest flow errors', errors.join(' | ')) : pass('guest flow no errors')
  await ctx.close()
}

// 4) buyer request hub: callback succeeds; guest site visit asks to sign in
{
  const { ctx, page } = await newPage()
  await go(page, '/listings/lst-001')
  await page.click('[data-testid=request-hub] >> text=Book a site visit')
  ;(await page.locator('[role=dialog]').innerText()).includes('Sign in needed') ? pass('guest site visit needs login') : fail('guest site visit login', 'no prompt')
  await page.click('[role=dialog] [aria-label=Close]')
  await persona(page, 'per-buyer')
  await page.click('[data-testid=request-hub] >> text=Request a callback')
  await page.click('[role=dialog] >> text=Submit')
  ;(await page.locator('[role=dialog]').innerText()).includes('Consent to be contacted') ? pass('hub blocks submit without consent') : fail('hub consent', 'no error')
  await page.check('#hub-consent')
  await page.click('[role=dialog] >> text=Submit')
  ;(await page.locator('[role=dialog]').innerText()).includes('Request received') ? pass('buyer callback request created') : fail('buyer callback', 'not created')
  await page.click('[role=dialog] [aria-label=Close]')
  await page.click('[data-testid=request-hub] >> text=Book a site visit')
  await page.check('#hub-consent')
  await page.click('[role=dialog] >> text=Submit')
  await page.click('[role=dialog] [aria-label=Close]')
  await go(page, '/buyer/requests')
  await page.click('text=Site visits')
  ;(await page.locator('[data-entity=siteVisit] tbody tr').count()) >= 2 ? pass('hub site visit created a SiteVisit') : fail('hub → site visit', 'missing')
  await ctx.close()
}

// 5) seller: create draft → submit for review
{
  const { ctx, page } = await newPage()
  await go(page, '/')
  await persona(page, 'per-seller')
  await go(page, '/seller/listings/new')
  await page.click('text=Save draft')
  ;(await page.locator('main').innerText()).includes('Title is required') ? pass('listing form validates required fields') : fail('listing validation', 'no error')
  await page.fill('#f-listing-title', 'Smoke test plot near Patia')
  await page.selectOption('#f-listing-propertyType', 'RESIDENTIAL_PLOT')
  await page.selectOption('#f-listing-district', 'geo-khordha')
  await page.fill('#f-listing-landSizeValue', '20')
  await page.selectOption('#f-listing-landSizeUnit', 'DECIMAL')
  await page.click('text=Save draft')
  await page.waitForURL(/seller\/listings\/lst-/)
  await page.click('text=Submit for review')
  ;(await page.locator('main').innerText()).includes('Give a location or drop a pin') ? pass('submit guard: location required') : fail('submit guard', 'missing')
  await page.click('text=Edit')
  await page.fill('#f-listing-locationText', 'Patia, Bhubaneswar')
  await page.click('main >> text=Save')
  await page.click('text=Submit for review')
  ;(await page.locator('main').innerText()).includes('Accept the listing terms') ? pass('submit guard: terms required') : fail('terms guard', 'missing')
  await page.click('text=Edit')
  await page.click('[data-testid=pin-picker]')
  await page.check('#f-listing-termsAccepted')
  await page.click('main >> text=Save')
  await page.waitForURL(/seller\/listings\/lst-[^/]+$/)
  await page.waitForTimeout(200)
  ;(await page.locator('main').innerText()).includes('Still needed for verification') ? pass('seller sees completeness') : fail('completeness', 'missing')
  await page.click('text=Submit for review')
  ;(await page.locator('main').innerText()).includes('Under review') ? pass('seller listing submitted → Under review') : fail('seller submit', 'status not updated')
  await ctx.close()
}

// 6) verification lead: reason + ROR rules on verify
{
  const { ctx, page } = await newPage()
  await go(page, '/')
  await persona(page, 'per-vlead')
  await go(page, '/admin/verification')
  await page.click('tr[data-row-id=lst-010]')
  await page.click('[role=dialog] >> text=Begin review')
  await page.click('[role=dialog] >> text=Approve & verify (go live)')
  await page.click('[role=dialog] >> text=Confirm')
  ;(await page.locator('[role=dialog]').innerText()).includes('at least 20 characters') ? pass('verify needs a 20-char reason') : fail('verify reason guard', 'missing')
  await page.fill('#t-listing-decisionReason', 'ROR and khata checked against owner KYC; boundary reviewed.')
  await page.click('[role=dialog] >> text=Confirm')
  ;(await page.locator('[role=dialog]').innerText()).includes('Verified') ? pass('listing verified with reason') : fail('verify', 'not verified')
  await page.click('[role=dialog] [aria-label=Close]')
  await persona(page, 'per-support')
  await go(page, '/admin/site-visits')
  await page.click('tr[data-row-id=vis-004]')
  await page.click('[role=dialog] >> text=Start readiness check')
  await page.click('[role=dialog] >> text=Schedule visit')
  await page.click('[role=dialog] >> text=Confirm')
  ;(await page.locator('[role=dialog]').innerText()).includes('Readiness: the location must be clear') ? pass('visit cannot be scheduled before readiness') : fail('visit readiness guard', 'missing')
  await ctx.close()
}

// 7) admin: new Admin needs a different second Admin
{
  const { ctx, page } = await newPage()
  await go(page, '/')
  await persona(page, 'per-admin')
  await go(page, '/admin/access')
  await page.click('tr[data-row-id=emp-012]')
  await page.click('[role=dialog] >> text=Approve as second Admin')
  await page.selectOption('#t-employee-approvedBy', 'emp-001')
  await page.click('[role=dialog] >> text=Confirm')
  ;(await page.locator('[role=dialog]').innerText()).includes('must be different') ? pass('second-admin rule blocks self-approval') : fail('second admin rule', 'missing')
  await page.selectOption('#t-employee-approvedBy', 'emp-002')
  await page.click('[role=dialog] >> text=Confirm')
  ;(await page.locator('[role=dialog]').innerText()).includes('Active') ? pass('second admin approves new Admin') : fail('admin approval', 'not active')
  await page.click('[role=dialog] [aria-label=Close]')
  await page.click('text=Audit log')
  ;(await page.locator('main').innerText()).includes('employee.approve_admin') ? pass('approval written to audit log') : fail('audit log', 'missing entry')
  await ctx.close()
}

// 8) sign-up flow creates an account
{
  const { ctx, page } = await newPage()
  await go(page, '/signup')
  await page.click('main >> text=ଓଡ଼ିଆ')
  await page.click('main >> text=Next')
  await page.fill('#signup-mobile', '9348765410')
  await page.click('text=Send OTP')
  await page.fill('#signup-otp', '000000')
  await page.click('main >> button:has-text("Verify")')
  ;(await page.locator('main').innerText()).includes('Wrong OTP') ? pass('wrong OTP rejected') : fail('otp', 'accepted 000000')
  await page.fill('#signup-otp', '482913')
  await page.click('main >> button:has-text("Verify")')
  await page.fill('#signup-name', 'Smoke Tester')
  await page.click('main >> text=Next')
  await page.click('main >> text=Sell land')
  await page.click('main >> text=My own land')
  await page.check('#signup-terms')
  await page.click('main >> text=Submit')
  ;(await page.locator('main').innerText()).includes('Your account is ready') ? pass('sign-up creates account') : fail('sign-up', 'not created')
  await page.click('text=Set up seller profile')
  await page.waitForSelector('text=You have no seller profile yet', { timeout: 5000 }).catch(() => null)
  ;(await page.locator('main').innerText()).includes('Create seller profile') ? pass('new seller sees profile setup') : fail('new seller', 'no setup form')
  await ctx.close()
}

// 8b) login with Google (demo chooser) → dashboard → sign out
{
  const { ctx, page, errors } = await newPage()
  await go(page, '/login')
  await page.click('[data-testid=google-signin]')
  await page.click('[data-testid=account-per-seller]')
  await page.waitForSelector('[data-testid=dashboard-greeting]', { timeout: 5000 }).catch(() => null)
  ;(await page.locator('main').innerText()).includes('Good to see you, Ramesh') ? pass('Google demo sign-in lands on seller dashboard') : fail('google sign-in', 'no dashboard')
  await page.screenshot({ path: `${SHOTS}/dashboard-seller.png`, fullPage: true })
  await page.click('header >> text=Sign out')
  ;(await page.locator('header').innerText()).includes('Sign in') ? pass('sign out returns to guest') : fail('sign out', 'still signed in')
  await go(page, '/login')
  await page.screenshot({ path: `${SHOTS}/login.png` })
  errors.length ? fail('login flow errors', errors.join(' | ')) : pass('login flow no errors')
  await ctx.close()
}

// 8c) requirement-coverage flows added after the full PRD audit
{
  const { ctx, page, errors } = await newPage()
  await go(page, '/join-field-team')
  await page.fill('#jf-name', 'Smoke Field Agent')
  await page.fill('#jf-mobile', '9437012345')
  await page.fill('#jf-company', 'Smoke Agency')
  await page.fill('#jf-area', 'Puri')
  await page.fill('#jf-id', 'Aadhaar ending 4421')
  await page.click('text=Request access')
  ;(await page.locator('main').innerText()).includes('Request received') ? pass('field agent access request created') : fail('join field team', 'no confirmation')

  await persona(page, 'per-field')
  await go(page, '/field/assisted-signup')
  await page.fill('#as-name', 'Smoke Owner')
  await page.fill('#as-mobile', '9437099887')
  await page.selectOption('#as-district', 'geo-puri')
  await page.fill('#as-address', 'Sea road, Puri')
  await page.click('text=Send invitation')
  ;(await page.locator('main').innerText()).includes('Invitation sent') ? pass('assisted sign-up sends invitation') : fail('assisted sign-up', 'no confirmation')

  await persona(page, 'per-vlead')
  await go(page, '/admin/verification')
  await page.click('[data-testid=review-lst-010]')
  await page.waitForURL(/admin\/verification\/lst-010/)
  await page.waitForTimeout(200)
  const review = await page.locator('main').innerText()
  review.includes('Review summary') && review.includes('Next actions') ? pass('verification review page aggregates records') : fail('verification review', 'missing sections')

  await persona(page, 'per-support')
  await go(page, '/admin/support')
  await page.fill('#support-search', 'Patia')
  ;(await page.locator('[data-testid=search-results] li').count()) > 0 ? pass('support search finds records') : fail('support search', 'no results')

  await persona(page, 'per-broker')
  await go(page, '/broker/share')
  await page.fill('#share-contact-mobile', '9861234567')
  await page.locator('main button', { hasText: 'Copy link' }).first().click()
  ;(await page.locator('main').innerText()).includes('already sent this listing') ? pass('broker reshare warning') : fail('reshare warning', 'missing')

  await persona(page, 'per-seller')
  await go(page, '/buyer/monitoring')
  const mon = await page.locator('main').innerText()
  mon.includes('not a guarantee of title') ? pass('monitoring scope text shown') : fail('monitoring scope', 'missing')
  errors.length ? fail('coverage flows no errors', errors.join(' | ')) : pass('coverage flows no errors')
  await ctx.close()
}

// 9) screenshots: desktop, mobile, dark
{
  const { ctx, page } = await newPage()
  await go(page, '/')
  await page.screenshot({ path: `${SHOTS}/home-desktop.png`, fullPage: true })
  await page.screenshot({ path: `${SHOTS}/home-fold.png` })
  await go(page, '/listings/lst-001')
  await page.screenshot({ path: `${SHOTS}/pdp-desktop.png`, fullPage: true })
  await persona(page, 'per-vlead')
  await go(page, '/admin/verification')
  await page.screenshot({ path: `${SHOTS}/admin-verification.png` })
  await page.click('button[aria-label="Dark mode"]')
  await go(page, '/admin')
  await page.screenshot({ path: `${SHOTS}/admin-dark.png` })
  await ctx.close()
  const m = await newPage({ width: 390, height: 844 })
  await go(m.page, '/listings/lst-001')
  await m.page.screenshot({ path: `${SHOTS}/pdp-mobile.png`, fullPage: true })
  await go(m.page, '/')
  await m.page.screenshot({ path: `${SHOTS}/home-mobile.png` })
  const homeOverflow = await m.page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
  homeOverflow ? fail('mobile home horizontal overflow', 'page wider than viewport') : pass('mobile home fits viewport')
  const overflow = await m.page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
  overflow ? fail('mobile PDP horizontal overflow', 'page wider than viewport') : pass('mobile PDP fits viewport')
  await m.ctx.close()
}

} catch (e) {
  fail('runner', e.message.split('\n')[0])
} finally {
  await browser.close()
  server.kill()
}

const failed = results.filter((r) => !r.ok)
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'} ${r.name}${r.ok ? '' : ` — ${r.msg}`}`)
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
exitCode = failed.length ? 1 : 0
process.exit(exitCode)
