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
