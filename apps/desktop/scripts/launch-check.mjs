// e2e: launches the built desktop app with Playwright's Electron driver and checks that the web renderer
// loads, the route map works (hash routes) and the preload bridge is present while Node stays out of the page.
import { _electron as electron } from 'playwright'

const app = await electron.launch({ args: ['.', '--no-sandbox'], env: { ...process.env, ELECTRON_DISABLE_SECURITY_WARNINGS: '1' } })
const fail = []
try {
  const win = await app.firstWindow()
  await win.waitForLoadState('domcontentloaded')
  await win.waitForSelector('main', { timeout: 20000 })
  const title = await win.title()
  if (!/BhoomiPe/.test(title)) fail.push(`title was "${title}"`)
  const bridge = await win.evaluate(() => ({ api: typeof globalThis.desktopApi, node: typeof globalThis.require, proc: typeof globalThis.process }))
  if (bridge.api !== 'object') fail.push('desktopApi bridge missing')
  if (bridge.node !== 'undefined' || bridge.proc !== 'undefined') fail.push('Node APIs leaked into the renderer')
  for (const route of ['#/listings', '#/signup/language', '#/login']) {
    await win.evaluate((r) => { location.hash = r.slice(1) }, route)
    await win.waitForTimeout(800)
    const text = await win.locator('main').innerText()
    if (!text.trim()) fail.push(`${route} rendered empty`)
  }
  const version = await win.evaluate(() => globalThis.desktopApi.version())
  if (!version) fail.push('desktopApi.version() returned nothing')
  console.log(`window "${title}", app ${version}, bridge ok`)
} finally {
  await app.close()
}
if (fail.length) { console.error('FAIL ' + fail.join('; ')); process.exit(1) }
console.log('desktop launch check passed')
