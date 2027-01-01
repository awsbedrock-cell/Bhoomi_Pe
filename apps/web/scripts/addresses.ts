/** Prints who opens which page with which record, for the browser checks: [{ id, persona, at }]. Run: npx tsx scripts/addresses.ts */
import { writeFileSync } from 'node:fs'
import { pages } from '../../../src/pages'
import { addressFor, visitors } from '../../../src/testing/visit'

const list = pages.map((p) => {
  const who = visitors(p).map((persona) => ({ persona, at: addressFor(p, persona) })).find((x) => x.at)
  if (!who) throw new Error(`${p.id}: nobody can open ${p.route}`)
  return { id: p.id, ...who }
})
const to = process.argv[2]
if (to) writeFileSync(to, JSON.stringify(list, null, 1))
else console.log(JSON.stringify(list))
