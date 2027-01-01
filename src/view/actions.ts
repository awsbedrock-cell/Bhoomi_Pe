/** view/actions.ts — what a person can do with a record now: its own steps, and the buttons a page adds. */
import { useState } from 'react'
import { t } from '../lib/i18n'
import { nav } from '../lib/nav'
import { allHold, availableTransitions, type Ask } from '../lib/rules'
import { metaOf } from '../store/registry'
import { api, matches } from '../store/api'
import { db } from '../store/store'
import { currentActor } from '../store/session'
import { agreed, takeStep } from '../store/steps'
import { partnerProblem, runHandler } from '../store/handlers'
import { mayFollow } from './context'
import { checkFields, cleanValues, fieldsFor, startFrom } from './form'
import { dateText, fillFrom, linkFrom, wordOf } from './text'
import { settle, type Action, type Ctx, type FieldDef, type Outcome, type Row, type Values } from './types'

export type Step = { key: string; label: string; tone: 'primary' | 'secondary' | 'danger'; icon?: Action['icon']; fields: FieldDef[]; start: Values; confirm: string; run: (values: Values) => Outcome }
type About = { entity?: string; row?: Row; ctx: Ctx }

/** Runs a button: its function, then the page it leads to. */
export function perform(a: Action, values: Values, { entity, row, ctx }: About): Outcome {
  const o: Outcome = a.do ? runHandler(a.do, { values: { ...presetOf(a, row, ctx), ...values }, ctx, row, entity }) : { ok: true }
  if (!o.ok) return o
  const made = o.id ? { ...(row ?? {}), id: o.id } : row
  const to = o.to ?? (a.to ? linkFrom(a.to, made, ctx) : '')
  return { ...o, to: to || undefined, ...(o.later ? { later: o.later.then((x) => (x.ok && !x.to && to ? { ...x, to } : x)) } : {}) }
}
/** Choices the rules of the step refuse anyway are not offered. */
const allowed = (f: FieldDef, guards: readonly { field: string; op: string; value?: unknown }[] = []): FieldDef => {
  const no = guards.filter((g) => g.field === f.key && g.op === 'notIn').flatMap((g) => g.value as string[])
  return no.length ? { ...f, options: f.options?.filter((o) => !no.includes(o.value)) } : f
}
const askField = (a: Ask): FieldDef => a.from ? { ...fieldsFor(undefined, [{ key: a.key, label: a.label, input: a.input, options: a.from as never }])[0], required: a.input !== 'checkbox' && !a.optional } : ({ key: a.key, label: t(a.label), input: a.input, required: a.input !== 'checkbox' && !a.optional, options: a.options?.map((o) => ({ value: o, label: t(o.charAt(0) + o.slice(1).toLowerCase().replace(/_/g, ' ')) })) })

/** Of the other records a step can name, only those that fit this record are offered. */
const fitting = (f: FieldDef, entity: string, row: Row): FieldDef => {
  if (entity === 'encroachmentAlert' && f.key === 'siteCheckReportId') return { ...f, options: db.all('fieldReport').filter((r) => r.subscriptionId === row.subscriptionId && r.reportKind === 'SITE_CHECK').map((r) => ({ value: r.id, label: `${dateText(r.visitDate)} · ${r.siteCheckOutcome ? wordOf(r.siteCheckOutcome) : wordOf(r.adminStatus)}` })) }
  if (entity === 'complaint' && f.key === 'mergedIntoComplaintId') return { ...f, options: f.options?.filter((o) => o.value !== row.id && !['CLOSED', 'MERGED'].includes(String(db.get('complaint', o.value)?.status))) }
  // A record is never its own partner in a step, and two brokers of one name are told apart.
  const ref = metaOf(entity).fields.find((x) => x.key === f.key)?.ref
  if (ref === entity || ref === 'broker') return { ...f, options: f.options?.filter((o) => o.value !== row.id).map((o) => (ref === 'broker' ? { ...o, label: `${o.label} · ${String(db.get('broker', o.value)?.mobileNumber ?? '')}` } : o)) }
  return f
}
/** Values the button brings along; `{ctx.user.employeeId}` becomes the person. */
const presetOf = (a: Action, row: Row | undefined, ctx: Ctx): Values => Object.fromEntries(Object.entries(a.set ?? {}).map(([k, v]) => [k, typeof v === 'string' && v.includes('{') ? linkFrom(v, row, ctx) : v]))
/** The page's own button, or nothing when it is not for this person or this state. */
export function pageStep(a: Action, about: About, key: string): Step | null {
  const { entity, row, ctx } = about
  if (a.show && !(row ? matches(a.show, row, ctx) : matches(a.show, { id: '' }, ctx))) return null
  if (a.to && !a.do && !a.to.includes('{') && !mayFollow(a.to, ctx.user.role)) return null
  // Only partners who can really take this referral are offered (Partner Panel TR-004).
  const fields = fieldsFor(a.of ?? entity, a.ask ?? []).map((f) => (f.key === 'partnerId' && entity === 'partnerReferral' && row ? { ...f, options: f.options?.filter((o) => { const p = db.get('partner', o.value); return p && !partnerProblem(row, p) }) } : f))
  return { key, label: fillFrom(a.label, entity, row, ctx), tone: a.tone ?? 'secondary', icon: a.icon, fields, start: { ...startFrom(fields, row), ...presetOf(a, row, ctx) }, confirm: a.confirm ? fillFrom(a.confirm, entity, row, ctx) : '', run: (values) => perform(a, values, about) }
}
/** The steps of a record this role may take now (data/<entity>.ts transitions). */
export function recordSteps(entity: string, row: Row, ctx: Ctx, only?: readonly string[], hide: readonly string[] = []): Step[] {
  const meta = metaOf(entity)
  const actor = currentActor()
  const facts = { ...row, _actorId: actor.id ?? '', _actorRole: actor.role }
  return availableTransitions(meta.transitions, row[meta.statusField ?? ''], ctx.user.role)
    .filter((x) => !(entity === 'partnerReferral' && x.action === 'request_consent' && agreed(row)))
    .filter((x) => allHold(x.show, facts) && (!only || only.includes(x.action)) && !hide.includes(x.action))
    .map((x) => {
      const fields = [...fieldsFor(entity, x.inputs ?? []).map((f) => ({ ...fitting(f, entity, row), ...(allowed(f, x.guards).options !== f.options ? allowed(f, x.guards) : {}), required: (x.guards ?? []).some((g) => g.field === f.key && ['truthy', 'minLength'].includes(g.op)) })), ...(x.ask ?? []).map(askField)]
      return {
        key: x.action, label: t(x.label), tone: x.tone === 'danger' ? 'danger' as const : 'primary' as const, fields, start: { ...startFrom(fields, row), ...(entity === 'account' && x.action.includes('recover') ? { mobile: row.recoveryNewMobile, recoveryReason: '' } : {}) }, confirm: !fields.length && x.tone === 'danger' ? t('{label}: are you sure?', { label: t(x.label) }) : '',
        run: (values: Values): Outcome => {
          const r = takeStep(entity as never, row.id, x.action, values, currentActor())
          return r.ok ? { ok: true, id: row.id, message: t('{label}: done.', { label: t(x.label) }) } : { ok: false, errors: r.errors, fieldErrors: r.fieldErrors }
        },
      }
    })
}

export type StepsView = {
  steps: Step[]
  open: Step | null
  values: Values
  set: (key: string, v: unknown) => void
  errors: Record<string, string>
  problems: string[]
  message: string
  start: (s: Step) => void
  send: () => void
  close: () => void
}
/** One sheet for every button of a place on the page: it asks what the step needs, or asks to confirm, then runs it. */
export function useSteps(steps: (Step | null)[]): StepsView {
  const [openKey, setOpen] = useState('')
  const [values, setValues] = useState<Values>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [problems, setProblems] = useState<string[]>([])
  const [message, setMessage] = useState('')
  const list = steps.filter((s): s is Step => Boolean(s))
  const chosen = list.find((s) => s.key === openKey)
  const open = chosen ? { ...chosen, fields: chosen.fields.filter((f) => !f.if || matches(f.if, { id: '', ...values })) } : null
  const run = (s: Step, v: Values) => {
    settle(s.run(v), (o) => {
    if (o.ok) {
      setOpen('')
      setProblems([])
      setMessage(t(o.message ?? ''))
      if (o.to) nav.go(o.to)
      return
    }
    const shown = new Set(s.fields.map((f) => f.key))
    setErrors(Object.fromEntries(Object.entries(o.fieldErrors).filter(([k]) => shown.has(k)).map(([k, x]) => [k, t(x)])))
    setProblems([...o.errors, ...Object.entries(o.fieldErrors).filter(([k]) => !shown.has(k)).map(([, x]) => x)].map((x) => t(x)))
    })
  }
  return {
    steps: list, open, values, errors, problems, message,
    set: (key, v) => { setValues((c) => ({ ...c, [key]: v })); setErrors((e) => ({ ...e, [key]: '' })) },
    start: (s) => {
      setErrors({}); setProblems([]); setMessage(''); setValues(s.start)
      if (s.fields.length || s.confirm) setOpen(s.key)
      else run(s, s.start)
    },
    send: () => {
      if (!open) return
      const wrong = checkFields(open.fields, values)
      setErrors(wrong)
      setProblems([])
      if (!Object.keys(wrong).length) run(open, cleanValues(open.fields, values))
    },
    close: () => { setOpen(''); setErrors({}); setProblems([]) },
  }
}
export const rowsOf = (entity: string) => api.list(entity)
