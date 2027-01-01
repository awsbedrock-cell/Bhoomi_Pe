/**
 * lib/rules.ts — declarative business-rules interpreter.
 *
 * Entities declare their rules as DATA (data/<entity>.ts → `meta.transitions` and
 * `meta.rules`). This file only interprets that data — it never holds domain logic.
 *   guard   → a condition set that must hold before a save or a transition
 *   set     → an auto-derivation applied on save or on a transition
 *   compute → a derived, read-only display value
 * New domain rule = new data entry on the entity, never an ad-hoc check in a component.
 */

import { evalCondition, type Condition as CanonicalCondition } from './validation'
import { nowMs } from './clock'
import { date } from './format'

export type Op =
  | 'eq' | 'neq' | 'in' | 'notIn'
  | 'truthy' | 'falsy'
  | 'gt' | 'gte' | 'lt' | 'lte'
  | 'minLength' | 'maxLength'
  | 'future' | 'past'
  | 'neqField' | 'gteField' | 'lteField'
  | 'anyOf'
  | 'includes' | 'excludes'
  | 'olderThanDays'
  /** Empty, or a date within the last N days. */
  | 'notOlderThanDays'
  /** Text that holds none of the words in `value`. */
  | 'withoutWords'

export interface Condition {
  field: string
  op: Op
  value?: unknown
  /** Second field for *Field operators, or a list of fields for anyOf (at least one truthy). */
  other?: string | readonly string[]
  message?: string
}

export type ValueExpr =
  | { literal: unknown }
  | { field: string }
  | { now: true }
  | { increment: string }
  | { template: string }
  | { format: 'inr' | 'number' | 'date' | 'datetime' | 'percent' | 'last4'; field: string; suffixField?: string }
  | { daysFromNow: number }
  /** A date field plus a number of days (e.g. retention from a report date). Empty if the field is empty. */
  | { daysAfter: string; days: number }
  /** What the related records said at this moment, kept as text (filled in by the store, which knows the other records). */
  | { snapshot: readonly { entity: string; foreignKey: string; fields: readonly string[] }[]; own: readonly string[] }

/**
 * A guard that looks at OTHER records: rows of `entity` whose `foreignKey` relates to this record's
 * `localKey` (default `id`). `match: 'contains'` = the foreign field is an array holding the local value;
 * `match: 'in'` = the local field is an array holding the foreign value. `where` filters those rows, then
 * `expect` says whether none / some / all of them may exist.
 */
export interface RelatedGuard {
  entity: string
  foreignKey: string
  localKey?: string
  match?: 'eq' | 'contains' | 'in'
  where?: readonly Condition[]
  /** Extra fields that must be equal on the record and the related row (e.g. same submitter). */
  sameAs?: readonly string[]
  /** Leave the record itself out (when the related entity is the same as the record's). */
  excludeSelf?: boolean
  /** Leave out the row whose id is in this field of the record. */
  excludeId?: string
  /** Leave out rows whose field holds the person who is acting (a second person must have written them). */
  notByActor?: string
  /** Ask this question only when these hold on the record. */
  when?: readonly Condition[]
  expect: 'none' | 'some' | 'all'
  message: string
}

/** A write to another record made in the same step as a transition (an event the PRD describes). */
export interface Effect {
  kind: 'create' | 'update'
  entity: string
  /** create: the new record's values; update: the fields to set. Resolved against the moved record. */
  values: Readonly<Record<string, ValueExpr>>
  /** update only: which rows — same matching as RelatedGuard. */
  foreignKey?: string
  localKey?: string
  match?: 'eq' | 'contains' | 'in'
  where?: readonly Condition[]
  /** Only run the effect when these hold on the moved record. */
  when?: readonly Condition[]
  /** create only: the new record's id, as a name the next effects can read (starts with `_`, never stored). */
  saveAs?: string
  /** update only: the rows belong to another record this one points at (e.g. an issue → its visit → the visit's listing). */
  through?: { entity: string; localKey: string; field: string }
  /** update only: target field ← another field of the same target row (e.g. remember or restore its status). */
  copy?: Readonly<Record<string, string>>
  /** Only run when related rows exist (same matching as RelatedGuard; the record itself never counts). */
  ifRelated?: { entity: string; foreignKey: string; localKey?: string; match?: 'eq' | 'contains' | 'in'; where?: readonly Condition[] }
  /** create only: one new record per related row; its fields are available as `rel_<field>`. */
  forEach?: { entity: string; foreignKey: string; localKey?: string; match?: 'eq' | 'contains' | 'in'; where?: readonly Condition[] }
}

/** An answer a step needs that is not a field of the record: it starts with `_` and is only passed on. */
export interface Ask {
  key: string
  label: string
  input: 'text' | 'textarea' | 'date' | 'datetime' | 'select' | 'choice' | 'checkbox'
  options?: readonly string[]
  optional?: boolean
  /** A named list of view/form.ts (e.g. `@templates`) instead of fixed options. */
  from?: string
}

export interface Transition {
  action: string
  label: string
  from: readonly string[] | '*'
  /** Target state, or `{ field }` to restore a stored previous state. */
  to: string | { field: string }
  actors: readonly string[]
  guards?: readonly Condition[]
  /** Fields the actor must fill in (validated by the entity spec + guards) before the move. */
  inputs?: readonly string[]
  ask?: readonly Ask[]
  /** Offer the step only while these hold (e.g. closing a critical ticket is another step than closing a normal one). */
  show?: readonly Condition[]
  set?: Readonly<Record<string, ValueExpr>>
  tone?: 'primary' | 'danger' | 'neutral'
  related?: readonly RelatedGuard[]
  effects?: readonly Effect[]
  prdRef: string
}

export interface GuardRule {
  kind: 'guard'
  id: string
  when?: readonly Condition[]
  require: readonly Condition[]
  message: string
  prdRef: string
}

export interface SetRule {
  kind: 'set'
  id: string
  when: readonly Condition[]
  set: Readonly<Record<string, ValueExpr>>
  prdRef: string
}

export interface ComputeRule {
  kind: 'compute'
  id: string
  field: string
  label: string
  cases: readonly { when: readonly Condition[]; value: ValueExpr }[]
  otherwise: ValueExpr
  prdRef: string
}

export type EntityRule = GuardRule | SetRule | ComputeRule

type Rec = Record<string, unknown>

const isEmpty = (v: unknown) => v == null || v === '' || (Array.isArray(v) && v.length === 0)
const num = (v: unknown) => (typeof v === 'number' ? v : Number(v))
const time = (v: unknown) => (v ? Date.parse(String(v)) : Number.NaN)

/**
 * Every condition is evaluated by the canonical engine (lib/validation.ts → evalCondition).
 * Operators the canonical engine does not have (field-to-field, dates, lengths, array contains) are
 * rewritten here into canonical conditions over a derived view of the record: `<field>__len`
 * (trimmed length), `<field>__ms` (epoch ms), `<field>__has` (array membership), and literals taken
 * from the record or the clock at evaluation time. No condition is ever eval'd.
 */
export function toCanonical(c: Condition, r: Rec, now: number = nowMs()): { cond: CanonicalCondition; view: Rec } {
  const v = r[c.field]
  const view: Rec = { ...r }
  const f = c.field
  const other = typeof c.other === 'string' ? c.other : ''
  const emptyOr = (cond: CanonicalCondition): CanonicalCondition => ({ any: [{ field: f, op: 'empty' }, cond] })
  switch (c.op) {
    case 'eq': case 'neq': case 'in': case 'gt': case 'gte': case 'lt': case 'lte':
      return { cond: { field: f, op: c.op, value: c.value }, view }
    case 'notIn': return { cond: { field: f, op: 'nin', value: c.value }, view }
    case 'truthy':
      return { cond: { all: [{ field: f, op: 'notEmpty' }, { field: f, op: 'truthy' }] }, view }
    case 'falsy':
      return { cond: { any: [{ field: f, op: 'empty' }, { field: f, op: 'falsy' }] }, view }
    case 'minLength': case 'maxLength':
      view[`${f}__len`] = String(v ?? '').trim().length
      return { cond: { field: `${f}__len`, op: c.op === 'minLength' ? 'gte' : 'lte', value: num(c.value) }, view }
    case 'future': case 'past':
      view[`${f}__ms`] = time(v)
      return { cond: { field: `${f}__ms`, op: c.op === 'future' ? 'gt' : 'lte', value: now }, view }
    case 'olderThanDays':
      view[`${f}__ms`] = time(v)
      return { cond: { all: [{ field: f, op: 'notEmpty' }, { field: `${f}__ms`, op: 'lt', value: now - num(c.value) * 86_400_000 }] }, view }
    case 'notOlderThanDays':
      view[`${f}__ms`] = time(v)
      return { cond: emptyOr({ field: `${f}__ms`, op: 'gte', value: now - num(c.value) * 86_400_000 }), view }
    case 'withoutWords': {
      const words = Array.isArray(c.value) ? c.value.map((w) => String(w).toLowerCase()) : []
      const text = ` ${String(v ?? '').toLowerCase().replace(/[^\p{L}\p{N}%]+/gu, ' ')} `
      view[`${f}__bad`] = words.some((w) => text.includes(` ${w} `))
      return { cond: { field: `${f}__bad`, op: 'eq', value: false }, view }
    }
    case 'neqField':
      return { cond: emptyOr({ field: f, op: 'neq', value: r[other] }), view }
    case 'gteField': case 'lteField':
      return {
        cond: isEmpty(r[other]) ? { field: f, op: 'exists' } : emptyOr({ field: f, op: c.op === 'gteField' ? 'gte' : 'lte', value: num(r[other]) }),
        view: isEmpty(r[other]) ? { ...view, [f]: v ?? '' } : view,
      }
    case 'includes': case 'excludes':
      view[`${f}__has`] = Array.isArray(v) ? v : []
      return { cond: { field: 'ctx.needle', op: c.op === 'includes' ? 'in' : 'nin', value: view[`${f}__has`] }, view: { ...view, __needle: c.value } }
    case 'anyOf':
      return { cond: { any: (Array.isArray(c.other) ? c.other : [f]).map((k) => ({ field: String(k), op: 'notEmpty' as const })) }, view }
    default:
      return { cond: { not: {} }, view }
  }
}

export function evaluate(c: Condition, r: Rec, now: number = nowMs()): boolean {
  const { cond, view } = toCanonical(c, r, now)
  return evalCondition(cond, view, { needle: view.__needle })
}

export const allHold = (conds: readonly Condition[] | undefined, r: Rec, now?: number) =>
  (conds ?? []).every((c) => evaluate(c, r, now))

/** Returns the messages of every failing condition. */
export function failing(conds: readonly Condition[] | undefined, r: Rec, now?: number): string[] {
  return (conds ?? []).filter((c) => !evaluate(c, r, now)).map((c) => c.message ?? `${c.field} ${c.op}`)
}

const INR = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const NUM = new Intl.NumberFormat('en-IN')

export function resolve(expr: ValueExpr, r: Rec, now: number = nowMs()): unknown {
  if ('literal' in expr) return expr.literal
  if ('now' in expr) return new Date(now).toISOString()
  if ('daysFromNow' in expr) return new Date(now + expr.daysFromNow * 86_400_000).toISOString()
  if ('daysAfter' in expr) {
    const base = Date.parse(String(r[expr.daysAfter] ?? ''))
    return Number.isNaN(base) ? '' : new Date(base + expr.days * 86_400_000).toISOString()
  }
  if ('increment' in expr) return num(r[expr.increment] ?? 0) + 1
  if ('template' in expr) return expr.template.replace(/\{(\w+)\}/g, (_, k: string) => (/^\d{4}-\d\d-\d\d$/.test(String(r[k])) ? date(r[k]) : String(r[k] ?? '')))
  if ('format' in expr) {
    const v = r[expr.field]
    if (isEmpty(v)) return ''
    const suffix = expr.suffixField ? ` ${String(r[expr.suffixField] ?? '').toLowerCase().replace(/_/g, ' ')}` : ''
    switch (expr.format) {
      case 'inr': return INR.format(num(v)) + suffix
      case 'number': return NUM.format(num(v)) + suffix
      case 'percent': return `${NUM.format(num(v))}%`
      case 'last4': return `•••••• ${String(v).slice(-4)}`
      case 'date': return new Date(String(v)).toLocaleDateString('en-IN', { dateStyle: 'medium' })
      case 'datetime': return new Date(String(v)).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
    }
  }
  if ('field' in expr) return r[expr.field]
  return undefined
}

export function compute(rule: ComputeRule, r: Rec, now?: number): unknown {
  const hit = rule.cases.find((c) => allHold(c.when, r, now))
  return resolve(hit ? hit.value : rule.otherwise, r, now)
}

export function computeAll(rules: readonly EntityRule[], r: Rec, now?: number): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const rule of rules) if (rule.kind === 'compute') out[rule.field] = compute(rule, r, now)
  return out
}

/** Applies `set` rules then checks `guard` rules. Used on every create/update. */
export function runSaveRules<T extends Rec>(record: T, rules: readonly EntityRule[], now?: number): { record: T; errors: string[] } {
  let next: Rec = { ...record }
  for (const rule of rules) {
    if (rule.kind === 'set' && allHold(rule.when, next, now)) {
      const patch: Rec = {}
      for (const [k, e] of Object.entries(rule.set)) patch[k] = resolve(e, next, now)
      next = { ...next, ...patch }
    }
  }
  const errors: string[] = []
  for (const rule of rules) {
    if (rule.kind === 'guard' && allHold(rule.when, next, now) && !allHold(rule.require, next, now)) errors.push(rule.message)
  }
  return { record: next as T, errors }
}

export function availableTransitions(transitions: readonly Transition[], state: unknown, actor: string): Transition[] {
  return transitions.filter(
    (t) => (t.from === '*' || t.from.includes(String(state))) && (t.actors.includes(actor) || t.actors.includes('ANY')),
  )
}

/** Performs a transition: merges inputs, checks guards, applies `set`, moves the status field. */
export function applyTransition<T extends Rec>(
  record: T,
  t: Transition,
  statusField: string,
  inputs: Rec = {},
  now: number = nowMs(),
): { record: T; errors: string[] } {
  const draft: Rec = { ...record, ...inputs }
  const errors = failing(t.guards, draft, now)
  if (errors.length) return { record, errors }
  const patch: Rec = {}
  for (const [k, e] of Object.entries(t.set ?? {})) patch[k] = resolve(e, draft, now)
  const to = typeof t.to === 'string' ? t.to : draft[t.to.field]
  return { record: { ...draft, ...patch, [statusField]: to } as T, errors: [] }
}

/** Rows of another entity related to `record` by a guard/effect link. */
export function relatedRows(link: { foreignKey: string; localKey?: string; match?: 'eq' | 'contains' | 'in'; where?: readonly Condition[] }, record: Rec, rows: readonly Rec[], now?: number): Rec[] {
  const local = record[link.localKey ?? 'id']
  return rows.filter((r) => {
    const foreign = r[link.foreignKey]
    const linked =
      link.match === 'contains' ? Array.isArray(foreign) && foreign.includes(local) : link.match === 'in' ? Array.isArray(local) && local.includes(foreign) : foreign === local
    return linked && allHold(link.where, r, now)
  })
}

export function checkRelated(guards: readonly RelatedGuard[] | undefined, record: Rec, rowsOf: (entity: string) => readonly Rec[], now?: number): string[] {
  const errors: string[] = []
  for (const g of guards ?? []) {
    if (!allHold(g.when, record, now)) continue
    const linked = relatedRows({ ...g, where: undefined }, record, rowsOf(g.entity), now).filter((r) => (!g.excludeSelf || r.id !== record.id) && (!g.excludeId || r.id !== record[g.excludeId]) && (!g.notByActor || r[g.notByActor] !== record._actorId) && (g.sameAs ?? []).every((f) => r[f] === record[f]))
    const hits = linked.filter((r) => allHold(g.where, r, now))
    const ok = g.expect === 'none' ? hits.length === 0 : g.expect === 'some' ? hits.length > 0 : linked.length > 0 && hits.length === linked.length
    if (!ok) errors.push(g.message)
  }
  return errors
}

export function resolveValues(values: Readonly<Record<string, ValueExpr>>, source: Rec, now?: number): Rec {
  const out: Rec = {}
  for (const [k, e] of Object.entries(values)) out[k] = resolve(e, source, now)
  return out
}
