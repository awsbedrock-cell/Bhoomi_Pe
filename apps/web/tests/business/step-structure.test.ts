import { describe, expect, it } from 'vitest'
import { REGISTRY, type EntityKey } from '../../../../src/store/registry'
import type { Condition, Effect, RelatedGuard, ValueExpr } from '../../../../src/lib/rules'

/** Every step of a record must write and read fields that exist, on records that exist. */
const fieldsOf = (k: string) => new Set(['id', 'createdAt', ...Object.keys(REGISTRY[k as EntityKey]?.meta.spec ?? {})])

function reads(e: ValueExpr): string[] {
  if ('field' in e) return [e.field]
  if ('increment' in e) return [e.increment]
  if ('template' in e) return [...e.template.matchAll(/\{(\w+)\}/g)].map((m) => m[1])
  return []
}

describe('steps of every record', () => {
  for (const [key, entry] of Object.entries(REGISTRY)) {
    if (!entry.meta.transitions.length) continue
    it(key, () => {
      const own = fieldsOf(key)
      const bad: string[] = []
      for (const t of entry.meta.transitions) {
        const asked = new Set((t.ask ?? []).map((a) => a.key))
        const saved = new Set((t.effects ?? []).map((e) => e.saveAs ?? ''))
        const known = (f: string, rel?: string) =>
          own.has(f) || asked.has(f) || saved.has(f) || /^_(actorId|actorRole|actorLabel|language|templateId|items|reason)$/.test(f) || (f.startsWith('_before_') && own.has(f.slice(8))) || (!!rel && f.startsWith('rel_') && fieldsOf(rel).has(f.slice(4)))
        const say = (what: string) => bad.push(`${t.action}: ${what}`)
        for (const i of t.inputs ?? []) if (!own.has(i)) say(`asks for ${i}`)
        for (const k of Object.keys(t.set ?? {})) if (!own.has(k)) say(`sets ${k}`)
        for (const c of t.guards ?? []) if (!known(c.field)) say(`checks ${c.field}`)
        const link = (l: { entity: string; foreignKey: string; localKey?: string; where?: readonly Condition[] }, what: string) => {
          if (!REGISTRY[l.entity as EntityKey]) return say(`${what}: no entity ${l.entity}`)
          if (!fieldsOf(l.entity).has(l.foreignKey)) say(`${what}: ${l.entity}.${l.foreignKey}`)
          if (l.localKey && !known(l.localKey)) say(`${what}: local ${l.localKey}`)
          for (const c of l.where ?? []) if (!fieldsOf(l.entity).has(c.field)) say(`${what}: ${l.entity}.${c.field}`)
        }
        for (const g of (t.related ?? []) as RelatedGuard[]) link(g, 'related')
        for (const e of (t.effects ?? []) as Effect[]) {
          if (!REGISTRY[e.entity as EntityKey]) { say(`writes ${e.entity}`); continue }
          if (e.forEach) link(e.forEach, 'forEach')
          if (e.kind === 'update') link({ entity: e.entity, foreignKey: e.foreignKey ?? 'id', localKey: e.localKey, where: e.where }, 'update')
          for (const [f, v] of Object.entries(e.values)) {
            if (!fieldsOf(e.entity).has(f)) say(`writes ${e.entity}.${f}`)
            const options = entry && REGISTRY[e.entity as EntityKey].meta.spec[f]?.enum
            if ('literal' in v && v.literal !== '' && options && !options.includes(v.literal as never)) say(`writes ${e.entity}.${f} = ${String(v.literal)}`)
            for (const r of reads(v)) if (!known(r, e.forEach?.entity)) say(`reads ${r}`)
          }
        }
      }
      expect(bad).toEqual([])
    })
  }
})
