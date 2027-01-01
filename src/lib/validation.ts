/**
 * lib/validation.ts — canonical validation library (static-site-creation).
 *
 * Copy verbatim into the site's `src/lib/validation.ts`. NEVER fork the
 * logic — domain specifics live ONLY in the SPEC data at the bottom and
 * in entity mockups (`data/<entity>.ts` → `spec`). New domain rule =
 * new SPEC entry or a named validator added HERE (one place), not ad-hoc
 * checks scattered in components.
 *
 * Usage:
 *   validateField('phone', '9810012345', ENTITY_SPEC.customer.phone)  // -> string | null
 *   validateRecord(form, ENTITY_SPEC.customer)                        // -> Record<string,string>
 */

export type FieldSpec = {
  label?: string
  required?: boolean
  type?: 'string' | 'number' | 'email' | 'phone' | 'pincode' | 'gstin' | 'pan' | 'url' | 'imei' | 'money' | 'date'
  min?: number            // min length (string) or min value (number)
  max?: number            // max length (string) or max value (number)
  pattern?: RegExp | string
  patternName?: string    // human label for pattern error
  enum?: readonly string[]
  custom?: (value: unknown, record?: Record<string, unknown>) => string | null
}

export type EntitySpec = Record<string, FieldSpec>

const s = (v: unknown) => (v == null ? '' : String(v).trim())

export const VALIDATORS = {
  email:   (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'invalid email',
  phone:   (v: string) => /^[6-9]\d{9}$/.test(v.replace(/[\s+-]/g, '').replace(/^91/, '')) || 'must be 10-digit mobile',
  pincode: (v: string) => /^\d{6}$/.test(v) || 'must be 6 digits',
  gstin:   (v: string) => /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(v) || 'invalid GSTIN',
  pan:     (v: string) => /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(v) || 'invalid PAN',
  url:     (v: string) => /^https?:\/\/[^\s]+$/.test(v) || 'invalid URL',
  imei:    (v: string) => /^\d{15}$/.test(v) || 'must be 15 digits',
  money:   (v: string) => /^\d+(\.\d{1,2})?$/.test(v) || 'invalid amount',
  date:    (v: string) => !Number.isNaN(Date.parse(v)) || 'invalid date',
} as const

/** Returns an error message, or null when the value passes. */
export function validateField(name: string, value: unknown, spec: FieldSpec = {}, record?: Record<string, unknown>): string | null {
  const v = s(value)
  const label = spec.label ?? name
  if (!v) return spec.required ? `${label} is required` : null

  if (spec.enum && !spec.enum.includes(v)) return `${label} must be one of: ${spec.enum.join(', ')}`
  if (spec.type === 'number' || spec.type === 'money') {
    const n = spec.type === 'money' ? VALIDATORS.money(v) : null
    if (n !== true && n !== null) return `${label} ${n}`
    const num = Number(v)
    if (spec.type === 'number' && Number.isNaN(num)) return `${label} must be a number`
    if (spec.min != null && num < spec.min) return `${label} must be ≥ ${spec.min}`
    if (spec.max != null && num > spec.max) return `${label} must be ≤ ${spec.max}`
  } else {
    const t = spec.type && spec.type !== 'string' ? VALIDATORS[spec.type as keyof typeof VALIDATORS] : null
    if (t) { const r = t(v); if (r !== true) return `${label} ${r}` }
    if (spec.min != null && v.length < spec.min) return `${label} must be at least ${spec.min} characters`
    if (spec.max != null && v.length > spec.max) return `${label} must be at most ${spec.max} characters`
  }
  if (spec.pattern) {
    const re = typeof spec.pattern === 'string' ? new RegExp(spec.pattern) : spec.pattern
    if (!re.test(v)) return `${label} ${spec.patternName ?? 'format is invalid'}`
  }
  if (spec.custom) { const r = spec.custom(value, record); if (r) return `${label} ${r}` }
  return null
}

/** Validates a whole record against the entity spec. Returns {field: error} — empty = valid. */
export function validateRecord(record: Record<string, unknown>, spec: EntitySpec): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const [field, fs] of Object.entries(spec)) {
    const err = validateField(field, record[field], fs, record)
    if (err) errors[field] = err
  }
  return errors
}

/* ────────────────────────────────────────────────────────────────
 * Business Rule Engine — declarative guard/set/compute on entities.
 *
 * Rules live as DATA on the entity mockup (`data/<entity>.ts` →
 * `rules: BusinessRule[]`). Conditions and formulas are SAFE
 * declarative structures — field paths, operators, arithmetic.
 * NOTHING is eval'd: an untrusted spec can never execute code.
 * ──────────────────────────────────────────────────────────────── */

export type RuleOp =
  | 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte'
  | 'in' | 'nin' | 'matches' | 'truthy' | 'falsy'
  | 'empty' | 'notEmpty' | 'exists'

export type Condition = {
  field?: string          // dot path into the record; 'ctx.' prefix reads context
  op?: RuleOp             // default 'truthy'
  value?: unknown         // comparison target
  all?: Condition[]       // AND
  any?: Condition[]       // OR
  not?: Condition         // negation
}

export type RuleType = 'guard' | 'set' | 'compute'

export type RuleTestCase = {
  input: Record<string, unknown>
  ctx?: Record<string, unknown>
  expectErrors?: string[]            // field names expected to error
  expectPatch?: Record<string, unknown>
}

export type BusinessRule = {
  id: string                          // 'BOOKING-001' — stable, referenced by audits
  type: RuleType
  entity?: string
  description?: string
  when?: Condition                    // guard: MUST hold; set/compute: fire gate
  field?: string                      // set/compute target field, guard error field
  value?: unknown                     // set: literal value
  formula?: string                    // set/compute: arithmetic over fields ('price * qty - discount')
  message?: string                    // guard failure message
  priority?: number                   // lower runs first (default 100)
  active?: boolean                    // default true
  version?: string
  history?: { version: string; note: string; at?: string }[]
  tests?: RuleTestCase[]
}

export type RuleTrace = { id: string; fired: boolean; reason?: string }
export type RuleResult = {
  errors: Record<string, string>
  patch: Record<string, unknown>
  trace: RuleTrace[]
}

/** Resolve a dot path — 'ctx.' prefix reads the context object. */
function getPath(record: Record<string, unknown>, ctx: Record<string, unknown> | undefined, path: string): unknown {
  const src = path.startsWith('ctx.') ? ctx : record
  const p = path.startsWith('ctx.') ? path.slice(4) : path
  if (src != null && p in src) return (src as Record<string, unknown>)[p]
  return p.split('.').reduce<unknown>((o, k) => (o == null ? undefined : (o as Record<string, unknown>)[k]), src)
}

export function evalCondition(cond: Condition = {}, record: Record<string, unknown>, ctx?: Record<string, unknown>): boolean {
  if (cond.all) return cond.all.every(c => evalCondition(c, record, ctx))
  if (cond.any) return cond.any.some(c => evalCondition(c, record, ctx))
  if (cond.not) return !evalCondition(cond.not, record, ctx)
  const v = cond.field ? getPath(record, ctx, cond.field) : record
  const target = cond.value
  const num = (x: unknown) => (typeof x === 'number' ? x : Number(x))
  switch (cond.op ?? 'truthy') {
    case 'eq': return v === target
    case 'neq': return v !== target
    case 'gt': return num(v) > num(target)
    case 'gte': return num(v) >= num(target)
    case 'lt': return num(v) < num(target)
    case 'lte': return num(v) <= num(target)
    case 'in': return Array.isArray(target) && target.includes(v)
    case 'nin': return !(Array.isArray(target) && target.includes(v))
    case 'matches': return target != null && new RegExp(String(target)).test(String(v ?? ''))
    case 'truthy': return !!v
    case 'falsy': return !v
    case 'empty': return v == null || v === '' || (Array.isArray(v) && v.length === 0)
    case 'notEmpty': return !(v == null || v === '' || (Array.isArray(v) && v.length === 0))
    case 'exists': return v !== undefined && v !== null
  }
}

/** Safe arithmetic evaluator — numbers, field paths, (), + - * / %. No eval. */
export function evalFormula(formula: string, record: Record<string, unknown>, ctx?: Record<string, unknown>): unknown {
  const toks = formula.match(/[a-zA-Z_][\w.]*|\d+(?:\.\d+)?|'[^']*'|"[^"]*"|[()+\-*/%]/g) ?? []
  let i = 0
  const peek = () => toks[i]
  const num = (x: unknown) => { const n = Number(x); if (Number.isNaN(n)) throw new Error(`not a number: ${String(x)}`); return n }
  function expr(): unknown {
    let v = term()
    while (peek() === '+' || peek() === '-') { const op = toks[i++]; const r = term(); v = op === '+' ? num(v) + num(r) : num(v) - num(r) }
    return v
  }
  function term(): unknown {
    let v = factor()
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = toks[i++]; const r = num(factor())
      v = op === '*' ? num(v) * r : op === '/' ? num(v) / r : num(v) % r
    }
    return v
  }
  function factor(): unknown {
    const t = toks[i++]
    if (t == null) throw new Error('unexpected end of formula')
    if (t === '(') { const v = expr(); if (toks[i++] !== ')') throw new Error('missing )'); return v }
    if (t === '-') return -num(factor())
    if (/^\d/.test(t)) return num(t)
    if (t.startsWith("'") || t.startsWith('"')) return t.slice(1, -1)
    return getPath(record, ctx, t)
  }
  const v = expr()
  if (i < toks.length) throw new Error(`unexpected token: ${toks[i]}`)
  return v
}

/**
 * Run an entity's declarative rules against a record.
 * guard: `when` MUST hold → else error on field (or '_record').
 * set:   `when` holds → patch[field] = value (or formula result).
 * compute: `when` holds → patch[field] = formula result.
 * Returns errors + patch + per-rule trace. Deterministic order:
 * priority ascending, then id.
 */
export function runRules(
  record: Record<string, unknown>,
  rules: BusinessRule[] = [],
  ctx?: Record<string, unknown>,
): RuleResult {
  const errors: Record<string, string> = {}
  const patch: Record<string, unknown> = {}
  const trace: RuleTrace[] = []
  const view = () => ({ ...record, ...patch })
  const ordered = [...rules].filter(r => r.active !== false)
    .sort((a, b) => (a.priority ?? 100) - (b.priority ?? 100) || a.id.localeCompare(b.id))
  for (const rule of ordered) {
    try {
      if (rule.type === 'guard') {
        const ok = rule.when ? evalCondition(rule.when, view(), ctx) : true
        if (!ok) errors[rule.field ?? '_record'] = rule.message ?? `${rule.id} blocked`
        trace.push({ id: rule.id, fired: !ok, reason: ok ? undefined : (rule.message ?? 'guard failed') })
      } else {
        const fire = rule.when ? evalCondition(rule.when, view(), ctx) : true
        if (fire && rule.field) {
          patch[rule.field] = rule.formula != null
            ? evalFormula(rule.formula, view(), ctx)
            : rule.value
        }
        trace.push({ id: rule.id, fired: fire, reason: fire ? undefined : 'condition not met' })
      }
    } catch (e) {
      errors[rule.field ?? '_record'] = `${rule.id}: ${e instanceof Error ? e.message : String(e)}`
      trace.push({ id: rule.id, fired: false, reason: 'rule error' })
    }
  }
  return { errors, patch, trace }
}

/** Run a rule's declarative test cases — used by tests/business specs. */
export function runRuleTests(rules: BusinessRule[], ctx?: Record<string, unknown>): { id: string; passed: boolean; reason?: string }[] {
  const out: { id: string; passed: boolean; reason?: string }[] = []
  for (const rule of rules) {
    for (const [ti, tc] of (rule.tests ?? []).entries()) {
      const r = runRules(tc.input, [rule], { ...ctx, ...tc.ctx })
      const errFields = Object.keys(r.errors)
      const expErr = tc.expectErrors ?? []
      const patchOk = Object.entries(tc.expectPatch ?? {}).every(([k, v]) => JSON.stringify(r.patch[k]) === JSON.stringify(v))
      const errOk = expErr.every(f => errFields.includes(f)) &&
        (tc.expectErrors ? errFields.length === expErr.length : errFields.length === 0)
      out.push({
        id: `${rule.id}#t${ti}`,
        passed: errOk && patchOk,
        reason: errOk && patchOk ? undefined
          : `errors=[${errFields.join(',')}] patch=${JSON.stringify(r.patch)}`,
      })
    }
  }
  return out
}
