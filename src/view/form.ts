/** view/form.ts — one form for every page: fields from the entity or from the page, checks, and what happens on send. */
import { useState } from 'react'
import { t } from '../lib/i18n'
import { validateRecord } from '../lib/validation'
import { metaOf } from '../store/registry'
import { matches } from '../store/api'
import { db } from '../store/store'
import { refTitle } from '../lib/labels'
import { draftOf, dropDraft, saveDraft } from '../store/draft'
import { currentPersona } from '../store/session'
import { labelOf, wordOf } from './text'
import { settle, type FieldDef, type FieldKind, type Option, type Outcome, type Row, type Values } from './types'

const KINDS: Record<string, FieldKind> = { text: 'text', textarea: 'textarea', number: 'number', money: 'money', select: 'select', multiselect: 'multi', checkbox: 'checkbox', date: 'date', datetime: 'datetime', ref: 'select', phone: 'phone', email: 'email', readonly: 'text' }

/** The form field of an entity's own field, with its choices. */
export function entityField(entity: string, key: string): FieldDef {
  const meta = metaOf(entity).fields.find((f) => f.key === key)
  const rule = metaOf(entity).spec[key]
  let options: Option[] | undefined
  if (meta?.ref) options = db.all(meta.ref as never).filter((r) => Object.entries(meta.refFilter ?? {}).every(([k, v]) => r[k] === v)).map((r) => ({ value: r.id, label: t(refTitle(meta.ref as string, r.id)) }))
  else if (meta?.options ?? rule?.enum) options = (meta?.options ?? (rule?.enum as string[])).filter((x) => x !== '').map((x) => ({ value: String(x), label: wordOf(x) }))
  const kind = KINDS[meta?.input ?? 'text']
  return { key, label: labelOf(entity, key), input: options && kind === 'text' ? 'select' : kind, options, required: Boolean(rule?.required), max: rule?.max }
}
/** Page fields may say only what differs from the entity's field: `{ "key": "reason", "input": "textarea" }`. */
export const fieldsFor = (entity: string | undefined, keys: readonly (string | Partial<FieldDef>)[]): FieldDef[] =>
  keys.map((k) => {
    const own = typeof k === 'string' ? { key: k } : k
    const key = String(own.key)
    const base = entity && metaOf(entity).spec[key] ? entityField(entity, key) : { key, label: key, input: 'text' as const }
    const label = own.label ? t(own.label) : base.label
    const named = typeof own.options === 'string' ? NAMED[own.options as string]?.() : undefined
    if (named) return { ...base, ...own, key, label, help: own.help ? t(own.help) : undefined, options: named }
    return { ...base, ...own, key, label, help: own.help ? t(own.help) : undefined, placeholder: own.placeholder ? t(own.placeholder) : undefined, options: own.options ? own.options.map((o) => ({ ...o, label: t(o.label), text: o.text ? t(o.text) : undefined })) : base.options }
  })

/** Lists a page can ask for by name: they depend on the person or on other records. */
const NAMED: Record<string, () => Option[]> = {
  '@ownLoanRequests': () => { const me = db.get('account', currentPersona().accountId); return db.all('buyerLead').filter((l) => me && l.mobile === me.mobile && l.actionType === 'FINANCING').map((l) => ({ value: l.id, label: refTitle('listing', l.listingId) })) },
  '@districts': () => entityField('listing', 'district').options ?? [],
  '@liveLand': () => db.all('listing').filter((l) => l.status === 'VERIFIED').map((l) => ({ value: l.id, label: t(l.title) })),
  '@ownLand': () => { const u = currentPersona(); return db.all('listing').filter((l) => (u.sellerId && l.sellerId === u.sellerId) || (u.brokerId && l.brokerId === u.brokerId)).map((l) => ({ value: l.id, label: t(l.title) })) },
  '@plans': () => db.all('monitoringPlan').filter((p) => p.status === 'APPROVED').map((p) => ({ value: p.id, label: t(p.name), text: t(p.scopeAndLimitations) })),
  '@confidence': () => (entityField('boundaryGeometry', 'confidenceLevel').options ?? []),
  '@brokers': () => db.all('broker').filter((b) => b.status === 'KYC_APPROVED').map((b) => ({ value: b.id, label: String(b.name) })),
  '@articles': () => db.all('knowledgeArticle').filter((a) => a.status === 'PUBLISHED' || a.status === 'APPROVED').map((a) => ({ value: a.id, label: t(a.title) })),
  '@templates': () => db.all('outcomeTemplate').filter((x) => x.status === 'APPROVED').map((x) => ({ value: x.id, label: `${wordOf(x.outcomeKind)} · ${wordOf(x.language)}`, text: String(x.body) })),
  '@leads': () => db.all('buyerLead').map((l) => ({ value: l.id, label: `${String(l.name || l.id)} · ${refTitle('listing', l.listingId)}` })),
  '@partners': () => db.all('partner').filter((p) => p.status === 'REVIEWED').map((p) => ({ value: p.id, label: t(p.legalName) })),
}

const empty = (v: unknown) => v == null || v === '' || v === false || (Array.isArray(v) && !v.length)
/** What is wrong before anything is sent. The store checks again with the entity's rules. */
export function checkFields(fields: FieldDef[], values: Values): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const f of fields) {
    const v = values[f.key]
    if (empty(v)) { if (f.required) errors[f.key] = f.input === 'checkbox' ? t('Please tick this to go on.') : t('{label} is needed.', { label: f.label }); continue }
    if (f.input === 'phone' && !/^[6-9]\d{9}$/.test(String(v).replace(/\D/g, '').slice(-10))) errors[f.key] = t('Enter a 10-digit Indian mobile number.')
    if (f.input === 'email' && !/^\S+@\S+\.\S+$/.test(String(v))) errors[f.key] = t('Enter a valid email address.')
    if ((f.input === 'number' || f.input === 'money') && (!Number.isFinite(Number(v)) || Number(v) < 0)) errors[f.key] = t('Enter a number that is zero or more.')
    if (f.max && ['text', 'textarea'].includes(f.input) && String(v).length > f.max) errors[f.key] = t('Use at most {n} letters.', { n: f.max })
  }
  return errors
}
/** Form values as the store keeps them: numbers as numbers, times in full. */
export function cleanValues(fields: FieldDef[], values: Values): Values {
  const out: Values = { ...values }
  for (const f of fields) {
    const v = values[f.key]
    if (f.input === 'number' || f.input === 'money') out[f.key] = v === '' || v == null ? null : Number(v)
    else if (f.input === 'phone') out[f.key] = String(v ?? '').replace(/\D/g, '').slice(-10)
    else if (f.input === 'datetime') out[f.key] = v ? new Date(String(v)).toISOString() : ''
    else if (f.input === 'multi') out[f.key] = Array.isArray(v) ? v : []
    else if (f.input === 'checkbox') out[f.key] = Boolean(v)
    else if (typeof v === 'string') out[f.key] = v.trim()
    else if (v === undefined) out[f.key] = ''
  }
  return out
}

export type FormView = {
  fields: FieldDef[]
  values: Values
  set: (key: string, value: unknown) => void
  errors: Record<string, string>
  /** Problems that belong to no single field. */
  problems: string[]
  message: string
  busy: boolean
  submit: () => void
}
/** `keep`: after saving, the form shows what was saved. `draft`: what is typed stays on this device until it is sent. */
export function useForm({ fields: all, start, send, after, keep, draft }: { fields: FieldDef[]; start?: Values; keep?: boolean; draft?: string; send: (values: Values) => Outcome; after?: (o: Extract<Outcome, { ok: true }>) => void }): FormView {
  const [values, setValues] = useState<Values>(() => ({ ...(start ?? {}), ...(draft ? draftOf(draft) : {}) }))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [problems, setProblems] = useState<string[]>([])
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const fields = all.filter((f) => !f.if || matches(f.if, { id: '', ...values }))
  return {
    fields, values, errors, problems, message, busy,
    set: (key, value) => { setValues((v) => ({ ...v, [key]: value })); if (draft) saveDraft(draft, { [key]: value }); setErrors((e) => ({ ...e, [key]: '' })); setMessage('') },
    submit: () => {
      const wrong = checkFields(fields, values)
      setErrors(wrong)
      setProblems([])
      setMessage('')
      if (Object.keys(wrong).length) return
      setBusy(true)
      settle(send(cleanValues(fields, values)), (o) => {
      setBusy(false)
      if (o.ok) { if (draft) dropDraft(draft); if (!o.to && !keep) setValues(start ?? {}); setMessage(t(o.message ?? 'Saved.')); after?.(o); return }
      const shown = new Set(fields.map((f) => f.key))
      setErrors(Object.fromEntries(Object.entries(o.fieldErrors).filter(([k]) => shown.has(k)).map(([k, v]) => [k, t(v)])))
      setProblems([...o.errors, ...Object.entries(o.fieldErrors).filter(([k]) => !shown.has(k)).map(([, v]) => v)].map((x) => t(x)))
      })
    },
  }
}
/** The stored values a change form starts with. */
export const startFrom = (fields: FieldDef[], row: Row | undefined): Values => Object.fromEntries(fields.map((f) => [f.key, row?.[f.key] ?? (f.input === 'multi' ? [] : f.input === 'checkbox' ? false : '')]))
export const recordErrors = (entity: string, record: Values) => validateRecord(record, metaOf(entity).spec)
