/**
 * store/api.ts — the one data access every page block uses, in the shape of lib/mock-api.ts.
 * Rows, saves, steps and the audit trail come from store.ts; this file only gives them that shape.
 */
import type { MockApi, Row, Saved } from '../lib/mock-api'
import { makeMatcher } from '../lib/match'
import { entities } from './entities'
import { currentActor } from './session'
import type { EntityKey } from './registry'
import { db, subscribe, version, type WriteResult } from './store'

const saved = (r: WriteResult): Saved => (r.ok ? { ok: true, row: r.record as Row, errors: {} } : { ok: false, errors: { ...r.fieldErrors, ...(r.errors.length ? { _record: r.errors.join(' ') } : {}) } })
const entity = (name: string) => {
  if (!entities[name]) throw new Error(`api: no entity "${name}"`)
  return entities[name]
}

export const api: MockApi = {
  entity,
  list: (name, keep = () => true) => (entity(name), (db.all(name as EntityKey) as Row[]).filter(keep)),
  get: (name, id) => (entity(name), db.get(name as EntityKey, id) as Row | undefined),
  create: (name, record) => saved(db.create(name as EntityKey, record, currentActor())),
  update: (name, id, patch) => saved(db.update(name as EntityKey, id, patch, currentActor())),
  remove: (name, id) => (db.remove(name as EntityKey, id, currentActor()), { ok: true, errors: {} }),
  subscribe,
  version,
}

/** Ids are unique over all entities (a test checks it), so a page condition can follow any link. */
let at = -1
let byId = new Map<string, Row>()
export function find(id: string): Row | undefined {
  if (at !== version()) {
    byId = new Map(Object.keys(entities).flatMap((k) => (db.all(k as EntityKey) as Row[]).map((r) => [r.id, r] as const)))
    at = version()
  }
  return byId.get(id)
}
export const matches = makeMatcher(find, api.list)
