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

export type Op =
  | 'eq' | 'neq' | 'in' | 'notIn'
  | 'truthy' | 'falsy'
  | 'gt' | 'gte' | 'lt' | 'lte'
  | 'minLength' | 'maxLength'
  | 'future' | 'past'
  | 'neqField' | 'gteField' | 'lteField'
  | 'anyOf'
  | 'includes' | 'excludes'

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
  set?: Readonly<Record<string, ValueExpr>>
  tone?: 'primary' | 'danger' | 'neutral'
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

export function evaluate(c: Condition, r: Rec, now: number = Date.now()): boolean {
  const v = r[c.field]
  switch (c.op) {
    case 'eq': return v === c.value
    case 'neq': return v !== c.value
    case 'in': return Array.isArray(c.value) && c.value.includes(v)
    case 'notIn': return Array.isArray(c.value) && !c.value.includes(v)
    case 'truthy': return !isEmpty(v) && v !== false && v !== 0
    case 'falsy': return isEmpty(v) || v === false || v === 0
    case 'gt': return num(v) > num(c.value)
    case 'gte': return num(v) >= num(c.value)
    case 'lt': return num(v) < num(c.value)
    case 'lte': return num(v) <= num(c.value)
    case 'minLength': return String(v ?? '').trim().length >= num(c.value)
    case 'maxLength': return String(v ?? '').trim().length <= num(c.value)
    case 'future': return time(v) > now
    case 'past': return time(v) <= now
    case 'neqField': return isEmpty(v) || v !== r[String(c.other)]
    case 'gteField': return isEmpty(v) || isEmpty(r[String(c.other)]) || num(v) >= num(r[String(c.other)])
    case 'lteField': return isEmpty(v) || isEmpty(r[String(c.other)]) || num(v) <= num(r[String(c.other)])
    case 'includes': return Array.isArray(v) && v.includes(c.value)
    case 'excludes': return !Array.isArray(v) || !v.includes(c.value)
    case 'anyOf': return (Array.isArray(c.other) ? c.other : [c.field]).some((f) => !isEmpty(r[f]))
    default: return false
  }
}

export const allHold = (conds: readonly Condition[] | undefined, r: Rec, now?: number) =>
  (conds ?? []).every((c) => evaluate(c, r, now))

/** Returns the messages of every failing condition. */
export function failing(conds: readonly Condition[] | undefined, r: Rec, now?: number): string[] {
  return (conds ?? []).filter((c) => !evaluate(c, r, now)).map((c) => c.message ?? `${c.field} ${c.op}`)
}

const INR = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const NUM = new Intl.NumberFormat('en-IN')

export function resolve(expr: ValueExpr, r: Rec, now: number = Date.now()): unknown {
  if ('literal' in expr) return expr.literal
  if ('now' in expr) return new Date(now).toISOString()
  if ('daysFromNow' in expr) return new Date(now + expr.daysFromNow * 86_400_000).toISOString()
  if ('increment' in expr) return num(r[expr.increment] ?? 0) + 1
  if ('template' in expr) return expr.template.replace(/\{(\w+)\}/g, (_, k: string) => String(r[k] ?? ''))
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
  now: number = Date.now(),
): { record: T; errors: string[] } {
  const draft: Rec = { ...record, ...inputs }
  const errors = failing(t.guards, draft, now)
  if (errors.length) return { record, errors }
  const patch: Rec = {}
  for (const [k, e] of Object.entries(t.set ?? {})) patch[k] = resolve(e, draft, now)
  const to = typeof t.to === 'string' ? t.to : draft[t.to.field]
  return { record: { ...draft, ...patch, [statusField]: to } as T, errors: [] }
}
