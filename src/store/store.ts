/**
 * store/store.ts — in-browser mock database over the entity registry.
 * Every write: validates against the entity spec (lib/validation), applies the entity's
 * declarative rules (lib/rules), and appends an audit entry (Access Control and Audit).
 * Persistence goes only through lib/persist.
 */
import { useSyncExternalStore } from 'react'
import { persist } from '../lib/persist'
import { validateRecord } from '../lib/validation'
import { applyTransition, availableTransitions, computeAll, runSaveRules } from '../lib/rules'
import type { EntityRecord } from '../lib/entity'
import { REGISTRY, metaOf, type EntityKey } from './registry'

export type Actor = { role: string; label: string }
export type WriteResult = { ok: true; record: EntityRecord } | { ok: false; fieldErrors: Record<string, string>; errors: string[] }

type State = Record<string, EntityRecord[]>

const DB_KEY = 'db:v1'

function seed(): State {
  const s: State = {}
  for (const [key, entry] of Object.entries(REGISTRY)) s[key] = entry.rows.map((r) => ({ ...r }))
  return s
}

function load(): State {
  const saved = persist.get<State | null>(DB_KEY, null)
  const base = seed()
  if (!saved) return base
  // Keep saved rows, but add entities introduced after the save.
  for (const key of Object.keys(base)) if (!Array.isArray(saved[key])) saved[key] = base[key]
  return saved
}

let state: State = load()
const listeners = new Set<() => void>()

function commit(next: State) {
  state = next
  persist.set(DB_KEY, state)
  for (const l of listeners) l()
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

let seq = 0
function newId(prefix: string) {
  seq += 1
  return `${prefix}-${Date.now().toString(36)}${seq.toString(36)}`
}

function audit(actor: Actor, action: string, targetType: string, targetId: string, result: 'ALLOWED' | 'BLOCKED', detail = '', fromState = '', toState = '') {
  const entry: EntityRecord = {
    id: newId('aud'),
    actorRole: actor.role,
    actorLabel: actor.label,
    action,
    targetType,
    targetId,
    fromState,
    toState,
    result,
    detail,
    createdAt: new Date().toISOString(),
  }
  return entry
}

function withAudit(next: State, entry: EntityRecord): State {
  return { ...next, auditLog: [entry, ...(next.auditLog ?? [])] }
}

function validate(key: string, record: EntityRecord): { record: EntityRecord; fieldErrors: Record<string, string>; errors: string[] } {
  const meta = metaOf(key)
  const ruled = runSaveRules(record, meta.rules)
  const fieldErrors = validateRecord(ruled.record, meta.spec)
  return { record: ruled.record, fieldErrors, errors: ruled.errors }
}

export const db = {
  all(key: EntityKey): EntityRecord[] {
    return state[key] ?? []
  },

  get(key: EntityKey, id: string | undefined | null): EntityRecord | undefined {
    if (!id) return undefined
    return (state[key] ?? []).find((r) => r.id === id)
  },

  create(key: EntityKey, data: Record<string, unknown>, actor: Actor): WriteResult {
    const meta = metaOf(key)
    const draft: EntityRecord = { ...data, id: newId(meta.idPrefix) }
    const v = validate(key, draft)
    if (Object.keys(v.fieldErrors).length || v.errors.length) return { ok: false, fieldErrors: v.fieldErrors, errors: v.errors }
    const record: EntityRecord = { createdAt: new Date().toISOString(), ...v.record }
    commit(withAudit({ ...state, [key]: [record, ...(state[key] ?? [])] }, audit(actor, `${key}.create`, key, record.id, 'ALLOWED')))
    return { ok: true, record }
  },

  update(key: EntityKey, id: string, patch: Record<string, unknown>, actor: Actor): WriteResult {
    const current = db.get(key, id)
    if (!current) return { ok: false, fieldErrors: {}, errors: ['Record not found'] }
    const v = validate(key, { ...current, ...patch, id })
    if (Object.keys(v.fieldErrors).length || v.errors.length) return { ok: false, fieldErrors: v.fieldErrors, errors: v.errors }
    commit(withAudit({ ...state, [key]: state[key].map((r) => (r.id === id ? v.record : r)) }, audit(actor, `${key}.update`, key, id, 'ALLOWED', Object.keys(patch).join(', '))))
    return { ok: true, record: v.record }
  },

  remove(key: EntityKey, id: string, actor: Actor): void {
    commit(withAudit({ ...state, [key]: (state[key] ?? []).filter((r) => r.id !== id) }, audit(actor, `${key}.delete`, key, id, 'ALLOWED')))
  },

  transition(key: EntityKey, id: string, action: string, inputs: Record<string, unknown>, actor: Actor): WriteResult {
    const meta = metaOf(key)
    const current = db.get(key, id)
    if (!current || !meta.statusField) return { ok: false, fieldErrors: {}, errors: ['Record not found'] }
    const from = String(current[meta.statusField] ?? '')
    const t = meta.transitions.find((x) => x.action === action)
    const allowed = t && availableTransitions([t], from, actor.role).length === 1
    if (!t || !allowed) {
      commit(withAudit(state, audit(actor, `${key}.${action}`, key, id, 'BLOCKED', 'Role has no permission for this action in this state', from)))
      return { ok: false, fieldErrors: {}, errors: ['You do not have permission to do this — the attempt was recorded.'] }
    }
    const moved = applyTransition(current, t, meta.statusField, inputs)
    if (moved.errors.length) return { ok: false, fieldErrors: {}, errors: moved.errors }
    const v = validate(key, moved.record)
    if (Object.keys(v.fieldErrors).length || v.errors.length) return { ok: false, fieldErrors: v.fieldErrors, errors: v.errors }
    const to = String(v.record[meta.statusField] ?? '')
    commit(withAudit({ ...state, [key]: state[key].map((r) => (r.id === id ? v.record : r)) }, audit(actor, `${key}.${action}`, key, id, 'ALLOWED', t.prdRef, from, to)))
    return { ok: true, record: v.record }
  },

  reset(): void {
    commit(seed())
  },
}

/** Live rows of one entity, with the entity's compute rules applied. */
export function useRows(key: EntityKey): EntityRecord[] {
  const rows = useSyncExternalStore(subscribe, () => state[key] ?? [])
  return rows
}

export function useRecord(key: EntityKey, id: string | undefined | null): EntityRecord | undefined {
  const rows = useRows(key)
  return id ? rows.find((r) => r.id === id) : undefined
}

/** Derived (compute-rule) values for a record — never stored. */
export function derived(key: EntityKey, record: EntityRecord | undefined): Record<string, unknown> {
  if (!record) return {}
  return computeAll(metaOf(key).rules, record)
}
