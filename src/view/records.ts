/** view/records.ts — lists, one record, its steps and its history, for every entity. */
import { useState } from 'react'
import { t } from '../lib/i18n'
import { humanize } from '../lib/format'
import { metaOf, REGISTRY } from '../store/registry'
import { api, matches } from '../store/api'
import { db } from '../store/store'
import { useDraft } from '../store/draft'
import { useForm, fieldsFor, startFrom, type FormView } from './form'
import { nav } from '../lib/nav'
import { mayFollow } from './context'
import { pageStep, perform, recordSteps, useSteps, type StepsView } from './actions'
import { dateText, fieldOf, fillFrom, labelOf, linkFrom, statusOf, titleOf, valueText, wordOf, isPicture } from './text'
import type { Action, BlockProps, Condition, Ctx, FieldDef, Row, Values } from './types'
import type { Tone } from '../config/statusTones'

const ctxOf = (p: BlockProps) => p.ctx as Ctx
/** What a customer never sees, also when a page lists it by mistake. */
export const shownTo = (entity: string, key: string, ctx: Ctx): boolean => ctx.user.isStaff || !fieldOf(entity, key)?.staffOnly

export type Cell = { key: string; label: string; value: string; tone?: Tone }
export type Line = { id: string; title: string; status: { text: string; tone: Tone } | null; cells: Cell[]; to: string; flags: string[]; row: Row }
type Flag = { label: string; where: Condition }
type Table = {
  entity: string; lines: Line[]; total: number; columns: { key: string; label: string }[]; search: string; setSearch: (v: string) => void; searchable: boolean
  flags: { label: string; count: number; on: boolean; toggle: () => void }[]
  filters: { key: string; label: string; value: string; options: { value: string; label: string }[]; set: (v: string) => void }[]
  more: (() => void) | null; empty: { title: string; text: string; action?: Action }; open: (to: string) => void; create: StepsView; rowSteps: (l: Line) => StepsView['steps']; actions: StepsView; title: string
}
const PAGE = 20
/** EntityTable: `columns`, `flags`, `filters`, `to`, `create`, `empty`, `steps` and `sort` come from the page file. */
export function useTable(block: BlockProps): Table {
  const ctx = ctxOf(block)
  // `of` and `only` are for a page whose plan names no entity: a summary of somebody else's list.
  const p: BlockProps = block.entity ? block : { ...block, entity: String(block.of), rows: api.list(String(block.of), (r) => !block.only || matches(block.only as Condition, r, ctx)) }
  const entity = String(p.entity)
  const meta = metaOf(entity)
  const [search, setSearch] = useState('')
  const [on, setOn] = useState<string[]>([])
  const [picked, setPicked] = useState<Record<string, string>>({})
  const [count, setCount] = useState(PAGE)
  const keys = ((p.columns as string[] | undefined) ?? p.fields).filter((k) => shownTo(entity, k, ctx))
  const columns = keys.filter((k) => k !== meta.statusField).map((key) => ({ key, label: labelOf(entity, key) }))
  const flags = (p.flags as Flag[] | undefined) ?? []
  const filterKeys = (p.filters as string[] | undefined) ?? (meta.statusField && keys.includes(meta.statusField) ? [meta.statusField] : [])
  const sort = (p.sort as string | undefined) ?? '-createdAt'
  const down = sort.startsWith('-')
  const by = sort.replace('-', '')
  const to = p.to as string | undefined
  const needle = search.trim().toLowerCase()
  const kept = p.rows
    .filter((r) => on.every((l) => { const f = flags.find((x) => x.label === l); return !f || matches(f.where, r, ctx) }))
    .filter((r) => Object.entries(picked).every(([k, v]) => !v || (Array.isArray(r[k]) ? (r[k] as unknown[]).includes(v) : String(r[k]) === v)))
    .map((row) => ({ row, title: p.titleField ? valueText(entity, String(p.titleField), row) : titleOf(entity, row) }))
    .filter(({ row, title }) => !needle || [title, ...keys.map((k) => valueText(entity, k, row)), row.id].join(' ').toLowerCase().includes(needle))
    .sort((a, b) => (down ? -1 : 1) * String(a.row[by] ?? '').localeCompare(String(b.row[by] ?? ''), undefined, { numeric: true }))
  const lines = kept.slice(0, count).map(({ row, title }): Line => {
    const link = to ? linkFrom(to, row, ctx) : ''
    return {
      id: row.id, title, row, status: meta.statusField && keys.includes(meta.statusField) ? statusOf(entity, row) : null,
      cells: columns.map((c) => ({ key: c.key, label: c.label, value: valueText(entity, c.key, row) })),
      to: link && mayFollow(link, ctx.user.role) ? link : '', flags: flags.filter((f) => matches(f.where, row, ctx)).map((f) => t(f.label)),
    }
  })
  const own = p.create as Action | undefined
  const create = useSteps([own ? pageStep({ tone: 'primary', icon: 'check', do: 'create', ...own }, { entity, ctx }, 'create') : null])
  const rowActions = (p.rowActions as Action[] | undefined) ?? []
  const rowSteps = (l: Line) => [...rowActions.map((a, i) => pageStep(a, { entity, row: l.row, ctx }, `${l.id}:${i}`)), ...(p.steps ? recordSteps(entity, l.row, ctx, Array.isArray(p.steps) ? (p.steps as string[]) : undefined).map((s) => ({ ...s, key: `${l.id}:${s.key}` })) : [])].filter((s): s is NonNullable<typeof s> => Boolean(s))
  const actions = useSteps(rowActions.length || p.steps ? lines.flatMap(rowSteps) : [])
  const empty = (p.empty as { title?: string; text?: string; action?: Action } | undefined) ?? {}
  return {
    entity, lines, total: kept.length, columns, search, setSearch: (v) => { setSearch(v); setCount(PAGE) }, searchable: p.rows.length > 5, title: p.title ? t(p.title) : '',
    flags: flags.map((f) => ({ label: t(f.label), count: p.rows.filter((r) => matches(f.where, r, ctx)).length, on: on.includes(f.label), toggle: () => setOn((c) => (c.includes(f.label) ? c.filter((x) => x !== f.label) : [...c, f.label])) })),
    filters: filterKeys.map((key) => ({ key, label: labelOf(entity, key), value: picked[key] ?? '', options: [...new Set(p.rows.flatMap((r) => (Array.isArray(r[key]) ? (r[key] as string[]) : [String(r[key] ?? '')])))].filter(Boolean).sort().map((v) => ({ value: v, label: fieldOf(entity, key)?.ref ? valueText(entity, key, { id: '', [key]: v }) : wordOf(v) })), set: (v: string) => setPicked((c) => ({ ...c, [key]: v })) })).filter((f) => f.options.length > 1),
    more: kept.length > count ? () => setCount((c) => c + PAGE) : null, open: (x) => nav.go(x), create, rowSteps, actions,
    empty: needle || on.length || Object.values(picked).some(Boolean) ? { title: t('Nothing matches'), text: t('Change the search or the filters.') } : { title: t(empty.title ?? 'Nothing here yet'), text: t(empty.text ?? 'New records show here as soon as there are any.'), action: empty.action },
  }
}

export type DetailView = { title: string; single: boolean; empty: string; records: { id: string; title: string; status: Line['status']; cells: (Cell & { to: string; picture: string })[]; to: string }[] }
const LINKS: Record<string, string> = { listing: '/listings/{id}', seller: '/admin/kyc/{id}', broker: '/admin/kyc/brokers/{id}', account: '/admin/accounts/{id}', employee: '/admin/employees/{id}', buyerLead: '/admin/buyer-requests/{id}', siteVisit: '/admin/site-visits/{id}', complaint: '/admin/complaints/{id}', paidServiceOrder: '/admin/payments/orders/{id}', attributionClaim: '/admin/brokers/claims/{id}', attributionDispute: '/admin/brokers/disputes/{id}', monitoringSubscription: '/admin/monitoring/plans/{id}', fieldReport: '/admin/monitoring/reports/{id}', partner: '/admin/partners/{id}', partnerReferral: '/admin/partners/referrals/{id}', deal: '/admin/brokers/deals/{id}', role: '/admin/access/roles/{id}', listingDocument: '/admin/documents/{id}', commissionRule: '/admin/brokers/commission-rules/{id}' }
/** RecordDetail: the record of the page (`param`), or records that belong to it (`where`). */
export function useDetail(p: BlockProps): DetailView {
  const ctx = ctxOf(p)
  const entity = String(p.entity)
  const meta = metaOf(entity)
  const single = Boolean(p.row)
  const keys = ((p.columns as string[] | undefined) ?? p.fields).filter((k) => shownTo(entity, k, ctx) && k !== 'id')
  const to = p.to as string | undefined
  return {
    title: t(p.title ?? (single ? '' : meta.labelPlural)), single, empty: t(p.empty ?? 'None so far.'),
    records: p.rows.slice(0, Number(p.max ?? 20)).map((row) => {
      const link = to ? linkFrom(to, row, ctx) : ''
      return {
        id: row.id, title: titleOf(entity, row), status: statusOf(entity, row), to: link && mayFollow(link, ctx.user.role) ? link : '',
        cells: keys.filter((k) => k !== meta.statusField && (single || k !== meta.titleField)).map((key) => {
          const ref = fieldOf(entity, key)?.ref
          const at = ref && LINKS[ref] && typeof row[key] === 'string' && row[key] ? linkFrom(LINKS[ref], { id: String(row[key]) }, ctx) : ''
          return { key, label: labelOf(entity, key), value: valueText(entity, key, row), to: at && mayFollow(at, ctx.user.role) ? at : '', picture: isPicture(row[key]) ? String(row[key]) : '' }
        }).filter((c) => c.value !== '—' || single),
      }
    }),
  }
}

/** RecordActions: the steps of the record, plus the page's own `actions`. Two at most are big; the rest sit under "More". */
export function useRecordActions(p: BlockProps): StepsView & { none: string; title: string } {
  const ctx = ctxOf(p)
  const entity = String(p.entity)
  const row = p.row ?? p.rows[0]
  const own = ((p.actions as Action[] | undefined) ?? []).map((a, i) => pageStep(a, { entity, row, ctx }, `own${i}`))
  const edit = p.edit as (string | FieldDef)[] | undefined
  const change = edit && row && (!p.editFor || (p.editFor as string[]).includes(ctx.user.role)) ? pageStep({ label: String(p.editLabel ?? 'Change details'), do: String(p.editDo ?? 'update'), ask: edit as FieldDef[] }, { entity, row, ctx }, 'edit') : null
  const view = useSteps([...own, ...(row && p.steps !== false ? recordSteps(entity, row, ctx, p.only as string[] | undefined, p.hide as string[] | undefined) : []), change])
  return { ...view, none: t(p.none ?? 'There is nothing to do here for you now.'), title: t(p.title ?? '') }
}

export type StatusView = { steps: { label: string; state: 'done' | 'now' | 'next' }[]; now: string; tone: Tone; text: string; off: boolean } | null
/** StatusSteps: `steps` are the codes of the normal way; a state outside it shows alone with its words. */
export function useStatus(p: BlockProps): StatusView {
  const ctx = ctxOf(p)
  const entity = String(p.entity)
  const row = p.row ?? p.rows[0]
  const field = String(p.field ?? metaOf(entity).statusField ?? '')
  if (!row || !field) return null
  const way = (p.steps as (string | string[])[] | undefined) ?? []
  const labels = (p.labels as string[] | undefined) ?? []
  const now = String(row[field] ?? '')
  const at = way.findIndex((s) => (Array.isArray(s) ? s.includes(now) : s === now))
  const words = p.label ? valueText(entity, String(p.label), row) : at >= 0 && labels[at] ? t(labels[at]) : valueText(entity, field, row)
  return {
    steps: way.map((s, i) => ({ label: labels[i] ? t(labels[i]) : wordOf(Array.isArray(s) ? s[0] : s), state: at < 0 ? 'next' : i < at || i === way.length - 1 && i === at ? 'done' : i === at ? 'now' : 'next' })),
    now: words, tone: statusOf(entity, { ...row, [metaOf(entity).statusField ?? field]: row[field] })?.tone ?? 'info',
    text: p.note ? valueText(entity, String(p.note), row).replace(/^—$/, '') : p.text ? fillFrom(p.text, entity, row, ctx) : '', off: at < 0,
  }
}

export type HistoryLine = { id: string; when: string; who: string; what: string; change: string; note: string; refused: boolean }
/** RecordHistory reads the general audit trail and the modules' own logs, which name the same things a little differently. */
export function useHistory(p: BlockProps): { title: string; lines: HistoryLine[]; empty: string } {
  const at = (r: Row) => String(r.occurredAt || r.createdAt || r.timestamp || r.decidedAt || '')
  const ctx = ctxOf(p)
  // A record that keeps no history of its own shows who changed it, from the staff log.
  const isLog = (r: Row) => Boolean(r.action ?? r.eventType ?? r.fromState ?? r.newStatus ?? r.toStage ?? r.fieldChanged)
  const rowsWithLog = ctx.user.isStaff ? p.rows.flatMap((r) => (isLog(r) ? [r] : [r, ...(db.all('auditLog').filter((a) => a.targetId === r.id) as Row[])])) : p.rows
  const changed = (r: Row) => (String(r.action ?? '').endsWith('.update') && r.detail && String(r.targetType) in REGISTRY ? String(r.detail).split(', ').map((k) => labelOf(String(r.targetType), k)).join(', ') : '')
  return {
    title: t(p.title ?? 'History'), empty: t('No changes recorded yet.'),
    lines: [...rowsWithLog].sort((a, b) => at(b).localeCompare(at(a))).slice(0, 30).map((r) => {
      const from = r.fromState ?? r.oldStatus ?? r.fromStage ?? r.oldValue
      const to = r.toState ?? r.newStatus ?? r.toStage ?? r.newValue
      const actor = String(r.actorId || r.adminId || r.decidedBy || r.createdBy || '')
      const words = [changed(r), r.reason ?? r.internalNote ?? r.reasonForChange ?? r.reasonCode, r.note].filter((x, i, a) => x && a.indexOf(x) === i).map((x) => (/^[A-Z][A-Z0-9_]+$/.test(String(x)) ? wordOf(x) : t(x)))
      const person = actor ? db.get('employee', actor) ?? db.get('account', actor) : undefined
      return {
        id: r.id, when: dateText(at(r), true), who: String(r.actorLabel || person?.name || r.actorType && wordOf(r.actorType) || t('System')),
        what: t(humanize(String(r.action ?? r.eventType ?? r.decision ?? r.fieldChanged ?? 'Change').split('.').pop()).replace(/^./, (c) => c.toUpperCase())),
        change: to ? (from ? `${wordOf(from)} → ${wordOf(to)}` : wordOf(to)) : '', note: words.join(' · '), refused: r.result === 'BLOCKED',
      }
    }),
  }
}

/** EntityForm: creates a record, or changes the one of the page when the block has a `param`. */
export function useEntityForm(p: BlockProps): FormView & { title: string; label: string; hidden: boolean } {
  const ctx = ctxOf(p)
  const entity = String(p.entity)
  const row = p.row ?? (p.edit === 'first' ? p.rows[0] : undefined)
  const fields = fieldsFor(entity, (p.ask as FieldDef[] | undefined) ?? p.fields)
  const found = useDraft(String(p.startFrom ?? 'none'))
  const start: Values = { ...startFrom(fields, row), ...(p.start as Values | undefined), ...Object.fromEntries(Object.entries(found).filter(([k, v]) => v && fields.some((f) => f.key === k))) }
  const form = useForm({
    fields, start, keep: Boolean(row), draft: p.saveTyped && row ? `typed:${row.id}` : undefined,
    send: (values) => perform({ label: '', do: String(p.do ?? (row ? 'update' : 'create')), set: p.fixed as Values | undefined, to: p.to as string | undefined }, values, { entity, row, ctx }),
    after: (o) => { if (o.to) nav.go(o.to) },
  })
  const draft = useDraft(String(p.draft ?? 'none'))
  const hidden = Boolean(p.show && !matches(p.show as Condition, row ?? { id: '' }, ctx)) || Boolean(p.draft && !draft.leadId)
  return { ...form, title: t(p.title ?? ''), label: t(p.label ?? 'Save'), hidden }
}

/** StatCards: each count is a condition on an entity, and opens the list behind it. */
export function useStats(p: BlockProps): { label: string; value: string; to: string; tone: Tone }[] {
  const ctx = ctxOf(p)
  type Card = { label: string; entity?: string; where?: Condition; to?: string; tone?: Tone; median?: string; sum?: string }
  const cards = (p.cards as Card[] | undefined) ?? [{ label: 'All' }]
  return cards.map((c) => {
    const entity = String(c.entity ?? p.entity)
    const rows = c.entity && c.entity !== p.entity ? api.list(entity, (r) => !c.where || matches(c.where, r, ctx)) : p.rows.filter((r) => !c.where || matches(c.where, r, ctx))
    const field = c.median ?? c.sum
    let value = rows.length.toLocaleString('en-IN')
    if (field) {
      const all = rows.map((r) => Number(r[field])).filter((n) => n > 0).sort((a, b) => a - b)
      const n = c.median ? all[Math.floor(all.length / 2)] : all.reduce((a, b) => a + b, 0)
      value = all.length ? valueText(entity, field, { id: '', [field]: n }) : '—'
    }
    const to = c.to ? linkFrom(c.to, undefined, ctx) : ''
    return { label: t(c.label), value, to: to && mayFollow(to, ctx.user.role) ? to : '', tone: c.tone ?? 'neutral' }
  })
}
/** TabBar: pages of one desk. A tab with `view` switches a part of the same page (`?view=` is not kept in the link). */
export function useTabs(p: BlockProps): { label: string; to: string; on: boolean; count: number | null }[] {
  const ctx = ctxOf(p)
  const tabs = (p.tabs as { label: string; to: string; entity?: string; where?: Condition }[] | undefined) ?? []
  return tabs.map((x) => ({ ...x, to: linkFrom(x.to, undefined, ctx) })).filter((x) => mayFollow(x.to, ctx.user.role)).map((x) => ({
    label: t(x.label), to: x.to, on: x.to === ctx.page.route || x.to === linkFrom(ctx.page.route.replace(/:(\w+)/g, '{ctx.params.$1}'), undefined, ctx),
    count: x.entity ? api.list(x.entity, (r) => !x.where || matches(x.where, r, ctx)).length : null,
  }))
}
