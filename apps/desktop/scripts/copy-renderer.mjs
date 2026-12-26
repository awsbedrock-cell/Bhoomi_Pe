// Copies the apps/web production build into renderer/ — the desktop window loads it from disk (file://, HashRouter).
import { cpSync, existsSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const from = fileURLToPath(new URL('../../web/dist', import.meta.url))
const to = fileURLToPath(new URL('../renderer', import.meta.url))
if (!existsSync(`${from}/index.html`)) {
  console.error('apps/web/dist is missing — run the web build first (npm run build does).')
  process.exit(1)
}
rmSync(to, { recursive: true, force: true })
cpSync(from, to, { recursive: true })
console.log('renderer copied from apps/web/dist')
