/** view/text.ts — every value a page shows, in words and in the person's language. */
import { toneFor, type Tone } from '../config/statusTones'
import { getLanguage, t } from '../lib/i18n'
import { humanize, inr } from '../lib/format'
import { refTitle } from '../lib/labels'
import type { FieldMeta } from '../lib/entity'
import { metaOf, REGISTRY } from '../store/registry'
import { db, derived } from '../store/store'
import { find } from '../store/api'
import { draftOf } from '../store/draft'
import type { Ctx, Row } from './types'

const LOCALE = { EN: 'en-IN', HI: 'hi-IN', OD: 'or-IN' }
const has = (entity: string) => entity in REGISTRY
export const dateText = (v: unknown, time = false): string => {
  const d = new Date(String(v ?? ''))
  if (!v || Number.isNaN(d.getTime())) return String(v ?? '')
  const locale = LOCALE[getLanguage()]
  return time ? d.toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' }) : d.toLocaleDateString(locale, { dateStyle: 'medium' })
}

export const fieldOf = (entity: string, key: string): FieldMeta | undefined => metaOf(entity).fields.find((f) => f.key === key)
export function labelOf(entity: string, key: string): string {
  const calc = metaOf(entity).rules.find((r) => r.kind === 'compute' && r.field === key)
  return t(calc && calc.kind === 'compute' ? calc.label : (metaOf(entity).spec[key]?.label ?? humanize(key)))
}
/** Codes that read badly when only turned into words. */
const WORDS: Record<string, string> = { VERIFIED: 'Live', KYC_APPROVED: 'ID approved', KYC_SUBMITTED: 'ID in review', KYC_PENDING: 'ID check not done', KYC_REJECTED: 'ID not approved', DOCUMENT_ACCESS: 'Documents', HI: 'Hindi', OD: 'Odia', EN: 'English', KN: 'Kannada', TE: 'Telugu', TA: 'Tamil', POA: 'Power of attorney', ROR: 'ROR' }
export const wordOf = (code: unknown): string => t(WORDS[String(code)] ?? humanize(code))

/** A picture kept in a field, such as the photo of an ID card. */
export const isPicture = (v: unknown): boolean => typeof v === 'string' && /^(data:image|blob:|file:|content:)/.test(v)

export function valueText(entity: string, key: string, row: Row): string {
  const raw = key in row ? row[key] : derived(entity as never, row as never)[key]
  const meta = fieldOf(entity, key)
  if (raw == null || raw === '' || (Array.isArray(raw) && !raw.length)) return '—'
  if (typeof raw === 'boolean') return t(raw ? 'Yes' : 'No')
  if (Array.isArray(raw)) return raw.map((x) => (meta?.ref ? t(refTitle(meta.ref, x)) : typeof x === 'object' ? JSON.stringify(x) : wordOf(x))).join(', ')
  if (typeof raw === 'object') return Object.entries(raw).map(([k, v]) => `${humanize(k)}: ${String(v)}`).join(', ')
  if (meta?.input === 'money') return inr(raw)
  if (meta?.input === 'ref' && meta.ref) return t(refTitle(meta.ref, raw))
  if (meta?.input === 'date') return dateText(raw)
  if (typeof raw === 'number') return raw.toLocaleString('en-IN')
  const s = String(raw)
  if (isPicture(s)) return t('Photo')
  if (s.startsWith('gs://')) return t('Kept in the safe store')
  if (/^\d{4}-\d\d-\d\dT/.test(s)) return dateText(s, true)
  if (/^\d{4}-\d\d-\d\d$/.test(s)) return dateText(s)
  if (/^[A-Z][A-Z0-9_]*$/.test(s) && s.length > 1) return wordOf(s)
  const linked = /^[a-z]{2,5}-[\w-]+$/.test(s) && key !== 'id' ? entityOfId(s) : ''
  return linked ? t(refTitle(linked, s)) : t(s)
}
function entityOfId(id: string): string {
  if (!find(id)) return ''
  return Object.keys(REGISTRY).find((k) => db.get(k as never, id)) ?? ''
}
/** Every word a stored code can hold, for the search of a list and the check of the translations. */
export function titleOf(entity: string, row: Row): string {
  if (!has(entity)) return row.id
  return valueText(entity, metaOf(entity).titleField, row)
}
export const statusOf = (entity: string, row: Row): { text: string; tone: Tone } | null => {
  const field = metaOf(entity).statusField
  if (!field || !row[field]) return null
  return { text: valueText(entity, field, row), tone: toneFor(row[field]) }
}

/** "{title} · {district}" filled from a record; `{ctx.user.name}` and `{listingId.title}` follow links. */
export function fillFrom(text: unknown, entity: string | undefined, row: Row | undefined, ctx?: Ctx): string {
  const raw = String(text ?? '')
  const vars: Record<string, unknown> = {}
  const named = raw.replace(/\{([\w.]+)\}/g, (_, path: string) => {
    const name = path.replace(/\./g, '_')
    const [, , draft = '', key = ''] = path.startsWith('ctx.draft.') ? path.split('.') : []
    vars[name] = draft ? draftOf(draft)[key] ?? '' : path.startsWith('ctx.') ? path.slice(4).split('.').reduce<unknown>((x, k) => (typeof x === 'string' ? find(x)?.[k] : (x as Record<string, unknown> | undefined)?.[k]), ctx) : row && entity ? follow(entity, row, path.split('.')) : ''
    return `{${name}}`
  })
  return Object.keys(vars).length ? t(named, vars) : t(raw)
}
function follow(entity: string, row: Row, path: string[]): string {
  if (path.length === 1) return path[0] === 'id' ? row.id : valueText(entity, path[0], row)
  const ref = fieldOf(entity, path[0])?.ref ?? entityOfId(String(row[path[0]]))
  const next = ref ? (db.get(ref as never, String(row[path[0]])) as Row | undefined) : undefined
  return next && ref ? follow(ref, next, path.slice(1)) : '—'
}
/** A link as data: `/listings/{id}`, `{ctx.params.id}`, `{listingId}`. Ids are put in as they are. */
export const linkFrom = (to: string, row?: Row, ctx?: Ctx): string =>
  to.replace(/\{([\w.]+)\}/g, (_, path: string) => {
    const from: unknown = path.startsWith('ctx.') ? { ctx } : row
    return String(path.split('.').reduce<unknown>((x, k) => (typeof x === 'string' ? find(x)?.[k] : (x as Record<string, unknown> | undefined)?.[k]), from) ?? '')
  })
