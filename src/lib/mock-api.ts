/**
 * lib/mock-api.ts — canonical mock API over the entity mockups.
 *
 * Copy verbatim into the site's `src/lib/mock-api.ts`; `src/lib/api.ts`
 * creates the one instance every screen uses. No server and no database:
 * rows come from `src/data/<entity>.ts`, changes are kept through the
 * persist seam. Every write runs the entity's spec and rules, so a screen
 * cannot save what the business does not allow.
 *
 *   export const api = createMockApi({ entities, validateRecord, runRules, load, save })
 *   api.list('listing', r => r.status === 'live')
 *   api.create('listing', { title: 'Plot 12' })   // -> { ok, row, errors }
 */
import type { BusinessRule, EntitySpec, RuleResult } from './validation'

export type Row = { id: string } & Record<string, unknown>
/** `field` on this entity holds the id (or a list of ids) of a row in `to`. */
export type Relation = { field: string; to: string }
export type Entity<T extends { id: string } = Row> = {
  name: string
  rows: T[]
  spec: EntitySpec
  rules: BusinessRule[]
  relations: Relation[]
}
export type Saved = { ok: boolean; row?: Row; errors: Record<string, string> }

type Deps = {
  entities: Record<string, Entity<any>>
  validateRecord: (record: Record<string, unknown>, spec: EntitySpec) => Record<string, string>
  runRules: (record: Record<string, unknown>, rules: BusinessRule[], ctx?: Record<string, unknown>) => RuleResult
  /** Saved rows from an earlier visit, already read from the persist seam. */
  load?: () => Record<string, Row[]> | null
  save?: (all: Record<string, Row[]>) => void
}

export function createMockApi({ entities, validateRecord, runRules, load, save }: Deps) {
  const saved = load?.() ?? {}
  const rows: Record<string, Row[]> = {}
  for (const [name, e] of Object.entries(entities)) rows[name] = (saved[name] ?? e.rows).map((r: Row) => ({ ...r }))
  const listeners = new Set<() => void>()
  let version = 0
  let next = 0

  const entity = (name: string) => {
    if (!entities[name]) throw new Error(`mock-api: no entity "${name}"`)
    return entities[name]
  }
  const changed = () => { version++; save?.(rows); listeners.forEach((l) => l()) }
  const newId = (name: string) => {
    let id: string
    do id = `${name}-new-${++next}`; while (rows[name].some((r) => r.id === id))
    return id
  }

  /** Rules, then field checks, then links to other entities. */
  function check(name: string, record: Row, ctx?: Record<string, unknown>): Saved {
    const e = entity(name)
    const result = runRules(record, e.rules, ctx)
    const row = { ...record, ...result.patch } as Row
    const errors = { ...validateRecord(row, e.spec), ...result.errors }
    for (const { field, to } of e.relations) {
      const ids = ([] as unknown[]).concat(row[field] ?? []).filter((v) => v !== '')
      if (ids.some((id) => !rows[to].some((r) => r.id === id))) errors[field] ??= `${field} is not a known ${to}`
    }
    return { ok: Object.keys(errors).length === 0, row, errors }
  }

  return {
    entity,
    list: (name: string, keep: (r: Row) => boolean = () => true) => { entity(name); return rows[name].filter(keep) },
    get: (name: string, id: string) => { entity(name); return rows[name].find((r) => r.id === id) },
    create(name: string, record: Record<string, unknown>, ctx?: Record<string, unknown>): Saved {
      entity(name)
      const result = check(name, { ...record, id: String(record.id ?? newId(name)) }, ctx)
      if (result.ok && rows[name].some((r) => r.id === result.row!.id)) return { ok: false, errors: { id: 'id is already used' } }
      if (result.ok) { rows[name] = [...rows[name], result.row!]; changed() }
      return result
    },
    update(name: string, id: string, patch: Record<string, unknown>, ctx?: Record<string, unknown>): Saved {
      entity(name)
      const old = rows[name].find((r) => r.id === id)
      if (!old) return { ok: false, errors: { _record: `no ${name} ${id}` } }
      const result = check(name, { ...old, ...patch, id }, { ...ctx, before: old })
      if (result.ok) { rows[name] = rows[name].map((r) => (r.id === id ? result.row! : r)); changed() }
      return result
    },
    /** Refuses while another row still points here. */
    remove(name: string, id: string): Saved {
      entity(name)
      for (const [other, e] of Object.entries(entities)) for (const { field, to } of e.relations) {
        if (to === name && rows[other].some((r) => ([] as unknown[]).concat(r[field] ?? []).includes(id)))
          return { ok: false, errors: { _record: `${other} still uses this ${name}` } }
      }
      if (!rows[name].some((r) => r.id === id)) return { ok: false, errors: { _record: `no ${name} ${id}` } }
      rows[name] = rows[name].filter((r) => r.id !== id)
      changed()
      return { ok: true, errors: {} }
    },
    /** For React's useSyncExternalStore: every open screen follows a change. */
    subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener) } },
    version: () => version,
  }
}
export type MockApi = ReturnType<typeof createMockApi>
