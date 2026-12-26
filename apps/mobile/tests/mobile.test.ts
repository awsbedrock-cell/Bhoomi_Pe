import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ROUTE_TABLE } from '../src/screens/routeTable'
import { screens } from '@shared/data/screen'
import { imagery } from '@shared/config/imagery'
import { REGISTRY } from '@shared/store/registry'
import { ACCESS } from '@shared/config/access'

const here = (p: string) => new URL(p, import.meta.url)
const read = (p: string) => readFileSync(here(p), 'utf8')
const webPaths = [...read('../../web/src/App.tsx').matchAll(/^\s*\{ path: '([^']+)'/gm)].map((m) => m[1])
const tablePaths = ROUTE_TABLE.map((r) => r.path)

function routeFile(p: string): string {
  const segs = p === '/' ? [] : p.slice(1).split('/').map((s) => (s.startsWith(':') ? `[${s.slice(1)}]` : s))
  if (!segs.length) return 'index.tsx'
  const kids = tablePaths.some((o) => o !== p && o.startsWith(`${p}/`))
  return kids ? `${segs.join('/')}/index.tsx` : `${segs.join('/')}.tsx`
}

describe('mobile route map = web route map', () => {
  it('has exactly the web routes, in order (regenerate with npm run routes)', () => {
    expect(tablePaths).toEqual(webPaths)
  })
  it('has one expo-router file per route, each rendering its own path', () => {
    for (const p of tablePaths) {
      const f = here(`../app/${routeFile(p)}`)
      expect(existsSync(f), p).toBe(true)
      expect(readFileSync(f, 'utf8')).toContain(`path=${JSON.stringify(p)}`)
    }
  })
  it('has no stray route files', () => {
    const walk = (d: string): string[] => readdirSync(here(`../app/${d}`), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}${e.name}/`) : [`${d}${e.name}`]))
    const files = walk('').filter((f) => !['_layout.tsx', '+not-found.tsx'].includes(f))
    expect(files.sort()).toEqual(tablePaths.map(routeFile).sort())
  })
  it('opens every project-hub screen', () => {
    for (const s of screens) expect(tablePaths, s.hubKey).toContain(s.route)
  })
  it('guards every route with a known access key and points records at real entities', () => {
    for (const r of ROUTE_TABLE) {
      expect(ACCESS[r.access], r.path).toBeTruthy()
      if (r.entity) expect(REGISTRY[r.entity], r.path).toBeTruthy()
      for (const rel of r.related ?? []) expect(REGISTRY[rel.entity], `${r.path} → ${rel.entity}`).toBeTruthy()
      if (r.kind === 'redirect') {
        const ok = tablePaths.some((t) => new RegExp(`^${t.replace(/:[A-Za-z]+/g, '[^/]+')}$`).test(String(r.to)))
        expect(ok, `${r.path} → ${r.to}`).toBe(true)
      }
    }
  })
  it('maps every hand-built native screen to a route component that exists', () => {
    const native = [...read('../src/screens/RouteScreen.tsx').matchAll(/^ {2}(\w+): \(/gm)].map((m) => m[1])
    const comps = new Set(ROUTE_TABLE.map((r) => r.component))
    expect(native.length).toBeGreaterThanOrEqual(20)
    for (const n of native) expect(comps.has(n), n).toBe(true)
  })
})

describe('design tokens and assets', () => {
  it('theme colours match tokens.css exactly (regenerate with npm run tokens)', async () => {
    const { colors } = await import('../src/theme/colors')
    const css = read('../../../tokens.css')
    const root = css.slice(css.indexOf(':root'), css.indexOf('}', css.indexOf(':root')))
    const tokens = [...root.matchAll(/--color-([\w-]+):\s*(\d+)\s+(\d+)\s+(\d+);/g)]
    expect(Object.keys(colors).length).toBe(tokens.length)
    for (const m of tokens) {
      const key = m[1].replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase()) as keyof typeof colors
      expect(colors[key]).toBe(`rgb(${m[2]}, ${m[3]}, ${m[4]})`)
    }
  })
  it('no hex colours in mobile code', () => {
    const walk = (d: string): string[] => readdirSync(here(d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}${e.name}/`) : [`${d}${e.name}`]))
    for (const f of [...walk('../src/'), ...walk('../app/')].filter((x) => /\.tsx?$/.test(x))) {
      expect(read(f), f).not.toMatch(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/)
    }
  })
  it('bundles every picture the shared data names', () => {
    const map = read('../src/lib/images.ts')
    const wanted = new Set<string>([imagery.mapBase, imagery.login, ...imagery.listingFallback])
    for (const r of REGISTRY.mediaAsset.rows) {
      wanted.add(String(r.src))
      wanted.add(String(r.thumbSrc))
    }
    for (const p of wanted) {
      expect(map, p).toContain(`'${p}'`)
      expect(existsSync(here(`../assets/${p}`)), p).toBe(true)
    }
  })
  it('storage seam: only lib/platform.ts touches AsyncStorage or expo modules', () => {
    const walk = (d: string): string[] => readdirSync(here(d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}${e.name}/`) : [`${d}${e.name}`]))
    for (const f of [...walk('../src/'), ...walk('../app/')].filter((x) => /\.tsx?$/.test(x) && !x.includes('/lib/'))) {
      const s = read(f)
      expect(s, f).not.toMatch(/AsyncStorage|from 'expo-(?!router|status-bar)/)
    }
  })
})
