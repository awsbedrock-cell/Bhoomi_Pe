/** Writes the lists of entities, pages and playground examples that the apps import. Run after adding a file: node scripts/index-files.mjs */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
const list = (dir, end) => readdirSync(new URL(`../src/${dir}/`, import.meta.url)).filter((f) => f.endsWith(end)).map((f) => f.slice(0, -end.length)).sort()
const write = (file, text) => writeFileSync(new URL(`../src/${file}`, import.meta.url), text)
const entities = list('data', '.ts').filter((n) => readFileSync(new URL(`../src/data/${n}.ts`, import.meta.url), 'utf8').includes('export const entity: Entity'))
write('store/entities.ts', `/** store/entities.ts — every entity of the site. Made by scripts/index-files.mjs; do not edit. */\nimport type { Entity } from '../lib/mock-api'\n${entities.map((n) => `import { entity as ${n} } from '../data/${n}'`).join('\n')}\n\n// eslint-disable-next-line @typescript-eslint/no-explicit-any\nexport const entities: Record<string, Entity<any>> = {\n${entities.map((n) => `  ${n},`).join('\n')}\n}\n`)
const pages = list('pages', '.json')
write('pages/index.ts', `/** pages/index.ts — every page of the site. Made by scripts/index-files.mjs; do not edit. */\nimport type { SitePage } from '../view/types'\n${pages.map((n, i) => `import p${i} from './${n}.json'`).join('\n')}\n\nexport const pages = [${pages.map((_, i) => `p${i}`).join(', ')}] as unknown as SitePage[]\n`)
const plays = list('playground', '.json')
write('playground/index.ts', `/** playground/index.ts — examples of every component. Made by scripts/index-files.mjs; do not edit. */\nimport type { Example } from '../view/types'\n${plays.map((n) => `import ${n} from './${n}.json'`).join('\n')}\n\nexport const playground = { ${plays.join(', ')} } as unknown as Record<string, Example[]>\n`)
console.log(`${entities.length} entities, ${pages.length} pages, ${plays.length} components with examples`)
