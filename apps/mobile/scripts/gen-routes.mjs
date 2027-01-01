// One route file per page file: src/pages/<id>.json with route '/a/:id' → app/a/[id].tsx (a path with children → its folder's index.tsx).
// Run after adding a page: npm run routes.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = fileURLToPath(new URL('..', import.meta.url))
const dir = join(here, '../../src/pages')
const pages = readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')))
const all = pages.map((p) => p.route)
const fileFor = (route) => {
  const segs = route === '/' ? [] : route.slice(1).split('/').map((s) => (s.startsWith(':') ? `[${s.slice(1)}]` : s))
  return !segs.length ? 'index.tsx' : all.some((o) => o.startsWith(`${route}/`)) ? `${segs.join('/')}/index.tsx` : `${segs.join('/')}.tsx`
}
// expo-router: two different names for a parameter in one folder would clash.
const names = new Map()
for (const r of all) r.split('/').forEach((s, i, segs) => {
  if (!s.startsWith(':')) return
  const at = segs.slice(0, i).join('/')
  if ((names.get(at) ?? s) !== s) throw new Error(`two parameter names under ${at}: ${names.get(at)} and ${s}`)
  names.set(at, s)
})
const app = join(here, 'app')
for (const e of readdirSync(app)) if (!['_layout.tsx', '+not-found.tsx'].includes(e)) rmSync(join(app, e), { recursive: true, force: true })
const write = (file, body) => { mkdirSync(dirname(join(app, file)), { recursive: true }); writeFileSync(join(app, file), `import ${body.includes('<Page ') ? 'Page' : 'Playground'} from '@mobile/${body.includes('<Page ') ? 'Page' : 'Playground'}'\n\nexport default function Route() {\n  return ${body}\n}\n`) }
for (const p of pages) write(fileFor(p.route), `<Page id="${p.id}" />`)
write('playground.tsx', '<Playground />')
console.log(`routes: ${pages.length} pages and the playground`)
