/**
 * store/store.ts — in-browser mock database over the entity registry.
 * Every write: validates against the entity spec (lib/validation), applies the entity's
 * declarative rules (lib/rules), and appends an audit entry (Access Control and Audit).
 * Persistence goes only through lib/persist.
 */
import { useEffect, useState, useSyncExternalStore } from 'react'
import { persist } from '../lib/persist'
import { request } from '../lib/api'
import { liveMode, mirrorCommit } from '../platform/live'
import { runRules, validateRecord } from '../lib/validation'
import { allHold, applyTransition, availableTransitions, checkRelated, computeAll, relatedRows, resolveValues, runSaveRules, type Effect } from '../lib/rules'
import type { EntityRecord } from '../lib/entity'
import { REGISTRY, metaOf, rulesOf, type EntityKey } from './registry'
import { nowIso, nowMs, restartDemoClock } from '../lib/clock'
import { getLanguage } from '../lib/i18n'

export type Actor = { role: string; label: string; id?: string }
export type WriteResult = { ok: true; record: EntityRecord } | { ok: false; fieldErrors: Record<string, string>; errors: string[] }

type State = Record<string, EntityRecord[]>

/** Same key the platform live bridge (platform/live.ts, generated) hydrates. */
const DB_KEY = 'db:v4'
/** Bump when the bundled sample rows change, so returning demo visitors get them (live mode keeps hydrated rows). */
const SEED_VERSION = 'v0.3.0'
const SEED_KEY = 'db:seed'

function seed(): State {
  const s: State = {}
  for (const [key, entry] of Object.entries(REGISTRY)) s[key] = entry.rows.map((r) => ({ ...r }))
  return s
}

function load(): State {
  const stale = !liveMode && persist.get<string>(SEED_KEY, '') !== SEED_VERSION
  const saved = stale ? null : persist.get<State | null>(DB_KEY, null)
  const base = seed()
  persist.set(SEED_KEY, SEED_VERSION)
  if (!saved) return base
  // Keep saved rows, but add entities introduced after the save.
  for (const key of Object.keys(base)) if (!Array.isArray(saved[key])) saved[key] = base[key]
  return saved
}

let state: State = load()
const listeners = new Set<() => void>()

/**
 * Re-read saved data after a platform injects an asynchronous storage backend (mobile: AsyncStorage is loaded
 * into memory first, then this runs). Web injects localStorage before this module loads and never needs it.
 */
export function reloadFromStorage(): void {
  state = load()
  count += 1
  for (const l of listeners) l()
}

let holding = false
/** Several saves that belong together: all of them are kept, or none when one is refused. */
export function inOneStep<T extends { ok: boolean }>(work: () => T): T {
  if (holding) return work()
  const before = state
  let result: T
  holding = true
  try {
    result = work()
  } catch (e) {
    state = before
    throw e
  } finally {
    holding = false
  }
  const after = state
  state = before
  count += 1
  if (result.ok && after !== before) commit(after)
  else if (!result.ok) {
    // A refused step is undone, but what was stopped stays in the staff log.
    const old = new Set((before.auditLog ?? []).map((r) => r.id))
    const stopped = (after.auditLog ?? []).filter((r) => r.result === 'BLOCKED' && !old.has(r.id))
    if (stopped.length) commit({ ...before, auditLog: [...stopped, ...(before.auditLog ?? [])] })
  }
  return result
}

function commit(next: State) {
  const prev = state
  state = next
  count += 1
  if (holding) return
  persist.set(DB_KEY, state)
  mirrorCommit(prev, next)
  for (const l of listeners) l()
}

/** Goes up with every change, so a screen can follow the whole store. */
let count = 0
export const version = (): number => count

export function subscribe(l: () => void): () => void {
  listeners.add(l)
  return () => listeners.delete(l)
}

let seq = 0
function newId(prefix: string) {
  seq += 1
  return `${prefix}-${nowMs().toString(36)}${seq.toString(36)}`
}

function audit(actor: Actor, action: string, targetType: string, targetId: string, result: 'ALLOWED' | 'BLOCKED', detail = '', fromState = '', toState = '') {
  const entry: EntityRecord = {
    id: newId('aud'),
    actorRole: actor.role,
    actorLabel: actor.label,
    actorId: actor.id ?? '',
    action,
    targetType,
    targetId,
    fromState,
    toState,
    result,
    detail,
    createdAt: nowIso(),
  }
  return entry
}

function withAudit(next: State, entry: EntityRecord): State {
  return { ...next, auditLog: [entry, ...(next.auditLog ?? [])] }
}

/** The entity's own rules (data/<entity>.ts), then those of its meta that need the clock or compare two fields. */
export function applySaveRules(key: string, record: EntityRecord): { record: EntityRecord; errors: string[] } {
  const own = runRules(record, rulesOf(key), { now: nowIso() })
  const dated = runSaveRules({ ...record, ...own.patch } as EntityRecord, metaOf(key).rules)
  return { record: dated.record, errors: [...Object.values(own.errors), ...dated.errors] }
}

function validate(key: string, record: EntityRecord): { record: EntityRecord; fieldErrors: Record<string, string>; errors: string[] } {
  const meta = metaOf(key)
  const ruled = applySaveRules(key, record)
  const fieldErrors = validateRecord(ruled.record, meta.spec)
  return { record: ruled.record, fieldErrors, errors: ruled.errors }
}

const CONFLICT_MESSAGE = 'This record belongs to your own customer account. Another employee must handle it — the attempt was recorded.'

/** PD-011: is this staff member's linked customer account the owner of the record? */
function ownsRecord(actor: Actor, record: EntityRecord): boolean {
  if (!actor.id?.startsWith('emp-')) return false
  const linked = String((state.employee ?? []).find((e) => e.id === actor.id)?.linkedAccountId ?? '')
  if (!linked) return false
  const direct = ['buyerId', 'ownerUserId', 'complainantAccountId', 'submittedByUserId', 'accountId'].some((f) => record[f] === linked)
  const viaSeller = record.sellerId ? (state.seller ?? []).some((x) => x.id === record.sellerId && x.accountId === linked) : false
  const viaBroker = record.brokerId ? (state.broker ?? []).some((x) => x.id === record.brokerId && x.accountId === linked) : false
  return direct || viaSeller || viaBroker
}

/** Values of an effect, with any `snapshot` filled from the other records as they are now. */
function effectValues(e: Effect, src: EntityRecord, at: State): Record<string, unknown> {
  const out = resolveValues(e.values, src)
  for (const [k, v] of Object.entries(e.values)) {
    if (!('snapshot' in v)) continue
    const parts = v.own.map((f) => `${f}: ${String(src[f] ?? '')}`)
    for (const s of v.snapshot) for (const r of relatedRows({ foreignKey: s.foreignKey }, src, at[s.entity] ?? [])) parts.push(`${s.entity} ${r.id} ${s.fields.map((f) => `${f}=${String(r[f] ?? '')}`).join(' ')}`)
    out[k] = parts.join('; ')
  }
  return out
}

/** Tickets count up, whoever opens them. */
function numbered(key: string, at: State): Record<string, unknown> {
  if (key !== 'complaint') return {}
  const last = Math.max(0, ...(at.complaint ?? []).map((c) => Number(/^C-(\d+)$/.exec(String(c.ticketNo))?.[1] ?? 0)))
  return { ticketNo: `C-${String(last + 1).padStart(6, '0')}` }
}

/** Applies a transition's declared effects (create / update other records) inside the same commit. */
function applyEffects(start: State, effects: readonly Effect[] | undefined, source: EntityRecord, actor: Actor): State {
  let next = start
  const src: EntityRecord = { ...source, _actorRole: actor.role, _actorLabel: actor.label, _actorId: actor.id ?? '' }
  for (const e of effects ?? []) {
    if (!allHold(e.when, src)) continue
    if (e.ifRelated && !relatedRows(e.ifRelated, src, next[e.ifRelated.entity] ?? []).some((r) => r.id !== src.id)) continue
    const values = effectValues(e, src, next)
    if (e.kind === 'create') {
      const meta = metaOf(e.entity)
      const sources = e.forEach
        ? relatedRows(e.forEach, src, next[e.forEach.entity] ?? []).map((r) => ({ ...src, ...Object.fromEntries(Object.entries(r).map(([k, v]) => [`rel_${k}`, v])) }))
        : [src]
      for (const s of sources) {
        const rec: EntityRecord = { createdAt: nowIso(), ...numbered(e.entity, next), ...(e.forEach ? resolveValues(e.values, s) : values), id: newId(meta.idPrefix) }
        const ruled = applySaveRules(e.entity, rec).record
        if (e.saveAs) src[e.saveAs] = ruled.id
        made.push({ key: e.entity, id: ruled.id })
        next = withAudit({ ...next, [e.entity]: [ruled, ...(next[e.entity] ?? [])] }, audit(actor, `${e.entity}.create`, e.entity, ruled.id, 'ALLOWED', 'effect'))
      }
    } else {
      const via = e.through
      const from = via ? { ...src, _through: (next[via.entity] ?? []).find((r) => r.id === src[via.localKey])?.[via.field] } : src
      const targets = new Set(relatedRows({ foreignKey: e.foreignKey ?? 'id', localKey: via ? '_through' : e.localKey, match: e.match, where: e.where }, from, next[e.entity] ?? []).map((r) => r.id))
      if (!targets.size) continue
      next = { ...next, [e.entity]: (next[e.entity] ?? []).map((r) => (targets.has(r.id) ? { ...r, ...values, ...Object.fromEntries(Object.entries(e.copy ?? {}).map(([to, from]) => [to, r[from]])) } : r)) }
      for (const tid of targets) next = withAudit(next, audit(actor, `${e.entity}.update`, e.entity, String(tid), 'ALLOWED', 'effect'))
    }
  }
  return next
}

/** Writes that were refused since the last look. A function that says “done” although one of its writes was refused has a mistake. */
const refused: string[] = []
const made: { key: string; id: string }[] = []
const refuse = (key: string, v: { fieldErrors: Record<string, string>; errors: readonly string[] }) => { refused.push(`${key}: ${[...Object.entries(v.fieldErrors).map(([k, m]) => `${k} ${m}`), ...v.errors].join('; ')}`) }
/** Runs a step and tells the developers (and the tests) when it succeeded with a write lost on the way. */
export function nothingLost<T extends { ok: boolean }>(name: string, run: () => T): T {
  refused.length = 0
  made.length = 0
  const r = run()
  const lost = refused.splice(0)
  // What a step made by itself may be completed by the function that took the step, so it is looked at when all is done.
  for (const x of made.splice(0)) {
    const row = db.get(x.key as EntityKey, x.id)
    const v = row && validate(x.key, row)
    if (v && (Object.keys(v.fieldErrors).length || v.errors.length)) { refuse(x.key, v); lost.push(...refused.splice(0)) }
  }
  if (r.ok && lost.length) console.error(name, 'not saved:', lost.join(' | '))
  return r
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
    // When and by whom is known here, so no form and no function has to pass it.
    const known: Record<string, unknown> = { createdAt: nowIso(), updatedAt: nowIso(), createdBy: actor.id ?? '' }
    const stamp = Object.fromEntries(Object.entries(known).filter(([k]) => k in meta.spec && !data[k]))
    const draft: EntityRecord = { ...data, ...(data.ticketNo ? {} : numbered(key, state)), ...stamp, id: newId(meta.idPrefix) }
    const v = validate(key, draft)
    if (Object.keys(v.fieldErrors).length || v.errors.length) { refuse(key, v); return { ok: false, fieldErrors: v.fieldErrors, errors: v.errors } }
    const record: EntityRecord = { createdAt: nowIso(), ...v.record }
    commit(withAudit({ ...state, [key]: [record, ...(state[key] ?? [])] }, audit(actor, `${key}.create`, key, record.id, 'ALLOWED')))
    return { ok: true, record }
  },

  update(key: EntityKey, id: string, patch: Record<string, unknown>, actor: Actor): WriteResult {
    const current = db.get(key, id)
    if (!current) return { ok: false, fieldErrors: {}, errors: ['Record not found'] }
    const meta = metaOf(key)
    const roe = meta.reviewOnEdit
    const changed = roe ? roe.fields.some((f) => f in patch && JSON.stringify(patch[f]) !== JSON.stringify(current[f])) : false
    if (roe && meta.statusField && changed && roe.from.includes(String(current[meta.statusField]))) patch = { ...patch, [meta.statusField]: roe.to }
    const v = validate(key, { ...current, ...patch, ...('updatedAt' in meta.spec ? { updatedAt: nowIso() } : {}), id })
    if (Object.keys(v.fieldErrors).length || v.errors.length) { refuse(key, v); return { ok: false, fieldErrors: v.fieldErrors, errors: v.errors } }
    commit(withAudit({ ...state, [key]: state[key].map((r) => (r.id === id ? v.record : r)) }, audit(actor, `${key}.update`, key, id, 'ALLOWED', Object.keys(patch).join(', '))))
    return { ok: true, record: v.record }
  },

  /** Somebody tried to open or do something that is not for them: only the staff log keeps it. */
  blocked(action: string, type: string, id: string, why: string, actor: Actor): void {
    commit(withAudit(state, audit(actor, action, type, id, 'BLOCKED', why)))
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
    if (ownsRecord(actor, current)) {
      commit(withAudit(state, audit(actor, `${key}.${action}`, key, id, 'BLOCKED', 'Staff cannot act on their own records', from)))
      return { ok: false, fieldErrors: {}, errors: [CONFLICT_MESSAGE] }
    }
    // `_actor*` keys let guards and set-rules see who is acting (e.g. appeal reviewer ≠ decider); they are never stored.
    const before = Object.fromEntries(Object.entries(current).map(([k, x]) => [`_before_${k}`, x]))
    const extra = { ...before, ...Object.fromEntries(Object.entries(inputs).filter(([k]) => k.startsWith('_'))), _actorId: actor.id ?? '', _actorRole: actor.role, _actorLabel: actor.label, _language: getLanguage() }
    const moved = applyTransition(current, t, meta.statusField, { ...inputs, ...extra })
    if (moved.errors.length) return { ok: false, fieldErrors: {}, errors: moved.errors }
    const clean = Object.fromEntries(Object.entries(moved.record).filter(([k]) => !k.startsWith('_'))) as EntityRecord
    const v = validate(key, 'updatedAt' in meta.spec ? { ...clean, updatedAt: nowIso() } : clean)
    if (Object.keys(v.fieldErrors).length || v.errors.length) return { ok: false, fieldErrors: v.fieldErrors, errors: v.errors }
    const relatedErrors = checkRelated(t.related, { ...v.record, ...extra }, (e) => state[e] ?? [])
    if (relatedErrors.length) return { ok: false, fieldErrors: {}, errors: relatedErrors }
    const to = String(v.record[meta.statusField] ?? '')
    let next: State = { ...state, [key]: state[key].map((r) => (r.id === id ? v.record : r)) }
    next = applyEffects(next, t.effects, { ...v.record, ...extra } as EntityRecord, actor)
    commit(withAudit(next, audit(actor, `${key}.${action}`, key, id, 'ALLOWED', t.prdRef, from, to)))
    return { ok: true, record: v.record }
  },

  /** Analytics event (PRD tracking requirements). Not audited — telemetry, not a business action. */
  track(type: string, data: Record<string, unknown> = {}, role = 'GUEST'): void {
    const ev: EntityRecord = { id: newId('evt'), type, role, entityId: String(data.entityId ?? ''), meta: JSON.stringify(data), createdAt: nowIso() }
    commit({ ...state, analyticsEvent: [ev, ...(state.analyticsEvent ?? [])].slice(0, 500) })
  },

  /** Notify a person (by account) or a team (by role). */
  notify(n: { recipientAccountId?: string; recipientRole?: string; recipientBrokerId?: string; recipientSellerId?: string; title: string; body: string; link?: string }): void {
    const rec: EntityRecord = { id: newId('ntf'), recipientAccountId: n.recipientAccountId ?? '', recipientRole: n.recipientRole ?? '', recipientBrokerId: n.recipientBrokerId ?? '', recipientSellerId: n.recipientSellerId ?? '', title: n.title, body: n.body, link: n.link ?? '', read: false, createdAt: nowIso() }
    commit({ ...state, notification: [rec, ...(state.notification ?? [])] })
  },


  reset(): void {
    restartDemoClock()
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

/**
 * Loads a screen's data through the API seam (lib/api.ts) so loading states and the global
 * TopProgress bar behave as they will with the real backend. Returns false until the first load
 * resolves; screens show an in-place skeleton meanwhile.
 */
export function useLoaded(...keys: EntityKey[]): boolean {
  const [ready, setReady] = useState(false)
  const sig = keys.join(',')
  useEffect(() => {
    let alive = true
    setReady(false)
    void request(() => sig.split(',').map((k) => (state[k as EntityKey] ?? []).length)).then(() => {
      if (alive) setReady(true)
    })
    return () => {
      alive = false
    }
  }, [sig])
  return ready
}
