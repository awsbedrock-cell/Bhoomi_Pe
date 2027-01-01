import { createRequire } from 'node:module'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { imagery } from '@shared/config/imagery'
import { pages } from '@shared/pages'
import { REGISTRY } from '@shared/store/registry'

const here = (p: string) => new URL(p, import.meta.url)
const read = (p: string) => readFileSync(here(p), 'utf8')
const walk = (d: string): string[] => readdirSync(here(d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}${e.name}/`) : [`${d}${e.name}`]))
const code = [...walk('../src/'), ...walk('../app/')].filter((x) => /\.tsx?$/.test(x))

describe('the phone has every page of the plan', () => {
  it('has one route file for each page, and no other', () => {
    const found = walk('../app/').map((f) => /<Page id="([\w-]+)"/.exec(read(f))?.[1]).filter(Boolean)
    expect(found.sort()).toEqual(pages.map((p) => p.id).sort())
  })
})

describe('classes that come and go must not crash the development app on a real phone', () => {
  // wrap-jsx.js of css-interop upgrades a part when a class with a CSS variable, a transition or an animation appears later, and fails.
  const require = createRequire(import.meta.url)
  for (const os of ['android', 'ios']) {
    it(`compiles for ${os} without variables, transitions, animations or pressed states`, async () => {
      process.env.NATIVEWIND_OS = os
      const config = require.resolve('../tailwind.config.js')
      delete require.cache[config]
      const cwd = process.cwd()
      process.chdir(fileURLToPath(here('..')))
      const made = await require('postcss')([require('tailwindcss')({ ...require(config), content: [...code.map((f) => fileURLToPath(here(f)))] })]).process('@tailwind components; @tailwind utilities;', { from: undefined })
      process.chdir(cwd)
      const { cssToReactNativeRuntime } = require('react-native-css-interop/css-to-rn') as { cssToReactNativeRuntime: (css: string, o: object) => { rules?: Record<string, Record<string, unknown>> } }
      const rules = Object.entries(cssToReactNativeRuntime(made.css, { inlineRem: 16 }).rules ?? {})
      expect(rules.length).toBeGreaterThan(100)
      const risky = rules.filter(([, r]) => ['variables', 'animation', 'container', 'active', 'hover', 'focus'].some((k) => r[k])).map(([name]) => name)
      expect(risky).toEqual([])
    })
  }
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
    for (const f of code) expect(read(f), f).not.toMatch(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/)
  })
  it('bundles every picture the shared data names', () => {
    const map = read('../src/lib/images.ts')
    const wanted = new Set<string>([imagery.mapBase, imagery.login, ...imagery.listingFallback])
    for (const r of REGISTRY.mediaAsset.rows) { wanted.add(String(r.src)); wanted.add(String(r.thumbSrc)) }
    for (const p of wanted) {
      expect(map, p).toContain(`'${p}'`)
      expect(existsSync(here(`../assets/${p}`)), p).toBe(true)
    }
  })
  it('only lib/ touches the phone: AsyncStorage and expo modules', () => {
    for (const f of code.filter((x) => !x.includes('/lib/'))) expect(read(f), f).not.toMatch(/AsyncStorage|from 'expo-(?!router|status-bar)/)
  })
})
