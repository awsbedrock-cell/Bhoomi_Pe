/**
 * The whole check of one built app: every page at every width, every part, and every journey, in parts side by side.
 *   node scripts/check-app.mjs web|mobile|desktop [--out results.json]
 * Writes one results file for `contract.mjs rendered`. Needs the app built before.
 */
import { spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const target = process.argv[2] ?? 'web'
const outAt = process.argv.indexOf('--out')
const root = fileURLToPath(new URL('..', import.meta.url))
const dir = mkdtempSync(join(tmpdir(), `check-${target}-`))
const out = outAt > 0 ? process.argv[outAt + 1] : join(dir, 'results.json')
const run = (cmd, args, cwd = root) => new Promise((done) => spawn(cmd, args, { cwd, stdio: 'inherit', shell: cmd === 'npx' }).on('exit', (code) => done(code ?? 1)))
const addresses = join(dir, 'addresses.json')
if (await run('npx', ['tsx', 'scripts/addresses.ts', `"${addresses}"`], join(root, 'apps/web'))) process.exit(1)
const PARTS = target === 'desktop' ? 2 : 3
const files = [...Array.from({ length: PARTS }, (_, i) => join(dir, `pages-${i + 1}.json`)), join(dir, 'journeys.json')]
const codes = await Promise.all(Array.from({ length: PARTS }, (_, i) => run(process.execPath, ['scripts/open-pages.mjs', '--target', target, '--addresses', addresses, '--part', `${i + 1}/${PARTS}`, '--tabs', target === 'desktop' ? '2' : '4', '--out', files[i]])))
codes.push(await run(process.execPath, ['scripts/walk-journeys.mjs', '--target', target, '--tabs', target === 'desktop' ? '4' : '6', '--out', files.at(-1)]))
const all = { pages: {}, components: {}, journeys: {} }
for (const f of files) {
  const r = JSON.parse(readFileSync(f, 'utf8'))
  for (const [id, widths] of Object.entries(r.pages ?? {})) all.pages[id] = { ...all.pages[id], ...widths }
  Object.assign(all.components, r.components)
  Object.assign(all.journeys, r.journeys)
}
writeFileSync(out, JSON.stringify(all))
console.log(`${target}: results in ${out}`)
process.exit(codes.some(Boolean) ? 1 : 0)
