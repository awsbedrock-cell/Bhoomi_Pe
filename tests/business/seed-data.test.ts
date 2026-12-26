import { describe, expect, it } from 'vitest'
import { ENTITY_KEYS, REGISTRY } from '../../src/store/registry'
import { validateRecord } from '../../src/lib/validation'
import { runSaveRules } from '../../src/lib/rules'

const ids = new Map(ENTITY_KEYS.map((k) => [k, new Set(REGISTRY[k].rows.map((r) => String(r.id)))]))

describe('every sample row obeys its entity spec, save rules and references', () => {
  for (const k of ENTITY_KEYS) {
    it(k, () => {
      const { meta, rows } = REGISTRY[k]
      const problems: string[] = []
      for (const r of rows) {
        const ruled = runSaveRules(r, meta.rules)
        const fe = validateRecord(ruled.record, meta.spec)
        for (const [f, m] of Object.entries(fe)) problems.push(`${String(r.id)} ${f}: ${m}`)
        for (const e of ruled.errors) problems.push(`${String(r.id)}: ${e}`)
        for (const f of meta.fields) {
          if (f.input === 'ref' && f.ref && r[f.key] && !ids.get(f.ref as never)?.has(String(r[f.key]))) problems.push(`${String(r.id)} ${f.key} → missing ${f.ref}`)
        }
      }
      expect(problems).toEqual([])
    })
  }
})
