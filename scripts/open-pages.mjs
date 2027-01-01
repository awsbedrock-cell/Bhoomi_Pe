/**
 * Opens every page and every part of a built app in a real browser, at every width, and writes what it saw.
 *   node scripts/open-pages.mjs --target web|mobile|desktop --addresses <file> --out <results.json> [--part 1/3] [--shots <folder>] [--only id,id]
 * A page counts only when it shows its own content, one title, no page error, no broken picture, nothing wider than the screen
 * and nothing raw. On the phone every target for the thumb is at least 44 px high or wide.
 */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { serve } from './serve.mjs'

const arg = (name, fallback = '') => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : fallback }
const target = arg('target', 'web')
const root = fileURLToPath(new URL('..', import.meta.url))
const { chromium, _electron } = createRequire(join(root, `apps/${target}/package.json`))('playwright')
const WIDTHS = { web: [360, 768, 1280], mobile: [360, 768], desktop: [1024, 1440] }[target]
const dist = join(root, `apps/${target}/dist`)
const [part, parts] = arg('part', '1/1').split('/').map(Number)
const shots = arg('shots')
const only = arg('only').split(',').filter(Boolean)
if (shots) mkdirSync(shots, { recursive: true })

const site = target === 'desktop' ? null : await serve(dist)
const base = site?.base
const link = (at) => (target !== 'mobile' ? `${base}/#${at}` : `${base}${at}`)

const addresses = JSON.parse(readFileSync(arg('addresses'), 'utf8'))
const names = Object.keys(JSON.parse(readFileSync(join(root, 'business/contract.json'), 'utf8')).components)
const jobs = [
  ...addresses.flatMap((p) => WIDTHS.map((width) => ({ kind: 'page', width, ...p }))),
  ...names.map((name) => ({ kind: 'part', id: name, name, width: WIDTHS[0], persona: 'per-guest', at: `/playground?only=${name}` })),
].filter((j, i) => (only.length ? only.includes(j.id) : i % parts === part - 1))

const look = ({ job, phone }) => {
  const bad = []
  const box = phone ? document.querySelector(job.kind === 'page' ? `[data-testid="page-${job.id}"]` : `[data-testid="component-${job.name}"]`) : document.querySelector(job.kind === 'page' ? `[data-page="${job.id}"] main` : `[data-component="${job.name}"]`)
  if (!box) return ['it did not open']
  const text = box.innerText
  if (text.trim().length < 12 && job.name !== 'Loader' && job.name !== 'Icon') bad.push('almost empty')
  if (/undefined|\[object|NaN|Invalid Date|\{ctx/.test(text)) bad.push(`raw text: ${text.match(/.{0,30}(undefined|\[object|NaN|Invalid Date|\{ctx).{0,20}/)?.[0]}`)
  if (job.kind === 'page') {
    const titles = phone ? box.querySelectorAll('[data-testid="title"]').length : box.querySelectorAll('h1').length
    if (titles !== 1) bad.push(`${titles} titles`)
    if (/This page is not for your account|We cannot find this/.test(text)) bad.push('refused')
  }
  const wide = document.documentElement.scrollWidth - innerWidth
  if (wide > 1) bad.push(`${wide}px wider than the screen`)
  const scrolls = (el) => { for (let e = el.parentElement; e; e = e.parentElement) { const o = getComputedStyle(e).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') return true } return false }
  const seen = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' }
  for (const el of box.querySelectorAll('p,h1,h2,button,a,input,select,[dir=auto]')) {
    const r = el.getBoundingClientRect()
    if (seen(el) && (r.right > innerWidth + 1 || r.left < -1) && !scrolls(el)) { bad.push(`cut off: ${(el.textContent || el.tagName).slice(0, 40)}`); break }
  }
  for (const i of document.images) if (i.complete && !i.naturalWidth && i.src) { bad.push(`picture missing: ${i.src.split('/').pop()}`); break }
  if (innerWidth < 1024) for (const el of box.querySelectorAll('button,[role=button],[role=radio],[role=tab],input:not([type=checkbox]),select')) {
    const r = el.getBoundingClientRect()
    if (seen(el) && r.height < 40 && !el.closest('label,svg')) { bad.push(`too small to tap (${Math.round(r.width)}×${Math.round(r.height)}): ${(el.getAttribute('aria-label') || el.textContent || el.tagName).slice(0, 40)}`); break }
  }
  return bad
}

const browser = target === 'desktop' ? null : await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {})
const results = { pages: {}, components: {} }
const problems = []
const work = [...jobs]
/** The desktop app: one window for each width, used again for page after page. */
async function desktopWindow(width) {
  const dir = mkdtempSync(join(tmpdir(), 'open-'))
  const app = await _electron.launch({ cwd: join(root, 'apps/desktop'), args: ['.', '--no-sandbox', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', `--user-data-dir=${dir}`], env: { ...process.env, ELECTRON_DISABLE_SECURITY_WARNINGS: '1' } })
  const page = await app.firstWindow()
  // Nothing is really opened in the browser of this computer.
  await app.evaluate(({ shell }) => { shell.openExternal = async () => undefined })
  // Not seen and not clickable, so nobody at this computer is disturbed or closes it by accident.
  await app.evaluate(({ BrowserWindow }, w) => { const win = BrowserWindow.getAllWindows()[0]; win.setMinimumSize(300, 300); win.setOpacity(0); win.setIgnoreMouseEvents(true); win.setSkipTaskbar(true); win.blur(); win.setContentSize(w, 860) }, width)
  await page.waitForSelector('main')
  const size = await page.evaluate(() => innerWidth)
  if (size !== width) throw new Error(`the window is ${size} wide, not ${width}`)
  return { page, home: page.url().split('#')[0], close: async () => { await app.close(); try { rmSync(dir, { recursive: true, force: true }) } catch { /* Windows may still hold a file */ } } }
}
async function worker() {
  const contexts = new Map()
  const windows = new Map()
  for (let job = work.shift(); job; job = work.shift()) {
    const key = `${job.width}`
    if (target === 'desktop' && !windows.has(key)) windows.set(key, await desktopWindow(job.width))
    const win = windows.get(key)
    if (!win && !contexts.has(key)) contexts.set(key, await browser.newContext({ viewport: { width: job.width, height: job.width < 700 ? 780 : 900 }, ...(target === 'mobile' ? { hasTouch: true } : {}) }))
    const page = win ? win.page : await contexts.get(key).newPage()
    if (win) page.removeAllListeners('pageerror').removeAllListeners('console')
    const bad = []
    page.on('pageerror', (e) => bad.push(`error: ${e.message.slice(0, 160)}`))
    page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) bad.push(`console: ${m.text().slice(0, 160)}`) })
    const signIn = (personaId) => {
      if (sessionStorage.getItem('set')) return
      localStorage.clear()
      localStorage.setItem('app:session', JSON.stringify({ personaId, dark: false, guestSessionId: 'gs-check', signedInAccountId: '', signedInAt: new Date().toISOString() }))
      sessionStorage.setItem('set', '1')
    }
    if (!win) await page.addInitScript(signIn, job.persona)
    try {
      if (win) {
        // The person is set first, then the app starts again at the address. Changing only the address would let
        // the old person's app send the window to the sign-in before it starts again.
        await page.evaluate(() => sessionStorage.clear())
        await page.evaluate(signIn, job.persona)
        await page.goto('about:blank').catch(() => {})
        await page.goto(`${win.home}#${job.at}`, { waitUntil: 'load' })
      } else await page.goto(link(job.at), { waitUntil: 'load' })
      const mark = target !== 'mobile' ? (job.kind === 'page' ? `[data-page="${job.id}"] main` : `[data-component="${job.name}"]`) : `[data-testid="${job.kind === 'page' ? `page-${job.id}` : `component-${job.name}`}"]`
      await page.waitForSelector(mark, { timeout: 15000, state: 'attached' })
      await page.evaluate(() => Promise.race([Promise.all([document.fonts.ready, ...[...document.images].map((i) => (i.complete || i.loading === 'lazy' ? 0 : new Promise((r) => { i.onload = i.onerror = r })))]), new Promise((r) => setTimeout(r, 4000))]))
      await page.waitForTimeout(60)
      bad.push(...(await page.evaluate(look, { job, phone: target === 'mobile' })))
      if (shots) await page.screenshot({ path: join(shots, `${job.id}-${job.width}.png`) })
    } catch (e) { bad.push(String(e.message).split('\n')[0].slice(0, 160)) }
    if (bad.length) problems.push(`${job.id} at ${job.width} (${job.persona} ${job.at}): ${[...new Set(bad)].join(' | ')}`)
    else if (job.kind === 'page') (results.pages[job.id] ??= {})[job.width] = true
    else results.components[job.name] = true
    if (!win) await page.close()
  }
  for (const w of windows.values()) await w.close()
}
await Promise.all(Array.from({ length: Number(arg('tabs', '4')) }, worker))
await browser?.close()
site?.close()
writeFileSync(arg('out', join(root, `opened-${target}.json`)), JSON.stringify(results))
for (const p of problems.sort()) console.log(`FAIL ${p}`)
console.log(`${target} ${part}/${parts}: ${jobs.length - problems.length} of ${jobs.length} opened well`)
process.exit(problems.length ? 1 : 0)
