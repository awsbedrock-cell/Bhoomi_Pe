import { describe, expect, it } from 'vitest'
import { ENTITY_KEYS, REGISTRY } from '../../src/store/registry'

describe('every declared business rule points at real states and fields', () => {
  for (const k of ENTITY_KEYS) {
    const { meta, rows } = REGISTRY[k]
    const fields = new Set([...meta.fields.map((f) => f.key), ...Object.keys(rows[0] ?? {}), 'id', 'createdAt'])
    it(k, () => {
      const problems: string[] = []
      const states = meta.statusField ? (meta.spec[meta.statusField]?.enum as readonly string[] | undefined) : undefined
      for (const t of meta.transitions) {
        if (states) {
          if (t.from !== '*') for (const f of t.from) if (!states.includes(f)) problems.push(`${t.action}: from ${f} not a state`)
          if (typeof t.to === 'string' && !states.includes(t.to)) problems.push(`${t.action}: to ${t.to} not a state`)
        }
        for (const g of t.guards ?? []) if (!g.field.startsWith('_') && !fields.has(g.field)) problems.push(`${t.action}: guard field ${g.field}`)
        for (const f of Object.keys(t.set ?? {})) if (!fields.has(f)) problems.push(`${t.action}: set field ${f}`)
        if (!t.prdRef) problems.push(`${t.action}: no PRD reference`)
      }
      for (const r of meta.rules) {
        if (!r.prdRef) problems.push(`${r.id}: no PRD reference`)
        if (r.kind === 'guard') for (const c of [...(r.when ?? []), ...r.require]) if (!fields.has(c.field)) problems.push(`${r.id}: field ${c.field}`)
      }
      expect(problems).toEqual([])
    })
  }
})
