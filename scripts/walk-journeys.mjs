/**
 * Walks the journeys of business/contract.json in the built app, as the people in them, by tapping what they tap.
 *   node scripts/walk-journeys.mjs --target web|mobile|desktop [--only id,id] [--out results.json] [--tabs 4] [--shots folder] [--look]
 * What each person taps is in scripts/journeys/*.mjs, in the words on the screen, so the same walk serves every app.
 * A step counts only when it was reached by a tap (or by the next person opening their own app), every choice in its `next` was
 * taken, nothing is wider than the screen or raw, Hindi changes its words, and opening the app again comes back to it.
 */
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { serve } from './serve.mjs'

const arg = (name, fallback = '') => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : fallback }
const target = arg('target', 'web')
const phone = target === 'mobile'
const root = fileURLToPath(new URL('..', import.meta.url))
const { chromium, _electron } = createRequire(join(root, `apps/${target}/package.json`))('playwright')
const SIZE = { web: { width: 360, height: 780 }, mobile: { width: 360, height: 780 }, desktop: { width: 1024, height: 768 } }[target]
const contract = JSON.parse(readFileSync(join(root, 'business/contract.json'), 'utf8'))
const only = arg('only').split(',').filter(Boolean)
const look = process.argv.includes('--look')
const shots = arg('shots')
if (shots) mkdirSync(shots, { recursive: true })
const walks = {}
for (const f of readdirSync(join(root, 'scripts/journeys')).filter((x) => x.endsWith('.mjs'))) Object.assign(walks, (await import(pathToFileURL(join(root, 'scripts/journeys', f)).href)).default)
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const like = (s) => (s instanceof RegExp ? s : new RegExp(esc(s).replace(/\s+/g, '\\s+'), 'i'))
const PICTURE = Buffer.from('/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==', 'base64')

/** One screen of one app: a browser tab, or the desktop window. */
async function opener() {
  if (target === 'desktop') {
    return async () => {
      const dir = mkdtempSync(join(tmpdir(), 'walk-'))
      const app = await _electron.launch({ cwd: join(root, 'apps/desktop'), args: ['.', '--no-sandbox', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', `--user-data-dir=${dir}`], env: { ...process.env, ELECTRON_DISABLE_SECURITY_WARNINGS: '1' } })
      const page = await app.firstWindow()
      // Nothing is really opened in the browser of this computer.
      await app.evaluate(({ shell }) => { globalThis.sentOut = []; shell.openExternal = async (url) => { globalThis.sentOut.push(url) } })
      // Not seen and not clickable, so nobody at this computer is disturbed or closes it by accident.
      await app.evaluate(({ BrowserWindow }, s) => { const w = BrowserWindow.getAllWindows()[0]; w.setMinimumSize(300, 300); w.setOpacity(0); w.setIgnoreMouseEvents(true); w.setSkipTaskbar(true); w.blur(); w.setContentSize(s.width, s.height) }, SIZE)
      await page.waitForSelector('main')
      const home = page.url().split('#')[0]
      return { page, sentOut: () => app.evaluate(() => globalThis.sentOut), link: (at) => `${home}#${at}`, close: async () => { await app.close(); try { rmSync(dir, { recursive: true, force: true }) } catch { /* Windows may still hold a file */ } } }
    }
  }
  const site = await serve(join(root, `apps/${target}/dist`))
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {})
  const open = async () => {
    const context = await browser.newContext({ viewport: SIZE, geolocation: { latitude: 20.2961, longitude: 85.8245 }, permissions: ['geolocation', 'clipboard-write', 'clipboard-read'], ...(phone ? { hasTouch: true } : {}) })
    // Other apps (WhatsApp, maps of Google, SMS) stay closed: the walk goes on in this one.
    const sent = []
    await context.route(/wa\.me|whatsapp\.com|google\.[a-z]+\/maps|maps\.google/, (r) => { sent.push(r.request().url()); return r.fulfill({ status: 204 }) })
    const page = await context.newPage()
    return { page, sentOut: async () => sent, link: (at) => (phone ? `${site.base}${at}` : `${site.base}/#${at}`), close: () => context.close() }
  }
  open.end = async () => { await browser.close(); site.close() }
  return open
}

/** What is wrong with the screen that is open now. */
const check = ({ phone }) => {
  const bad = []
  const box = phone ? [...document.querySelectorAll('[data-testid^="page-"]')].filter((e) => e.getBoundingClientRect().width > 0).pop() : document.querySelector('[data-page] main')
  const text = box?.innerText ?? ''
  if (text.trim().length < 12) bad.push('almost empty')
  const raw = text.match(/.{0,30}(undefined|\[object|NaN|Invalid Date|\{ctx|\{[a-zA-Z_.]+\}).{0,20}/)
  if (raw && !/Messages we may send/.test(text)) bad.push(`raw text: ${raw[0]}`)
  const wide = document.documentElement.scrollWidth - innerWidth
  if (wide > 1) bad.push(`${wide}px wider than the screen`)
  return bad
}

class Walk {
  constructor(journey, screen) {
    Object.assign(this, { journey, ...screen, steps: new Map(journey.steps.map((s) => [s.id, s])), seen: new Set(), taken: new Set(), bad: new Map(), last: null, moved: false, errors: [], log: [] })
    this.page.setDefaultTimeout(6000)
    this.page.on('pageerror', (e) => this.errors.push(e.message.slice(0, 200)))
    this.page.on('dialog', (d) => void d.accept())
    // Maps, calls and chats open outside; nothing leaves the test.
    this.opened = []
    this.page.context().on('page', async (p) => { if (p !== this.page && !this.making) { this.opened.push(p.url()); await p.close().catch(() => {}) } })
  }
  mark() { return phone ? '[data-testid^="page-"]' : '[data-page]' }
  async here() { return this.page.evaluate((phone) => (phone ? [...document.querySelectorAll('[data-testid^="page-"]')].filter((e) => e.getBoundingClientRect().width > 0).pop()?.dataset.testid.slice(5) : document.querySelector('[data-page]')?.dataset.page) ?? '', phone) }
  async still() { await this.page.waitForTimeout(phone ? 350 : 120) }
  async load(at) {
    // Only the part after # changes on the web, so the app is really opened again.
    await this.page.goto('about:blank').catch(() => {})
    await this.page.goto(this.link(at), { waitUntil: 'load', timeout: 40000 })
    await this.page.waitForSelector(this.mark(), { state: 'attached', timeout: 20000 })
    await this.still()
  }
  async storage(fn, x) { return this.page.evaluate(fn, x) }
  /** A new device with nothing on it: the journey begins again for another choice. */
  async start(persona = 'per-guest', at = '/') {
    this.last = null
    await this.load('/')
    await this.storage(() => { localStorage.clear(); sessionStorage.clear() })
    await this.as(persona, at)
  }
  /** The next person opens their own app (or the link in their message). What was saved before stays. */
  async as(persona, at = '/', extra = {}) {
    await this.storage(([personaId, extra]) => {
      // The app's own clock, which later() moves on.
      const now = Date.parse('2026-12-20T04:30:00.000Z') + Date.now() - Number(localStorage.getItem('app:clock:opened') || Date.now())
      localStorage.setItem('app:session', JSON.stringify({ personaId, dark: false, guestSessionId: 'gs-walk', signedInAccountId: '', signedInEmployeeId: '', signedInAt: new Date(now).toISOString(), ...extra }))
    }, [persona, extra])
    await this.load(at)
    this.moved = true
  }
  /** Opens the app again at another address as the same person, e.g. from a message. */
  async go(at) { await this.load(at); this.moved = true }
  /** Time passes: the app's own clock moves on. */
  async later(hours) {
    await this.storage((ms) => localStorage.setItem('app:clock:opened', String(Number(localStorage.getItem('app:clock:opened') || Date.now()) - ms)), hours * 3_600_000)
    const at = await this.address()
    await this.load(at)
  }
  async address() { const u = new URL(this.page.url()); return phone ? u.pathname + u.search : u.hash.slice(1) || '/' }
  /** What happens outside the app (a bank, a provider, a setting of another team): changes the saved record. */
  async outside(entity, id, values) {
    const found = await this.storage(([e, id, v]) => { const key = Object.keys(localStorage).find((k) => { try { return Array.isArray(JSON.parse(localStorage[k])?.[e] ?? JSON.parse(localStorage[k])?.rows?.[e]) } catch { return false } }); if (!key) return `no saved data: ${Object.keys(localStorage)}`; const all = JSON.parse(localStorage[key]); const rows = all[e] ?? all.rows[e]; const row = rows.find((r) => r.id === id); if (!row) return `no ${e} ${id}`; Object.assign(row, v); localStorage[key] = JSON.stringify(all); return '' }, [entity, id, values])
    if (found) throw new Error(found)
    await this.load(await this.address())
  }
  /** Saved rows, to find the id of something just made. */
  async rows(entity) { return this.storage((e) => { for (const k of Object.keys(localStorage)) { try { const a = JSON.parse(localStorage[k]); const rows = a?.[e] ?? a?.rows?.[e]; if (Array.isArray(rows)) return rows } catch { /* not ours */ } } return [] }, entity) }

  /** The open question or sheet, or else the page. */
  async where() { const d = this.page.locator('[role=dialog]:visible').last(); return (await d.count()) ? d : this.page }
  async find(name, { role, nth = 0, page = false } = {}) {
    // The desktop window always shows its menu: the page itself comes first, then the menu beside it.
    const at = page ? this.page : await this.where()
    const areas = target === 'desktop' && at === this.page && !page ? [this.page.locator('main'), at] : [at]
    const roles = role ? [role] : ['button', 'link', 'radio', 'tab', 'checkbox']
    const end = Date.now() + 5000
    for (;;) {
      for (const exact of name instanceof RegExp ? [false] : [true, false]) for (const area of areas) for (const r of roles) {
        const hit = area.getByRole(r, { name: exact ? name : like(name), exact }).locator('visible=true')
        if ((await hit.count()) > nth) return hit.nth(nth)
      }
      const text = at.getByText(like(name)).locator('visible=true')
      if (!role && Date.now() > end - 2500 && (await text.count()) > nth) return text.nth(nth)
      if (Date.now() > end) throw new Error(`nothing to tap called ${name}`)
      await this.page.waitForTimeout(100)
    }
  }
  async tap(name, options) {
    if (target === 'desktop' && name === 'Menu') return // it is open all the time
    // The buttons at the bottom of a phone stand in the side menu of the window, with longer names.
    const beside = target === 'desktop' && { Buy: 'Home', Saved: 'Saved land' }[name]
    if (beside) { await this.page.locator('aside').getByRole('link', { name: beside, exact: true }).click(); this.moved = true; await this.still(); return }
    const el = await this.find(name, options); await el.evaluate((e) => e.scrollIntoView({ block: 'center' })).catch(() => {}); await el.click(); this.moved = true; await this.still()
  }
  /** Opens the menu and follows a link in it. */
  async menu(name) { if (target === 'web' && !(await this.page.getByRole('navigation', { name: 'Menu' }).locator('visible=true').count())) await this.tap(/^menu/i, { role: 'button', page: true }); await this.tap(name, { page: target !== 'web' }) }
  async type(label, value) {
    const at = await this.where()
    const box = at.getByLabel(like(label)).locator('visible=true').and(at.locator('input,textarea')).first()
    await box.fill(String(value)); await box.blur().catch(() => {})
  }
  /** A drop-down or a row of choices: taps the option with these words. */
  async pick(label, option) {
    const at = await this.where()
    const select = at.getByLabel(like(label)).locator('visible=true').and(at.locator('select'))
    if (await select.count()) { const values = await select.first().locator('option').evaluateAll((o) => o.map((x) => x.label)); const v = option === undefined ? values[1] : values.find((x) => x === option) ?? values.find((x) => like(option).test(x)); if (!v) throw new Error(`"${label}" has no choice ${option}: ${values.slice(0, 20).join(', ')}`); await select.first().selectOption({ label: v }); return }
    const sheet = at.getByRole('combobox', { name: like(label) }).locator('visible=true')
    if (await sheet.count()) { await sheet.first().click(); await this.still(); const d = this.page.locator('[role=dialog]:visible').last(); const o = option === undefined ? d.getByRole('radio').first() : d.getByRole('radio', { name: like(option) }).first(); await o.click(); await this.still(); return }
    const group = at.locator('[role=radiogroup]:visible,[role=group]:visible').and(at.getByLabel(like(label)))
    if (!(await group.count())) throw new Error(`no choice called ${label}`)
    const o = option === undefined ? group.first().locator('[role=radio],[role=checkbox]').first() : group.first().locator('[role=radio],[role=checkbox]').filter({ hasText: like(option) }).first()
    await o.click()
  }
  async tick(label) { const at = await this.where(); const box = at.getByRole('checkbox', { name: like(label) }).first(); if (!(await box.isChecked().catch(async () => (await box.getAttribute('aria-checked')) === 'true'))) await box.click() }
  /** Day and time to tap; `day` counts from the first day offered. */
  async when(label, day = 1, time = 1) { const at = await this.where(); const g = (w) => at.locator('[role=radiogroup]').and(at.getByLabel(like(`${label} – ${w}`))).last().locator('[role=radio]'); await g('Day').nth(day).click(); await g('Time').nth(time).click() }
  async date(label, iso) {
    const at = await this.where()
    const box = at.getByLabel(like(label)).locator('visible=true').and(at.locator('input'))
    if (await box.count()) return box.first().fill(iso)
    const [y, m, d] = iso.split('-').map(Number)
    for (const [part, v] of [['Day', d], ['Month', m], ['Year', y]]) {
      const o = (await this.where()).getByRole('combobox', { name: part, exact: true }).first()
      await o.click(); await this.still()
      const sheet = this.page.locator('[role=dialog]:visible').last()
      const find = sheet.getByLabel('Search this list')
      if (await find.count()) await find.fill(String(v))
      await sheet.getByRole('radio', { name: String(v), exact: true }).first().click(); await this.still()
    }
  }
  async photo(name) { const [chooser] = await Promise.all([this.page.waitForEvent('filechooser'), this.tap(name)]); await chooser.setFiles({ name: 'photo.jpg', mimeType: 'image/jpeg', buffer: PICTURE }); await this.page.waitForTimeout(700); await this.page.getByText('This can take a few seconds').waitFor({ state: 'hidden' }) }
  /** Words that must be on the screen now. */
  async text(words) {
    // A card writes "Status Scheduled"; in the wide table the word stands under its head.
    if (target === 'desktop' && typeof words === 'string') words = words.replace(/^Status /, '')
    const end = Date.now() + 5000; for (;;) { const all = (await this.page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' '); if (like(words).test(all)) return; if (Date.now() > end) throw new Error(`not on the screen: ${words}`); await this.page.waitForTimeout(100) }
  }
  async noText(words) { const all = (await this.page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' '); if (like(words).test(all)) throw new Error(`should not be on the screen: ${words}`) }

  /** The person is at this step now. */
  async see(id) {
    const step = this.steps.get(id)
    if (!step) throw new Error(`the journey has no step ${id}`)
    const end = Date.now() + 6000
    while ((await this.here()) !== step.page) { if (Date.now() > end) throw new Error(`step "${id}" should be on ${step.page}, but the screen is ${await this.here()} (${await this.address()})`); await this.page.waitForTimeout(100) }
    if (!this.moved) throw new Error(`nobody tapped anything to come to "${id}"`)
    if (this.last) { const before = this.steps.get(this.last); if ((before.next ?? []).includes(id)) this.taken.add(`${this.last}>${id}`); else if (before.next) throw new Error(`the plan does not go from "${this.last}" to "${id}"`) }
    await this.still()
    const wrong = [...(await this.page.evaluate(check, { phone })), ...this.errors.splice(0)]
    if (!this.seen.has(id)) wrong.push(...(await this.again(step)))
    if (shots && !this.seen.has(id)) await this.page.screenshot({ path: join(shots, `${this.journey.id}--${id}.png`) })
    this.seen.add(id)
    if (wrong.length) this.bad.set(id, [...new Set([...(this.bad.get(id) ?? []), ...wrong])])
    this.last = id
    this.moved = false
    this.log.push(id)
  }
  /** Closes the app, opens it again in Hindi, and puts everything back as it was. */
  async again(step) {
    const bad = []
    const saved = await this.storage(() => JSON.stringify(localStorage))
    const at = await this.address()
    if (target === 'desktop') return bad
    this.making = true
    const tab = await this.page.context().newPage()
    this.making = false
    try {
      await tab.addInitScript(() => localStorage.setItem('app:language', '"HI"'))
      await tab.goto(this.link(at), { waitUntil: 'load', timeout: 40000 })
      await tab.waitForSelector(this.mark(), { state: 'attached', timeout: 15000 })
      await tab.waitForTimeout(phone ? 400 : 150)
      const [id, text] = await tab.evaluate((phone) => { const box = phone ? [...document.querySelectorAll('[data-testid^="page-"]')].filter((e) => e.getBoundingClientRect().width > 0).pop() : document.querySelector('[data-page]'); return [phone ? box?.dataset.testid.slice(5) : box?.dataset.page, box?.innerText ?? ''] }, phone)
      const earlier = this.log.map((x) => this.steps.get(x).page)
      if (id !== step.page && !earlier.includes(id)) bad.push(`opened again it shows ${id}`)
      if (!/[\u0900-\u097F]{3}/.test(text)) bad.push('no Hindi on it')
    } catch (e) { bad.push(`opened again: ${e.message.split('\n')[0]}`) }
    await tab.close()
    await this.storage((s) => { localStorage.clear(); for (const [k, v] of Object.entries(JSON.parse(s))) localStorage.setItem(k, v) }, saved)
    return bad
  }
  /** Everything on the screen that can be tapped or filled, for writing a walk. */
  async list() {
    return this.page.evaluate(() => [...document.querySelectorAll('button,a,input,select,textarea,[role=button],[role=link],[role=radio],[role=checkbox],[role=combobox],[role=tab],h1,h2,[role=heading],[role=alert],[role=status]')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => `${e.getAttribute('role') ?? e.tagName.toLowerCase()}: ${(e.getAttribute('aria-label') || e.labels?.[0]?.innerText || e.innerText || e.placeholder || '').replace(/\s+/g, ' ').slice(0, 110)}`).filter((x, i, a) => a.indexOf(x) === i).join('\n'))
  }
}

const open = await opener()
const results = {}
const lines = []
const work = contract.journeys.filter((j) => !only.length || only.includes(j.id))
const total = work.length
let good = 0
async function worker() {
  for (let j = work.shift(); j; j = work.shift()) {
    const screen = await open()
    const w = new Walk(j, screen)
    const problems = []
    // A walk is a list of parts; each begins on a new device, so one broken part does not hide the others.
    const parts = walks[j.id] ? [].concat(walks[j.id]) : []
    if (!parts.length) problems.push('nobody wrote this walk yet')
    for (const [n, part] of parts.entries()) {
      try { await w.start(); await part(w) } catch (e) {
        problems.push(`part ${n + 1} after "${w.log.at(-1) ?? 'start'}" on ${await w.here().catch(() => '?')} ${await w.address().catch(() => '')}: ${e.message.split('\n')[0].slice(0, 260)}`)
        if (shots) await w.page.screenshot({ path: join(shots, `${j.id}--broken-${n + 1}.png`) }).catch(() => {})
        if (look) problems.push((await w.list().catch(() => '')).replace(/^/gm, '      '))
      }
    }
    const ok = {}
    for (const s of j.steps) {
      const left = (s.next ?? []).filter((x) => !w.taken.has(`${s.id}>${x}`))
      const wrong = w.bad.get(s.id) ?? []
      if (w.seen.has(s.id) && !left.length && !wrong.length) ok[s.id] = true
      else if (!w.seen.has(s.id)) problems.push(`step "${s.id}" was not reached`)
      else problems.push(...wrong.map((x) => `step "${s.id}": ${x}`), ...(left.length ? [`step "${s.id}": not taken: ${left.join(', ')}`] : []))
    }
    results[j.id] = ok
    if (problems.length) lines.push(`FAIL ${j.id}: ${Object.keys(ok).length} of ${j.steps.length} steps\n   ${problems.join('\n   ')}`)
    else good += 1
    await screen.close()
  }
}
await Promise.all(Array.from({ length: Number(arg('tabs', target === 'desktop' ? '3' : '4')) }, worker))
await open.end?.()
if (arg('out')) writeFileSync(arg('out'), JSON.stringify({ journeys: results }))
for (const l of lines.sort()) console.log(l)
console.log(`${target}: ${good} of ${total} journeys walked to the end`)
process.exit(good === total ? 0 : 1)
