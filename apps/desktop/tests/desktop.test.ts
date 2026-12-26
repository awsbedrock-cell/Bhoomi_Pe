import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { desktopConfig, isExternalAllowed, isInAppNavigation, secureWebPreferences } from '../config/desktop'
import { appVersion, desktopApi, isDesktop, openExternal } from '../lib/desktop'

const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8')

describe('desktop shell — security', () => {
  it('locks the renderer down', () => {
    const w = secureWebPreferences('/x/preload.js')
    expect(w.contextIsolation).toBe(true)
    expect(w.nodeIntegration).toBe(false)
    expect(w.sandbox).toBe(true)
    expect(w.webSecurity).toBe(true)
    expect(w.preload).toBe('/x/preload.js')
  })
  it('main process builds the window from secureWebPreferences only', () => {
    const main = read('../electron/main.ts')
    expect(main).toContain('secureWebPreferences(')
    expect(main).not.toMatch(/nodeIntegration|contextIsolation|webSecurity/)
    expect(main).toContain("return { action: 'deny' }")
  })
  it('preload exposes desktopApi and nothing else', () => {
    const pre = read('../electron/preload.ts')
    expect(pre.match(/exposeInMainWorld\(/g)?.length).toBe(1)
    expect(pre).toContain("exposeInMainWorld('desktopApi'")
  })
  it('only https, mailto and tel leave the app', () => {
    expect(isExternalAllowed('https://bhoomipe.in')).toBe(true)
    expect(isExternalAllowed('mailto:help@bhoomipe.in')).toBe(true)
    expect(isExternalAllowed('tel:112')).toBe(true)
    expect(isExternalAllowed('http://bhoomipe.in')).toBe(false)
    expect(isExternalAllowed('file:///etc/passwd')).toBe(false)
    expect(isExternalAllowed('javascript:alert(1)')).toBe(false)
    expect(isExternalAllowed('not a url')).toBe(false)
  })
  it('in-app navigation stays inside the bundled renderer', () => {
    const home = 'file:///app/renderer/index.html'
    expect(isInAppNavigation('file:///app/renderer/index.html#/listings', home)).toBe(true)
    expect(isInAppNavigation('file:///app/other.html', home)).toBe(false)
    expect(isInAppNavigation('https://evil.example/', home)).toBe(false)
  })
})

describe('desktop shell — config and seam', () => {
  it('window fits a phone width up to a desktop', () => {
    expect(desktopConfig.window.minWidth).toBe(375)
    expect(desktopConfig.window.width).toBeGreaterThanOrEqual(1280)
  })
  it('lib/desktop falls back safely outside the shell', async () => {
    expect(desktopApi()).toBeNull()
    expect(isDesktop()).toBe(false)
    expect(await appVersion()).toBe('')
    expect(await openExternal('https://bhoomipe.in')).toBe(false)
  })
  it('lib/desktop uses the bridge inside the shell', async () => {
    const g = globalThis as { desktopApi?: unknown }
    g.desktopApi = { platform: 'win32', version: async () => '0.2.0', openExternal: async () => true }
    expect(isDesktop()).toBe(true)
    expect(await appVersion()).toBe('0.2.0')
    expect(await openExternal('https://bhoomipe.in')).toBe(true)
    delete g.desktopApi
  })
  it('package build ships the web renderer and the compiled shell', () => {
    const pkg = JSON.parse(read('../package.json'))
    expect(pkg.main).toBe('dist-electron/electron/main.js')
    expect(pkg.build.files).toEqual(expect.arrayContaining(['dist-electron/**', 'renderer/**']))
    expect(pkg.scripts.build).toContain('../web')
  })
})
