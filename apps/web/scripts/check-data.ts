/** Checks every sample row: entity spec, save rules, and that every reference points at a real record. Run: npm run check:data */
import { REGISTRY, ENTITY_KEYS } from '@shared/store/registry'
import { validateRecord } from '@shared/lib/validation'
import { runSaveRules } from '@shared/lib/rules'
let bad = 0, total = 0
const ids = new Map<string, Set<string>>()
for (const k of ENTITY_KEYS) ids.set(k, new Set(REGISTRY[k].rows.map((r) => String(r.id))))
for (const k of ENTITY_KEYS) {
  const { meta, rows } = REGISTRY[k]
  for (const r of rows) {
    total++
    const ruled = runSaveRules(r, meta.rules)
    const fe = validateRecord(ruled.record, meta.spec)
    const errs = [...Object.entries(fe).map(([f, m]) => `${f}: ${m}`), ...ruled.errors]
    // dangling references
    for (const f of meta.fields) {
      if (f.input === 'ref' && f.ref && r[f.key] && !ids.get(f.ref)?.has(String(r[f.key]))) errs.push(`${f.key} → missing ${f.ref} ${String(r[f.key])}`)
    }
    if (errs.length) { bad++; console.log(`${k} ${r.id}: ${errs.join('; ')}`) }
  }
}
console.log(`rows ${total}, with problems ${bad}`)
