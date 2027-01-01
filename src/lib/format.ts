/** lib/format.ts — pure display formatters (no DOM, no storage). */
const INR = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const NUM = new Intl.NumberFormat('en-IN')

/** KYC_APPROVED → "Kyc approved"; camelCase → "Camel case". Used for enum values without a custom label. */
export function humanize(value: unknown): string {
  const s = String(value ?? '')
  if (!s) return ''
  if (/^[A-Z]{2,3}$/.test(s)) return s
  const spaced = s.includes('_') ? s.toLowerCase().replace(/_/g, ' ') : s.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase()
  return spaced.charAt(0).toUpperCase() + spaced.slice(1)
}

export const inr = (v: unknown) => (v == null || v === '' ? '' : INR.format(Number(v)))
export const num = (v: unknown) => (v == null || v === '' ? '' : NUM.format(Number(v)))

export function date(v: unknown): string {
  if (!v) return ''
  const d = new Date(String(v))
  return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleDateString('en-IN', { dateStyle: 'medium' })
}

export function dateTime(v: unknown): string {
  if (!v) return ''
  const d = new Date(String(v))
  return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
}

/** Fill `{name}` placeholders in a strings-layer template. */
export function fill(template: string, values: Record<string, unknown>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ''))
}

/** Value → display text for a table cell or detail row. */
export function display(v: unknown): string {
  if (v == null || v === '') return '—'
  if (typeof v === 'boolean') return v ? 'Yes' : 'No'
  if (Array.isArray(v)) return v.length ? v.map(humanize).join(', ') : '—'
  if (typeof v === 'number') return num(v)
  const s = String(v)
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) return dateTime(s)
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return date(s)
  if (/^[A-Z][A-Z0-9_]+$/.test(s)) return humanize(s)
  return s
}
