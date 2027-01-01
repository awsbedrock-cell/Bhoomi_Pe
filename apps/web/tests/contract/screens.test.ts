/** Every page of the plan has its file, every link in code and data leads to a page, and ids are unique over all entities. */
import { readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { pages } from '@shared/pages'
import { pageAt } from '@shared/view/context'
import { screens } from '@shared/data/screen'
import { REGISTRY } from '@shared/store/registry'

const src = new URL('../../../../src/', import.meta.url)
const plan = JSON.parse(readFileSync(new URL('../business/contract.json', src), 'utf8')) as { pages: { id: string; route: string }[] }
const walk = (d: URL): URL[] => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(new URL(`${e.name}/`, d)) : [new URL(e.name, d)]))

describe('pages', () => {
  it('are the pages of the plan', () => expect(pages.map((p) => `${p.id} ${p.route}`).sort()).toEqual(plan.pages.map((p) => `${p.id} ${p.route}`).sort()))
  it('include every screen of the project hub', () => { for (const s of screens) expect(pageAt(s.route), s.hubKey).toBeTruthy() })
  it('have parents that exist', () => { for (const p of pages) if (p.parent) expect(pageAt(p.parent.replace(/:\w+/g, 'x')), p.id).toBeTruthy() })
})
describe('links', () => {
  const TOP = new Set(pages.map((p) => p.route.split('/')[1]).filter((x) => x && !x.startsWith(':')))
  it('lead to a page', () => {
    const bad: string[] = []
    for (const f of walk(src).filter((u) => /\.(ts|json)$/.test(u.pathname))) {
      for (const m of readFileSync(f, 'utf8').matchAll(/['"`](\/[a-z][\w\-/${}.:?()]*)['"`]/g)) {
        const path = m[1].replace(/\$?\{[^}]*\}+/g, 'x').replace(/:\w+/g, 'x')
        if (TOP.has(path.split('/')[1]) && !pageAt(path)) bad.push(`${f.pathname.split('/src/').pop()}: ${m[1]}`)
      }
    }
    expect(bad).toEqual([])
  })
})
it('ids are unique over all entities', () => {
  const seen = new Map<string, string>()
  const twice: string[] = []
  for (const [k, e] of Object.entries(REGISTRY)) for (const r of e.rows) { const had = seen.get(r.id); if (had) twice.push(`${r.id}: ${had}, ${k}`); seen.set(r.id, k) }
  expect(twice).toEqual([])
})
