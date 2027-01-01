/** view/parts.ts — the head of a page, questions, codes, results, and the parts only a few pages have. */
import { useEffect, useRef, useState } from 'react'
import { brand } from '../config/brand'
import { imagery } from '../config/imagery'
import { DESK_TILES } from '../config/staffDesk'
import { ACCESS } from '../config/access'
import { personas } from '../data/persona'
import { AVAILABLE_ACTIONS } from './requests'
import { nowIso, nowMs } from '../lib/clock'
import { device } from '../lib/device'
import { getLanguage, LANGUAGES, setLanguage, t } from '../lib/i18n'
import { nav } from '../lib/nav'
import { api, matches } from '../store/api'
import { saveDraft, useDraft as useSaved } from '../store/draft'
import { brokerClosed, runHandler } from '../store/handlers'
import { sendOtp, useDraft as useSignup, useOtp, verifyOtp } from '../store/onboarding'
import { currentActor, useSession } from '../store/session'
import { db, derived } from '../store/store'
import { metaOf } from '../store/registry'
import type { EntityRecord } from '../lib/entity'
import { interest7d, matchListings, peerBands, recordShareClick, sharedPapers, recordBrokerShare, sharedBefore, valuesBefore } from '../store/workflows'
import { mayFollow } from './context'
import { pageStep, perform, recordSteps, useSteps } from './actions'
import { fieldsFor, startFrom, useForm } from './form'
import { cardOf, paperOf, priceText, sizeText } from './land'
import { liveCheck, liveOn, liveSend } from '../store/live-sign-in'
import { dateText, fillFrom, linkFrom, statusOf, titleOf, valueText, wordOf } from './text'
import { settle, type Action, type BlockProps, type Condition, type Ctx, type FieldDef, type Option, type Row, type Values } from './types'

const ctxOf = (p: BlockProps) => p.ctx as Ctx
const s = (v: unknown) => (v == null ? '' : String(v))
/** Steps of a page with `:step`: a block shows only on its own step. */
const otherStep = (p: BlockProps) => Boolean(p.step) && ![p.step].flat().includes(ctxOf(p).params.step)
const holds = (p: BlockProps) => !p.show || matches(p.show as Condition, p.row ?? p.rows[0] ?? { id: '' }, ctxOf(p))

// ── Head, message, result
/** PageHeader. `log` writes one row when the page opens, for the counts of who looked at what. */
export function useHeader(p: BlockProps) {
  const ctx = ctxOf(p)
  const row = p.row
  const logged = useRef('')
  const buyerShare = ctx.params.shareId ? api.get('buyerShareEvent', s(ctx.params.shareId)) : undefined
  const at = JSON.stringify(ctx.params)
  useEffect(() => {
    if (logged.current === at) return
    logged.current = at
    if (p.alsoLog && ctx.params.shared_by === 'buyer') api.create('buyerShareClickEvent', { listingId: ctx.params.id, sessionId: ctx.user.sessionId, clickedAt: nowIso() })
    if (buyerShare) api.create('buyerShareClickEvent', { listingId: buyerShare.listingId, sessionId: ctx.user.sessionId, clickedAt: nowIso() })
    if (!p.log) return
    const values = Object.fromEntries(Object.entries(p.log as Values).map(([k, v]) => [k, v === 'now' ? nowIso() : typeof v === 'string' ? linkFrom(v, row, ctx) : v]))
    if (Object.values(values).some((v) => v === '')) return
    api.create(String(p.logTo ?? p.entity), values)
    if (ctx.params.shareId) recordShareClick(s(ctx.params.shareId))
  })
  const step = p.stepTitles ? (p.stepTitles as Record<string, string>)[ctx.params.step] : undefined
  const share = p.sharedWords ? db.get('brokerShareEvent', s(ctx.params.shareId)) : undefined
  const words = share?.messageStatus === 'SENT' ? s(share.personalMessage) : ''
  const names = ctx.params.for ? [] : (p.progress as string[] | undefined) ?? []
  // The land of this page can be kept from its own head.
  const land = p.save && !ctx.user.isStaff ? api.get('listing', s(ctx.params.id)) : undefined
  const kept = land && db.all('savedListing').some((x) => x.listingId === land.id && !x.deletedAt && (ctx.user.id ? x.buyerId === ctx.user.id : x.sessionId === ctx.user.sessionId))
  const where = names.indexOf(ctx.params.step ?? s(p.at))
  return {
    title: step ? t(step) : fillFrom(p.title ?? ctx.page.title, p.entity, row, ctx), text: [words ? t('{name} writes: “{words}”', { name: s(db.get('broker', s(share?.brokerId))?.name), words }) : '', p.text ? fillFrom(p.text, p.entity, row, ctx) : ''].filter(Boolean).join(' '), eyebrow: p.eyebrow ? fillFrom(p.eyebrow, p.entity, row, ctx) : '',
    status: row && p.status && p.entity ? statusOf(p.entity, row) : null,
    back: p.back === false ? null : ctx.page.parent ? () => nav.back(linkFrom(s(ctx.page.parent).replace(/:(\w+)/g, '{ctx.params.$1}'), row, ctx)) : null,
    language: p.language === true, progress: names.length && where >= 0 ? { at: where + 1, of: names.length } : null,
    actions: useSteps([...((p.actions as Action[] | undefined) ?? []).map((a, i) => pageStep(a, { entity: p.entity, row, ctx }, `head${i}`)), land ? pageStep({ label: kept ? 'Remove from saved' : 'Save this land', icon: 'heart', do: 'toggleSave' }, { entity: 'listing', row: land, ctx }, 'save') : null]),
    hidden: !holds(p),
  }
}
export type Tone = 'info' | 'success' | 'warning' | 'danger'
/** Notice: always, or only when its entity has `some` or `none` of the rows. */
export function useNotice(p: BlockProps) {
  const ctx = ctxOf(p)
  const row = p.row ?? p.rows[0]
  const when = s(p.when || (p.entity && !p.param && p.where ? 'some' : 'always'))
  const off = (when === 'some' && !p.rows.length && !p.row) || (when === 'none' && p.rows.length > 0) || !holds(p) || otherStep(p)
  const action = p.action as Action | undefined
  return {
    hidden: off, tone: (p.tone ?? 'info') as Tone, title: p.title ? fillFrom(s(p.title).replace('{count}', String(p.rows.length)), p.entity, row, ctx) : '', text: fillFrom(s(p.text).replace('{count}', String(p.rows.length)), p.entity, row, ctx),
    points: ((p.points as string[] | undefined) ?? []).map((x) => fillFrom(x, p.entity, row, ctx)), actions: useSteps([action ? pageStep(action, { entity: p.entity, row, ctx }, 'act') : null]),
  }
}
export function useResult(p: BlockProps) {
  const ctx = ctxOf(p)
  const row = p.row ?? p.rows[0]
  return {
    hidden: !holds(p), tone: (p.tone ?? 'success') as Tone, title: fillFrom(p.title ?? ctx.page.title, p.entity, row, ctx), text: fillFrom(p.text, p.entity, row, ctx),
    points: ((p.points as string[] | undefined) ?? []).map((x) => fillFrom(x, p.entity, row, ctx)), pointsTitle: t(p.pointsTitle ?? 'What happens next'),
    actions: useSteps(((p.actions as Action[] | undefined) ?? []).map((a, i) => pageStep({ tone: i ? 'secondary' : 'primary', ...a }, { entity: p.entity, row, ctx }, `go${i}`))),
  }
}
export function useSplash(p: BlockProps) {
  const ctx = ctxOf(p)
  return { name: brand.name, line: t(p.text ?? 'Verified land in Odisha, Karnataka and Andhra Pradesh'), photo: imagery.hero, actions: useSteps(((p.actions as Action[] | undefined) ?? []).map((a, i) => pageStep({ tone: i ? 'secondary' : 'primary', ...a }, { ctx }, `s${i}`))) }
}

// ── One question
type From = { entity?: string; where?: Condition; label?: string; text?: string; personas?: boolean; staff?: boolean; empty?: string }
function choicesOf(p: BlockProps, ctx: Ctx): Option[] {
  const from = p.choicesFrom as From | undefined
  if (from?.personas) return personas.filter((x) => (from.staff ? Boolean(x.employeeId) : !x.employeeId && x.role !== 'GUEST')).map((x) => ({ value: x.id, label: t(x.label), text: x.email ? x.email : wordOf(x.role) }))
  if (from?.entity === 'language') return LANGUAGES.map((l) => ({ value: l.value, label: l.label, text: l.english }))
  if (from?.entity) return api.list(from.entity, (r) => !from.where || matches(from.where, r, ctx)).map((r) => ({ value: r.id, label: from.label ? fillFrom(from.label, from.entity, r, ctx) : titleOf(from.entity as string, r), text: from.text ? fillFrom(from.text, from.entity, r, ctx) : undefined }))
  return ((p.choices as Option[] | undefined) ?? []).map((c) => ({ ...c, label: t(c.label), text: c.text ? t(c.text) : undefined }))
}
/** StepQuestion: `choices` to tap (the answer goes on at once) or `ask` fields with one button. Answers stay in the draft named `draft`. */
export function useQuestion(p: BlockProps) {
  const ctx = ctxOf(p)
  const name = s(p.draft)
  const saved = useSaved(name || 'none')
  const signup = useSignup()
  const row = p.row ?? (p.edit === 'first' ? p.rows[0] : undefined)
  const [live, setLive] = useState<Values>({})
  const wanted = ((p.ask as (string | FieldDef)[] | undefined) ?? []).filter((f) => typeof f === 'string' || !f.if || matches(f.if, { id: '', ...(p.start as Values | undefined), ...saved, ...live } as Row, ctx))
  const fields = fieldsFor(p.entity, wanted)
  const first: Values = { ...startFrom(fields, row), ...(p.start as Values | undefined), ...(p.signup ? { mobile: signup.mobile, name: signup.name, language: signup.language } : {}), ...(name ? Object.fromEntries(Object.entries(saved).filter(([k]) => fields.some((f) => f.key === k))) : {}) }
  const key = s(p.key_ ?? 'choice')
  const go = (values: Values) => perform({ label: '', do: p.do as string | undefined, set: p.fixed as Values | undefined, to: p.to as string | undefined }, values, { entity: p.entity, row, ctx })
  const keep = (v: Values) => { if (name) saveDraft(name, v) }
  const [problem, setProblem] = useState('')
  const [told, setTold] = useState('')
  const form = useForm({ fields, start: first, send: (v) => { if (p.keep !== false) keep(v); return go(v) }, after: (o) => { if (o.to) nav.go(o.to) } })
  const choices = p.choices || p.choicesFrom ? choicesOf(p, ctx) : []
  const shown = { ...form, set: (k: string, v: unknown) => { form.set(k, v); setLive((c) => ({ ...c, [k]: v })) } }
  return {
    hidden: otherStep(p) || !holds(p), question: fillFrom(p.question ?? '', p.entity, row, ctx), help: p.help ? fillFrom(p.help, p.entity, row, ctx) : '', form: fields.length ? shown : null, submit: t(p.submit ?? 'Continue'), choices,
    none: told || !choices.length && !fields.length ? t((p.choicesFrom as From | undefined)?.empty ?? '') || told : '', problem,
    picked: s(name ? saved[key] : p.signup ? (signup as unknown as Values)[key] : key === 'language' ? getLanguage() : ''), big: p.cards === true,
    pick: (c: Option) => {
      if (key === 'language') setLanguage(c.value)
      keep({ [key]: c.value })
      const own = (p.choices as (Option & { to?: string; say?: string })[] | undefined)?.find((x) => x.value === c.value)
      const to = own?.to
      setTold(t(own?.say ?? ''))
      if (own?.say) return
      settle(to ? { ok: true, to: linkFrom(to, row, ctx) } : go({ [key]: c.value }), (o) => {
        setProblem(o.ok ? '' : [...o.errors, ...Object.values(o.fieldErrors)].map((x) => t(x)).join(' '))
        if (o.ok && o.to) nav.go(o.to)
      })
    },
    links: useSteps(((p.actions as Action[] | undefined) ?? []).map((a, i) => pageStep(a.do === 'landKeep' ? { ...a, set: form.values } : a, { entity: p.entity, row, ctx }, `q${i}`))),
  }
}

// ── The code by SMS
const clockText = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`
/** OtpCheck: `from` says where the number is: the sign-up, a draft, or the person's own account. Shows once the code is sent. */
export function useOtpCheck(p: BlockProps) {
  const ctx = ctxOf(p)
  // A guest who asked for help proves the number on the same page, and comes back to the land.
  const asking = p.from === 'signup' && ctx.params.for === 'ask'
  const from = asking ? 'ask' : s(p.from || 'signup')
  const next = asking ? 'confirmNumber' : s(p.do)
  const signup = useSignup()
  const draft = useSaved(from)
  const mobile = from === 'signup' ? signup.mobile : from === 'own' ? ctx.user.mobile : from === 'packet' ? `packet-${ctx.params.id}` : s(draft.mobile)
  const [now, setNow] = useState(nowMs())
  useEffect(() => { const id = setInterval(() => setNow(nowMs()), 1000); return () => clearInterval(id) }, [])
  const view = useOtp(mobile || 'none', now)
  const live = liveOn && /^\d{10}$/.test(mobile)
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const sent = view.secondsLeft > 0 || view.expired || view.locked || from === 'packet'
  const send = (channel: 'SMS' | 'CALL') => {
    const r = sendOtp(mobile, channel)
    setNow(nowMs())
    if (r.ok && channel === 'SMS' && live) void liveSend(mobile).then((e) => e && setError(e))
    setError(r.ok ? '' : t(r.reason === 'CALL_LIMIT' ? 'No more phone calls this hour. Please wait and try again.' : r.reason === 'LOCKED' ? 'Too many wrong tries. Wait, or get the code by phone call.' : 'You have asked for 5 codes in the last hour. Get the code by phone call instead.'))
    setNotice(r.ok ? t(channel === 'CALL' ? 'We are calling you now and will read the code out.' : 'A new code is on its way. The old one no longer works.') : '')
  }
  const act = (name: string, values: Values) => {
    const o = runHandler(name, { values, ctx, row: p.row ?? p.rows[0], entity: p.entity })
    if (!o.ok) return setError([...o.errors, ...Object.values(o.fieldErrors)].map((x) => t(x)).join(' '))
    if (o.to) nav.go(o.to)
  }
  return {
    hidden: !mobile || (from !== 'signup' && from !== 'ask' && from !== 'own' && from !== 'packet' && !sent && !error) || !holds(p), missing: (from === 'signup' || asking) && !mobile ? { text: t('Enter your mobile number first.'), go: () => nav.replace('/signup/phone') } : null,
    title: t(p.title ?? 'Enter the 6-digit code'), to: from === 'packet' ? t('BhoomiPe gave you this code by phone or message.') : from === 'aadhaar' ? t('Sent to the phone linked with your Aadhaar.') : t('Sent to +91 {mobile}', { mobile }),
    sent, code, error, notice, locked: view.locked ? t('Too many wrong tries. Try again in {n} minutes, or get the code by phone call.', { n: view.lockMinutesLeft }) : '',
    left: from === 'packet' ? '' : view.expired ? t('This code is too old. Ask for a new one.') : view.secondsLeft ? t('The code works for {time} more', { time: clockText(view.secondsLeft) }) : '', demo: live ? '' : from === 'packet' ? t('Demo: use the code written in the packet of the staff page.') : t('Demo: any 6 digits work. 000000 is always wrong.'),
    canSend: from !== 'packet' && !view.locked && view.sendsLeft > 0, canCall: from !== 'packet' && view.callsLeft > 0, sendLabel: t(sent ? 'Send again' : 'Send the code'), send,
    setCode: (v: string) => { setCode(v.replace(/\D/g, '').slice(0, 6)); setError('') },
    change: from === 'signup' ? () => nav.back('/signup/phone') : null,
    check: () => {
      if (from === 'packet') return act(next, { code })
      if (live && code.length === 6) return void liveCheck(mobile, code).then((r) => { setCode(''); if (r.ok) act(next, { mobile, accountId: r.accountId }); else setError(r.error) })
      const r = verifyOtp(mobile, code)
      setCode('')
      if (r.ok) return act(next, { mobile, accountId: r.accountId })
      if (r.reason === 'WRONG' && p.fail) return act(s(p.fail), {})
      setError(r.reason === 'FORMAT' ? t('Enter all 6 digits.') : r.reason === 'WRONG' ? t('That code is not right. {left} tries left.', { left: r.triesLeft }) : r.reason === 'EXPIRED' ? t('This code is too old. Ask for a new one.') : '')
    },
  }
}

// ── Buying: ask, report, share, pay
/** RequestSheet: what a buyer can ask about a plot, each with only the questions it needs. */
export function useRequest(p: BlockProps) {
  const ctx = ctxOf(p)
  const { user } = ctx
  const listing = api.get('listing', s(ctx.params.id)) ?? (p.row && p.entity === 'listing' ? p.row : undefined)
  const papers = listing ? db.all('listingDocument').filter((d) => d.listingId === listing.id).map((d) => paperOf(d as Row, ctx)).filter((d) => d.canAsk) : []
  const who: FieldDef[] = user.isGuest || !user.mobile ? [{ key: 'name', label: t('Your name'), input: 'text', required: true, max: 80 }, { key: 'mobile', label: t('Your mobile number'), input: 'phone', required: true }] : []
  const consent: FieldDef = { key: 'consent', label: t('I consent to BhoomiPe contacting me about this property. By proceeding, I accept the Terms and Privacy Policy.'), input: 'checkbox', required: true }
  const extra: Record<string, FieldDef[]> = {
    CALLBACK: [{ key: 'question', label: t('Your question (optional)'), input: 'textarea', max: 500 }],
    SITE_VISIT: [{ key: 'visitSlotAt', label: t('Which day and time suits you?'), input: 'datetime', required: true }],
    DOCUMENT_ACCESS: [],
    FINANCING: [{ key: 'budget', label: t('Your budget'), input: 'money' }, { key: 'timeline', label: t('When do you want to buy?'), input: 'text', max: 60 }],
    BOOKING: [{ key: 'budget', label: t('The price you have in mind'), input: 'money' }, { key: 'question', label: t('Anything we should know? (optional)'), input: 'textarea', max: 500 }],
  }
  const steps = listing && listing.status === 'VERIFIED' && !user.isStaff && listing.submittedByUserId !== user.id ? AVAILABLE_ACTIONS.filter((a) => a.type !== 'DOCUMENT_ACCESS' || papers.length).map((a, i) =>
    user.isGuest && ['SITE_VISIT', 'DOCUMENT_ACCESS', 'BOOKING'].includes(a.type) ? pageStep({ label: a.label, icon: a.icon, do: 'signInFirst' }, { ctx }, a.type) : pageStep({ label: a.label, icon: a.icon, tone: i ? 'secondary' : 'primary', do: 'sendRequest', set: { actionType: a.type, listingId: listing.id, ...(a.type === 'DOCUMENT_ACCESS' ? { docId: papers[0].id } : {}) }, ask: [...extra[a.type], ...who, consent], to: user.isGuest ? '' : a.type === 'DOCUMENT_ACCESS' ? '/buyer/document-requests' : '/buyer/requests/{id}/sent' }, { row: undefined, ctx }, a.type)) : []
  const asked = useSaved('ask')
  const confirm = user.isGuest && asked.leadId ? [pageStep({ label: 'Confirm my number with the code', icon: 'phone', tone: 'primary', to: '/signup/otp?for=ask' }, { ctx }, 'confirm')] : []
  const change = p.changes ? p.rows.filter((r) => ['REQUESTED', 'PENDING_READINESS', 'SCHEDULED'].includes(s(r.status))).slice(0, 3).flatMap((r) => [
    pageStep({ label: `${t('Change the time')} · ${titleOf('siteVisit', r)}`, do: 'changeVisit', set: { kind: 'RESCHEDULE' }, ask: [{ key: 'preferredSlot', label: 'New day and time', input: 'datetime', required: true }, { key: 'reason', label: 'Reason', input: 'textarea' }] }, { row: r, ctx }, `move-${r.id}`),
    pageStep({ label: `${t('Cancel')} · ${titleOf('siteVisit', r)}`, tone: 'danger', do: 'changeVisit', set: { kind: 'CANCEL' }, ask: [{ key: 'reason', label: 'Reason', input: 'textarea', required: true }] }, { row: r, ctx }, `stop-${r.id}`),
  ]) : []
  return { title: t(p.title ?? (change.length ? 'Change a visit' : 'Interested in this land?')), text: asked.done && asked.done === listing?.id && !p.changes ? t('Thank you. Your number is confirmed.') : t(p.text ?? (change.length ? '' : listing && !papers.length && !user.isStaff ? 'You ask, we call. Your number is not shown to the seller. No papers can be asked for yet.' : 'You ask, we call. Your number is not shown to the seller.')), actions: useSteps(p.changes ? change : [...confirm, ...steps]), none: listing?.submittedByUserId === user.id && user.id ? t('This is your own listing.') : '', hidden: p.changes === true && !change.length }
}
export function useReport(p: BlockProps) {
  const ctx = ctxOf(p)
  const reasons = fieldsFor('complaint', ['reportReason'])[0].options ?? []
  const id = s(p.entity === 'listing' ? p.row?.id : '') || s(ctx.params.id) || s((api.get('brokerShareEvent', s(ctx.params.shareId)) ?? api.get('buyerShareEvent', s(ctx.params.shareId)))?.listingId)
  // On the page of a land people sign in first; whoever got a link from somebody may report at once.
  const signIn = ctx.user.isGuest && !p.shared
  return useSteps([ctx.user.isStaff || !id ? null : signIn ? pageStep({ label: 'Report a problem', icon: 'shield', do: 'signInFirst' }, { ctx }, 'report') : pageStep({ label: 'Report a problem', icon: 'shield', do: 'report', set: { listingId: id }, ask: [{ key: 'reason', label: 'What is wrong?', input: 'choice', required: true, options: reasons }, { key: 'details', label: 'Tell us more (optional)', input: 'textarea', max: 1000 }] }, { ctx }, 'report')])
}
/** ShareSheet: a link with public details only. A broker's link carries the broker; a buyer's link is only counted. */
export function useShare(p: BlockProps) {
  const ctx = ctxOf(p)
  const pick = useSaved('share')
  const broker = p.broker ? db.get('broker', ctx.user.brokerId) : undefined
  const listings = broker ? api.list('listing', (l) => l.status === 'VERIFIED') : []
  const l = api.get('listing', broker ? s(pick.listingId) || s(listings[0]?.id) : s(ctx.params.id))
  const [message, setMessage] = useState('')
  const [seen, setSeen] = useState<Row>()
  const form = useForm({
    fields: broker ? [{ key: 'listingId', label: t('Which land?'), input: 'select', required: true, options: listings.map((x) => ({ value: x.id, label: t(x.title) })) }, { key: 'channel', label: t('Where do you share it?'), input: 'choice', required: true, options: ['WHATSAPP', 'COPY_LINK', 'SMS'].map((v) => ({ value: v, label: wordOf(v) })) }, { key: 'cardLanguage', label: t('Language of the card'), input: 'choice', options: ['EN', 'HI', 'OD'].map((v) => ({ value: v, label: wordOf(v) })) }, { key: 'contactName', label: t('Who gets it? (optional)'), input: 'text', max: 80 }, { key: 'contactMobile', label: t('Their mobile (optional)'), input: 'phone' }, { key: 'personalMessage', label: t('Your own words (optional)'), input: 'textarea', max: 300 }, ...(seen ? [{ key: 'again', label: t('Send it again'), input: 'checkbox' as const }] : [])] : [],
    start: { listingId: l?.id, channel: 'WHATSAPP', cardLanguage: 'EN' },
    send: (v) => {
      if (!broker) return { ok: true }
      const closed = brokerClosed(broker)
      if (closed) return { ok: false, errors: [closed], fieldErrors: {} }
      const before = s(v.contactMobile) ? sharedBefore(broker.id, s(v.listingId), s(v.contactMobile)) : undefined
      if (before && v.again !== true) { setSeen(before); return { ok: false, errors: [t('You sent this land to them on {date}. {opened} Tick “Send it again” to go on.', { date: dateText(before.createdAt), opened: t(Number(before.clicks) ? 'They opened it.' : 'They have not opened it yet.') })], fieldErrors: {} } }
      const r = recordBrokerShare(broker, s(v.listingId), s(v.channel), s(v.cardLanguage), currentActor(), { name: s(v.contactName), mobile: s(v.contactMobile) }, s(v.personalMessage))
      if (!r.ok) return { ok: false, errors: r.errors, fieldErrors: r.fieldErrors }
      saveDraft('share', { listingId: v.listingId })
      if (r.record.messageStatus === 'HELD_FOR_REVIEW') return { ok: true, message: 'Your words wait for a check by our team. Nothing was sent yet.' }
      send(s(v.channel), s(v.listingId), s(v.personalMessage), r.record.id)
      setSeen(undefined)
      return { ok: true, message: 'Shared and counted for you.' }
    },
  })
  // The card follows the choice in the form, also before anything is sent.
  const shown = broker ? api.get('listing', s(form.values.listingId)) ?? l : l
  // Without a public address of the site (the apps get it when they are built) there is no link to send.
  const link = (share: string) => (device.origin() ? `\n${device.origin()}/s/${share}` : '')
  const words = (x: Row, own = '') => [own, t('{title} — {size}, {price}. Verified on {brand}.', { title: t(x.title), size: sizeText(x), price: priceText(x), brand: brand.name })].filter(Boolean).join('\n')
  const send = (channel: string, id: string, own = '', share = '') => {
    const x = api.get('listing', id)
    if (!x) return
    const mine = broker ? undefined : api.create('buyerShareEvent', { listingId: id, sessionId: ctx.user.sessionId, isGuest: ctx.user.isGuest, listingStatusAtShare: x.status })
    const text = `${words(x, own)}${link(s(mine?.row?.id) || share)}`
    if (channel === 'WHATSAPP') return device.open(`https://wa.me/?text=${encodeURIComponent(text)}`)
    if (channel === 'SMS') return device.open(`sms:?body=${encodeURIComponent(text)}`)
    void device.copy(text).then((ok) => setMessage(ok ? t('Link copied.') : text))
  }
  return { title: t(p.title ?? 'Share this land'), note: t('Only public details are shared: never the owner, the papers or an exact pin that is not approved.'), card: shown ? cardOf(shown, ctx) : null, form: broker ? form : null, message, whatsapp: () => l && send('WHATSAPP', l.id), copy: () => l && send('LINK', l.id) }
}
/** PriceBox: the fee, what it buys, and how the demo payment ended. */
export function usePrice(p: BlockProps) {
  const ctx = ctxOf(p)
  const order = p.entity === 'paidServiceOrder' ? p.row ?? p.rows.find((o) => o.status === 'AWAITING_PAYMENT') ?? p.rows[0] : undefined
  const listingId = s(ctx.params.listingId)
  const chosen = useSaved('papers')[listingId]
  const pack = db.get('servicePackage', s(order?.packageId)) ?? db.all('servicePackage').find((x) => x.serviceType === (order?.serviceType ?? 'DOCUMENT_PACKAGE') && x.status === 'ACTIVE')
  const tries = order ? db.all('paymentTransaction').filter((x) => x.orderId === order.id).sort((a, b) => Number(b.attemptNo) - Number(a.attemptNo)) : []
  const last = tries[0]
  const due = order?.status === 'AWAITING_PAYMENT'
  const waiting = due && last && ['CREATED', 'PENDING'].includes(s(last.status))
  const papers = listingId ? sharedPapers(listingId, ctx.user.id) : []
  const askDoc = !due && listingId && !ctx.user.isGuest && !ctx.user.isStaff && papers.length > 0
  const accept: FieldDef = { key: 'termsAccepted', label: t('I accept the terms. The fee pays for the check and the access; it does not promise that the title is clear.'), input: 'checkbox', required: true }
  const demo: FieldDef = { key: 'result', label: t('Demo: how does the bank answer?'), input: 'choice', required: true, options: [{ value: 'SUCCESS', label: t('Paid') }, { value: 'FAILED', label: t('Refused') }, { value: 'PENDING', label: t('No answer yet') }] }
  const state = s(order?.status)
  const message = waiting ? t('We wait for the bank. Do not pay again.') : due && last?.status === 'FAILED' ? t('The last payment did not go through. No money was taken.') : order ? t({ AWAITING_PAYMENT: 'Not paid yet.', PENDING_PERMISSION: 'Paid. Our team checks the request.', READY_TO_DELIVER: 'Paid and approved. It is ready for you.', DELIVERED: 'Delivered.', REFUND_REVIEW: 'We are checking your refund.', ESCALATION: 'A senior person is looking at this payment.', REFUNDED: 'Your money was returned.', CANCELLED: 'This order was cancelled.' }[state] ?? '') : ''
  return {
    hidden: (!order && !pack) || (p.open === true && !order), title: order ? t(order.packageName) : pack ? t(pack.name) : '', price: order ? valueText('paidServiceOrder', 'amountInr', order) : pack ? valueText('servicePackage', 'amountInr', pack as Row) : '', sample: t('Sample price for the demo'),
    includes: t(order?.inclusionsSnapshot ?? pack?.inclusions ?? ''), refund: t('If we refuse the request, your money comes back in full.'), message, tone: (due && last?.status === 'FAILED' ? 'danger' : waiting ? 'warning' : 'info') as Tone,
    tries: tries.map((x) => ({ id: x.id, text: `${dateText(x.initiatedAt, true)} · ${wordOf(x.status)}` })),
    actions: useSteps([
      due && order ? pageStep({ label: waiting ? 'Check again' : last?.status === 'FAILED' ? 'Try again' : 'Pay {amountInr}', tone: 'primary', do: 'pay', ask: [accept, demo] }, { entity: 'paidServiceOrder', row: order, ctx }, 'pay') : null,
      askDoc ? pageStep({ label: papers.length > 1 ? t('Ask for the {n} papers of this land', { n: papers.length }) : 'Ask for this paper', tone: 'primary', do: 'sendRequest', set: { actionType: 'DOCUMENT_ACCESS', listingId, docId: papers.includes(s(chosen)) ? s(chosen) : papers[0], consent: true }, show: { all: [] } as unknown as Condition }, { ctx }, 'ask') : null,
      listingId && ctx.user.isGuest ? pageStep({ label: 'Sign in to ask for papers', tone: 'primary', do: 'signInFirst' }, { ctx }, 'in') : null,
    ]),
    needPick: !order && listingId && !papers.length ? t('No papers can be asked for yet.') : '',
  }
}
/** AgreedPrice: who recorded which price; the seller's side records, the buyer disputes. */
export function useAgreedPrice(p: BlockProps) {
  const ctx = ctxOf(p)
  const m = p.entity === 'transactionMilestone' ? p.row ?? p.rows[0] : db.all('transactionMilestone').find((x) => x.listingId === p.row?.id && !['CLOSED', 'DROPPED'].includes(s(x.stage)))
  const land = m ? api.get('listing', s(m.listingId)) : undefined
  const buyer = m && m.buyerId === ctx.user.id
  const claim = m ? db.get('attributionClaim', s(m.brokerAttributionId)) : undefined
  const mine = land && ((ctx.user.sellerId && land.sellerId === ctx.user.sellerId) || (ctx.user.brokerId && (land.brokerId === ctx.user.brokerId || claim?.brokerId === ctx.user.brokerId)))
  const open = m && ['NEGOTIATION', 'BOOKING_INITIATED'].includes(s(m.stage))
  const by = m ? db.get('account', s(m.agreedPriceRecordedBy)) ?? db.get('employee', s(m.agreedPriceRecordedBy)) : undefined
  return {
    hidden: !m, title: t(p.title ?? 'Price agreed offline'), price: m?.agreedPriceInr ? valueText('transactionMilestone', 'agreedPriceInr', m as Row) : t('Not recorded yet'), note: m?.agreedPriceInr ? t('Recorded by {name}, agreed on {date}', { name: s(by?.name) || t('the other side'), date: dateText(m.agreedOn) }) : '',
    disputed: m?.priceDisputed ? t('The buyer does not agree with this price. Support is checking it.') : '',
    actions: useSteps([
      m && mine ? pageStep({ label: m.agreedPriceInr ? 'Correct the price' : 'Record the price', tone: 'primary', do: 'recordPrice', show: open ? undefined : ({ field: 'id', op: 'empty' } as Condition), ask: [{ key: 'agreedPriceInr', label: 'Agreed price', input: 'money', required: true }, { key: 'agreedOn', label: 'Agreed on', input: 'date', required: true }] }, { row: m as Row, ctx }, 'price') : null,
      m && mine && ctx.page.id !== 'record-the-agreed-price' ? pageStep({ label: 'The agreed price', to: `/deals/${m.id}/agreed-price` }, { row: m as Row, ctx }, 'more') : null,
      m && buyer && m.agreedPriceInr && !m.priceDisputed ? pageStep({ label: 'This price is not right', do: 'disputePrice', ask: [{ key: 'note', label: 'What was agreed?', input: 'textarea', required: true }] }, { row: m as Row, ctx }, 'dispute') : null,
    ]),
  }
}

// ── Papers to read
export function useViewer(p: BlockProps) {
  const ctx = ctxOf(p)
  const req = p.entity === 'documentAccessRequest' ? p.row : db.get('documentAccessRequest', s(ctx.params.requestId))
  const doc = req ? db.get('listingDocument', s(req.docId)) : p.entity === 'listingDocument' ? p.row : undefined
  const ended = req ? Boolean(req.expiresAt) && Date.parse(s(req.expiresAt)) < nowMs() : false
  const order = req ? db.get('paidServiceOrder', s(req.paidServiceOrderId)) : undefined
  const paid = !order || (['PAID', 'WAIVED'].includes(s(order.paymentBasis)) && !['REFUND_REVIEW', 'ESCALATION', 'REFUNDED', 'CANCELLED'].includes(s(order.status)))
  const open = ctx.user.isStaff ? Boolean(doc) : req?.buyerId === ctx.user.id && req?.status === 'APPROVED' && !ended && paid
  const days = req?.expiresAt ? Math.max(0, Math.ceil((Date.parse(s(req.expiresAt)) - nowMs()) / 86_400_000)) : 0
  return {
    open, title: doc ? wordOf(doc.documentType) : t('Document'), land: doc ? t(api.get('listing', s(doc.listingId))?.title ?? '') : '', why: open ? '' : t(ended ? 'Your time to read this paper has ended. Ask again if you still need it.' : 'This paper is not open for you. It opens when the payment and our check are done.'),
    mark: `${ctx.user.name} · ${ctx.user.mobile.slice(-4) || ctx.user.employeeId} · ${dateText(nowIso(), true)}`, left: open && req ? t('{n} days left to read it', { n: days }) : '', placeholder: t('Sample page. The real scan shows here.'), rule: t('View only: no download, no print. Your name is on every page.'),
  }
}

// ── Staff desks
export function useTiles(p: BlockProps) {
  const ctx = ctxOf(p)
  const own = p.tiles as { label: string; text?: string; to: string; icon: string; entity?: string; where?: Condition }[] | undefined
  if (own) return own.filter((x) => mayFollow(x.to, ctx.user.role)).map((x) => ({ id: x.to, label: t(x.label), text: t(x.text ?? ''), to: x.to, icon: x.icon, count: x.entity ? api.list(x.entity, (r) => !x.where || matches(x.where, r, ctx)).length : 0 }))
  return DESK_TILES.filter((d) => (ACCESS[d.access] as readonly string[]).includes(ctx.user.role) && mayFollow(d.to, ctx.user.role)).map((d) => ({
    id: d.id, label: t(S_DESK[d.id]?.[0] ?? d.id), text: t(S_DESK[d.id]?.[1] ?? ''), to: d.to, icon: d.icon as string,
    count: d.count ? db.all(d.count.entity).filter((r) => (d.count?.notEmpty ? Boolean(r[d.count.field]) : (d.count?.in ?? []).includes(r[d.count?.field ?? '']))).length : 0,
  })).sort((a, b) => Number(b.count > 0) - Number(a.count > 0))
}
const S_DESK: Record<string, [string, string]> = {
  employees: ['Employees', 'Add people and give them a team'], approvals: ['Approvals', 'People waiting for an Admin'], accounts: ['Customer accounts', 'Look up, suspend or restore'], agents: ['Field agents', 'Requests to join from outside'], recoveries: ['Lost numbers', 'Check the person and move the account'], audit: ['Audit log', 'Who did what and when'],
  kyc: ['ID checks', 'Sellers and brokers to approve'], listings: ['Land to verify', 'New and changed listings'], appeals: ['Appeals', 'A second look at refused land'], boundary: ['Boundaries', 'Check the plot lines'], buyerRequests: ['Buyer requests', 'Calls to make and leads to route'], docRequests: ['Document requests', 'Papers buyers asked for'], visits: ['Site visits', 'Plan, confirm and close visits'], deals: ['Deals', 'From interest to registration'],
  complaints: ['Complaints', 'Reports and cases to close'], payments: ['Payments', 'Orders, refunds and waivers'], monitoring: ['Land monitoring', 'Plans, visits and alerts'], fieldTasks: ['My field visits', 'Reports to send'], fieldChecks: ['Field checks', 'Boundaries to walk'], trust: ['Reels and clips', 'Review and publish'], brokers: ['Broker desk', 'Claims, disputes and payouts'], partners: ['Partners', 'Referrals with consent'], ai: ['AI settings', 'Limits and switches'], access: ['Access', 'Roles and requests'], find: ['Find anything', 'Search in plain words'], invite: ['Invite a person', 'Help somebody to join'],
}
/** DemandTrend: counts only, never who (Buyer Demand PD-002). */
export function useDemand(p: BlockProps) {
  const ctx = ctxOf(p)
  const pick = useSaved('demand')
  const owned = p.rows.map((d) => ({ d, l: api.get('listing', s(d.listingId)) })).filter((x): x is { d: Row; l: Row } => Boolean(x.l) && (ctx.user.isStaff || x.l?.sellerId === ctx.user.sellerId))
  const one = owned.find((x) => x.l.id === pick.listingId) ?? owned[0]
  const calc = one ? derived('demandSnapshot', one.d as never) : {}
  const bands = one ? peerBands(one.d as never) : null
  const now = one ? Number(one.d.visitCount7d ?? 0) : 0
  const prev = one ? Number(one.d.interestCountPrev7d ?? 0) : 0
  const interest = one ? interest7d(one.d as never) : 0
  const word = (b: unknown) => t({ BELOW: 'Less than similar land', SIMILAR: 'About the same as similar land', ABOVE: 'More than similar land' }[s(b)] ?? '')
  const nudge = one && calc.nudge && !(one.d.nudgeDismissed && Date.parse(s(one.d.nudgeDismissed)) > nowMs()) ? s(calc.nudge) : ''
  const fewPhotos = Boolean(one) && db.all('mediaAsset').filter((m) => m.listingId === one?.l.id && m.reviewStatus === 'APPROVED').length < 3
  return {
    empty: t('You see the interest here once your land is live.'), title: one ? t(one.l.title) : '', options: owned.map((x) => ({ value: x.l.id, label: t(x.l.title) })), picked: one?.l.id ?? '', pick: (id: string) => saveDraft('demand', { listingId: id }),
    counts: one ? [{ label: t('People who looked'), total: Number(one.d.visitCountTotal), week: now, band: bands ? word(bands.visits) : '' }, { label: t('Saved it'), total: Number(one.d.shortlistCountTotal), week: Number(one.d.shortlistCount7d), band: bands ? word(bands.shortlists) : '' }, { label: t('Asked about it or wanted to visit'), total: Number(one.d.qualifiedLeadCountTotal) + Number(one.d.visitRequestCountTotal), week: interest7d(one.d as never), band: bands ? word(bands.interest) : '' }] : [],
    trend: one ? { before: prev, now: interest, text: t(interest > prev ? 'More interest than the week before' : interest < prev ? 'Less interest than the week before' : 'The same interest as the week before') } : null,
    peers: bands ? t(bands.scope === 'TALUKA' ? 'Compared with similar land in your block' : 'Compared with similar land in your district') : t('There is not enough similar land yet to compare.'), nudge: nudge ? t(fewPhotos ? 'Few people ask about this land. It has few photos: add some from the plot, the road and the corner stones.' : 'Few people ask about this land. Look at the price of similar land near you.') : '', ready: t(calc.readinessPrompt ?? ''), fresh: one ? t('Counted until {date}', { date: dateText(one.d.lastRefreshedAt, true) }) : '',
    actions: useSteps([one && nudge ? pageStep({ label: 'Change the price', tone: fewPhotos ? 'secondary' : 'primary', to: `/seller/listings/${one.l.id}/edit` }, { ctx, row: one.l }, 'price') : null, one && nudge && fewPhotos ? pageStep({ label: 'Add photos', tone: 'primary', to: `/seller/listings/${one.l.id}/edit` }, { ctx, row: one.l }, 'photos') : null, one && nudge ? pageStep({ label: 'Hide for 7 days', do: 'hideNudge' }, { ctx, row: one.d }, 'hide') : null]),
  }
}

export function useNotices(p: BlockProps) {
  const ctx = ctxOf(p)
  const mine = p.rows.filter((n) => (n.recipientAccountId && n.recipientAccountId === ctx.user.id) || (n.recipientRole && n.recipientRole === ctx.user.role && ctx.user.isStaff) || (n.recipientBrokerId && n.recipientBrokerId === ctx.user.brokerId) || (n.recipientSellerId && n.recipientSellerId === ctx.user.sellerId)).sort((a, b) => s(b.createdAt).localeCompare(s(a.createdAt)))
  return {
    title: t(p.title ?? ''), empty: t('No messages yet. We write here when something changes.'), unread: mine.filter((n) => !n.read).length,
    items: mine.slice(0, Number(p.max ?? 50)).map((n) => ({ id: n.id, title: t(n.title), text: t(n.body), when: dateText(n.createdAt, true), read: Boolean(n.read), to: n.link && mayFollow(s(n.link), ctx.user.role) ? s(n.link) : '', open: () => { if (!n.read) runHandler('readNotice', { values: {}, ctx, row: n }); if (n.link && mayFollow(s(n.link), ctx.user.role)) nav.go(s(n.link)) } })),
    readAll: mine.some((n) => !n.read) ? () => { for (const n of mine.filter((x) => !x.read)) runHandler('readNotice', { values: {}, ctx, row: n }) } : null,
  }
}
export const unreadFor = (ctx: Ctx): number => db.all('notification').filter((n) => !n.read && ((n.recipientAccountId && n.recipientAccountId === ctx.user.id) || (ctx.user.isStaff && n.recipientRole === ctx.user.role) || (n.recipientBrokerId && n.recipientBrokerId === ctx.user.brokerId) || (n.recipientSellerId && n.recipientSellerId === ctx.user.sellerId))).length

export function useProfileMenu(p: BlockProps) {
  const ctx = ctxOf(p)
  const { setDark, dark } = useSession()
  const acc = db.get('account', ctx.user.id)
  const journeys = (acc?.journeys as string[] | undefined) ?? []
  const links = [['My visits', '/buyer/visits', 'pin'], ['My document requests', '/buyer/document-requests', 'doc'], ['My payments', '/buyer/payments', 'grid'], ['My deals', '/buyer/deals', 'check'], ['My land', '/seller', 'sell'], ['My broker work', '/broker/work', 'user'], ['Change my number', '/account/phone', 'phone'], ['Delete my account', '/account/delete', 'close']]
  return {
    name: ctx.user.name, number: ctx.user.mobile ? `+91 •••••• ${ctx.user.mobile.slice(-4)}` : '', role: ctx.user.isStaff ? wordOf(ctx.user.role) : journeys.map(wordOf).join(' · '),
    links: links.filter(([, to]) => mayFollow(to, ctx.user.role) && (ctx.user.isStaff ? to === '/staff/personal-number' : true)).map(([label, to, icon]) => ({ label: t(label), to, icon })),
    add: ctx.user.isStaff ? [] : (['SELLER', 'BROKER'].some((j) => !journeys.includes(j)) ? [{ label: t('Also sell land or work as a broker'), run: () => nav.go('/account/journeys') }] : []).concat(ctx.user.live ? [] : [{ label: t('Demo: I sign in on another phone'), run: () => { const o = runHandler('otherDevice', { values: {}, ctx }); if (o.ok && o.to) nav.go(o.to) } }]),
    change: journeys.length > 1 ? () => nav.go('/continue-as') : null, languages: LANGUAGES.map((l) => ({ value: l.value, label: l.label })), language: getLanguage(), setLanguage: (v: string) => { setLanguage(v); if (acc) api.update('account', acc.id, { language: v }) },
    dark, toggleDark: () => setDark(!dark), signOut: () => { const o = runHandler('signOut', { values: {}, ctx }); if (o.ok) nav.go(o.to ?? '/') },
  }
}
export function useMatrix() {
  const roles = db.all('role').filter((r) => r.kind !== 'CUSTOMER')
  const grants = db.all('rolePermission')
  const areas = Object.keys(ACCESS).filter((k) => !['public', 'guests', 'account', 'buyer', 'seller', 'broker', 'lister'].includes(k)) as (keyof typeof ACCESS)[]
  const name = (k: string) => t({ adminOverview: 'Operations desk', support: 'Support', verification: 'Land checks', kyc: 'ID checks', boundary: 'Boundaries', documents: 'Documents', crm: 'Buyer requests', siteVisits: 'Site visits', bookings: 'Deals', complaints: 'Complaints', payments: 'Payments', partners: 'Partners', monitoring: 'Land monitoring', trust: 'Reels and clips', brokers: 'Brokers', ai: 'AI hints', access: 'Access', fieldAssist: 'Field visits', accounts: 'Customer accounts', fieldChecks: 'Field checks', aiAdmin: 'AI settings', invite: 'Invitations', settings: 'Settings', finance: 'Finance work' }[k] ?? k)
  const keys = [...new Set(roles.map((r) => s(r.roleKey)))].filter((k) => areas.some((a) => (ACCESS[a] as readonly string[]).includes(k)))
  return {
    roles: keys.map((k) => ({ key: k, label: wordOf(k) })), rows: areas.map((a) => ({ key: a as string, label: name(a), may: keys.map((k) => (ACCESS[a] as readonly string[]).includes(k)) })),
    rights: db.all('permission').map((x) => ({ id: x.id, name: t(x.description || x.permissionKey), strong: x.sensitivity === 'SENSITIVE', roles: grants.filter((g) => g.permissionId === x.id).map((g) => t(db.get('role', s(g.roleId))?.label ?? '')).join(', ') || t('Nobody by default') })),
  }
}
export function useAi(p: BlockProps) {
  const ctx = ctxOf(p)
  const rows = p.entity === 'aiSuggestion' ? p.rows : api.list('aiSuggestion', (a) => a.listingId === ctx.params.id)
  const hiddenNow = (a: Row) => a.state === 'SUPPRESSED' || a.state === 'DISCARDED' || db.all('aiSuppression').some((x) => !x.liftedAt && (x.suggestionId === a.id || (!x.suggestionId && (!x.surface || x.surface === a.surface) && (x.suggestionType ? x.suggestionType === a.suggestionType : Boolean(x.surface)))))
  const items = rows.filter((a) => !hiddenNow(a)).map((a) => {
    const steps = recordSteps('aiSuggestion', a, ctx).map((x) => ({ ...x, key: `${a.id}:${x.key}` }))
    const sources = db.all('aiSignal').filter((g) => g.suggestionId === a.id)
    return { id: a.id, kind: wordOf(a.suggestionType), text: t(a.content), label: valueText('aiSuggestion', 'assistLabel', a), state: statusOf('aiSuggestion', a), land: t(api.get('listing', s(a.listingId))?.title ?? ''), sources: t('{n} different sources', { n: s(a.distinctSourceFamilies) }), evidence: sources.map((g) => `${wordOf(g.sourceKind)}: ${wordOf(g.verdict)}`), answer: a.reviewerAction ? t('Your team answered: {answer}', { answer: wordOf(a.reviewerAction) }) : '', steps, to: p.to ? linkFrom(s(p.to), a, ctx) : '' }
  })
  // Reading a hint is kept, so a later decision can say what the person had seen (AI Assist FR-007).
  const unread = p.seen && ctx.user.employeeId ? items.map((i) => i.id).filter((id) => !db.all('aiSuggestionView').some((v) => v.suggestionId === id && v.userId === ctx.user.employeeId)).join(' ') : ''
  useEffect(() => { for (const suggestionId of unread.split(' ').filter(Boolean)) api.create('aiSuggestionView', { suggestionId, userId: ctx.user.employeeId, firstViewedAt: new Date(nowMs()).toISOString() }) }, [unread, ctx.user.employeeId])
  return { title: t(p.title ?? 'AI hints'), rule: t('A hint is only help. A person decides, and no hint changes the land by itself.'), empty: t('No hints for this land.'), items, actions: useSteps(items.flatMap((i) => i.steps)) }
}
export type Check = { key: string; label: string; state: 'ok' | 'warn' | 'bad'; text: string; to: string }
/** ReviewChecklist: everything a verifier needs before deciding, and what blocks going live (Listing Verification FR-003). */
export function useChecklist(p: BlockProps) {
  const ctx = ctxOf(p)
  const l = p.row ?? api.get('listing', s(ctx.params.id))
  if (!l) return { title: '', checks: [] as Check[], blocked: [] as string[], before: [] as string[] }
  const seller = db.get('seller', s(l.sellerId))
  const docs = db.all('listingDocument').filter((d) => d.listingId === l.id)
  const ror = docs.find((d) => d.documentType === 'ROR')
  const b = db.all('boundaryGeometry').find((x) => x.listingId === l.id)
  const crossing = [...((b?.overlapListingIds as string[] | undefined) ?? []), ...db.all('boundaryOverlapFlag').filter((x) => x.sourceListingId === l.id).map((x) => s(x.overlappingListingId)), ...db.all('boundaryOverlapFlag').filter((x) => x.overlappingListingId === l.id).map((x) => s(x.sourceListingId))].map((id) => api.get('listing', id)).filter((x): x is Row => Boolean(x))
  const refs = s(l.plotRefs).trim().toLowerCase()
  const same = db.all('listing').filter((x) => x.id !== l.id && refs && s(x.plotRefs).trim().toLowerCase() === refs)
  const cases = db.all('complaint').filter((c) => c.listingId === l.id && c.status !== 'CLOSED')
  const photos = db.all('mediaAsset').filter((m) => m.listingId === l.id)
  const declared = db.all('verificationNextAction').some((a) => a.listingId === l.id && a.decision === 'DISPUTE' && a.status === 'OPEN')
  const old = valuesBefore(l as EntityRecord)
  const to = (link: string) => (mayFollow(link, ctx.user.role) ? link : '')
  const checks: Check[] = [
    { key: 'kyc', label: t('Owner’s identity'), state: seller?.kycStatus === 'KYC_APPROVED' || !seller ? 'ok' : 'bad', text: seller ? valueText('seller', 'kycStatus', seller as Row) : t('Listed by a broker'), to: seller ? to(`/admin/kyc/${seller.id}`) : '' },
    { key: 'ror', label: t('ROR paper'), state: ror?.reviewStatus === 'APPROVED' ? 'ok' : ror ? 'warn' : 'bad', text: ror ? wordOf(ror.reviewStatus) : t('Not uploaded'), to: ror ? to(`/admin/documents/${ror.id}`) : '' },
    { key: 'plot', label: t('Plot number'), state: refs ? 'ok' : 'warn', text: s(l.plotRefs) || t('Not given'), to: '' },
    { key: 'map', label: t('Boundary'), state: b?.mismatchSeverity === 'MAJOR' ? 'bad' : b?.displayApproved ? 'ok' : 'warn', text: b ? [valueText('boundaryGeometry', 'confidenceLevel', b as Row), b.mismatchSeverity && b.mismatchSeverity !== 'NONE' ? t('Does not match the paper: {how}', { how: wordOf(b.mismatchSeverity) }) : '', t(b.verifierNote ?? '')].filter(Boolean).join('. ') : t('Not drawn'), to: to(b ? `/admin/boundary/${b.id}` : '/admin/boundary') },
    { key: 'overlap', label: t('Overlap with other land'), state: b?.overlapFlag ? 'bad' : 'ok', text: b?.overlapFlag ? crossing.length ? t('The line crosses {land}', { land: crossing.map((x) => t(x.title)).join(', ') }) : t('The line crosses another plot') : t('None found'), to: crossing[0] ? to(`/admin/verification/${crossing[0].id}`) : '' },
    { key: 'same', label: t('Listed twice'), state: same.length ? 'bad' : 'ok', text: same.length ? same.map((x) => s(x.listingId || x.id)).join(', ') : t('No other listing of this plot'), to: '' },
    { key: 'dispute', label: t('Dispute'), state: declared ? 'bad' : cases.length ? 'warn' : 'ok', text: declared ? t('The owner says there is a dispute') : cases.length ? t('{n} open complaints', { n: cases.length }) : t('None known'), to: '' },
    { key: 'photos', label: t('Photos'), state: photos.some((m) => m.reviewStatus === 'APPROVED') ? 'ok' : 'warn', text: t('{n} photos, {ok} approved', { n: photos.length, ok: photos.filter((m) => m.reviewStatus === 'APPROVED').length }), to: '' },
    { key: 'risk', label: t('High risk'), state: l.highRisk ? 'warn' : 'ok', text: t(l.highRisk ? 'A second person must agree' : 'No'), to: '' },
  ]
  const before = old ? Object.entries(old).map(([k, v]) => `${valueLabel(k)}: ${valueText('listing', k, { id: '', [k]: v })} → ${valueText('listing', k, l)}`) : []
  return { title: t(p.title ?? 'Before you decide'), checks, blocked: checks.filter((c) => c.state === 'bad').map((c) => c.label), before }
}
const valueLabel = (key: string) => fieldsFor('listing', [key])[0].label
/** MatchList: at most ten plots for one buyer. Why each fits is said in words (CRM FR-007). */
export function useMatches(p: BlockProps) {
  const ctx = ctxOf(p)
  const pick = useSaved('match')
  const needs = api.list('buyerRequirement')
  const req = needs.find((r) => r.id === pick.requirementId) ?? needs[0]
  const [message, setMessage] = useState('')
  const marked = (req?.matchedListingIds as string[] | undefined) ?? []
  return {
    options: needs.map((r) => ({ value: r.id, label: `${s(db.get('buyerLead', s(r.leadId))?.name)} · ${valueText('buyerRequirement', 'preferredDistrict', r)}` })), picked: req?.id ?? '', pick: (id: string) => { saveDraft('match', { requirementId: id }); setMessage('') }, message,
    wish: req ? [['Purpose', 'landPurpose'], ['Budget from', 'budgetMin'], ['Budget up to', 'budgetMax'], ['District', 'preferredDistrict'], ['When', 'timeline']].map(([label, k]) => ({ label: t(label), value: valueText('buyerRequirement', k, req) })) : [],
    items: req ? matchListings(req as never).slice(0, 10).map((l) => ({ card: cardOf(l as Row, ctx), marked: marked.includes(l.id), why: [l.district === req.preferredDistrict ? t('the district asked for') : t('a district the buyer also accepts'), !l.askingPriceInr ? t('price on request') : Number(l.askingPriceInr) <= Number(req.budgetMax || Infinity) ? t('inside the budget') : t('a little over the budget')].join(', '), mark: () => { const o = runHandler('saveMatch', { values: { requirementId: req.id, listingId: l.id }, ctx }); setMessage(o.ok ? t(o.message ?? '') : o.errors.map((e) => t(e)).join(' ')) } })) : [],
    empty: t(needs.length ? 'No live land fits this wish now.' : 'No buyer wishes are saved yet. Add one from a buyer request.'),
  }
}
const SHARED = ['name', 'mobile', 'district', 'need']
/** ConsentDetails: the customer before a hand-off, or the partner who opened the packet. */
export function useConsent(p: BlockProps) {
  const ctx = ctxOf(p)
  const partnerSide = p.partner === true
  const packet = partnerSide ? db.get('handoffPacket', s(ctx.params.id)) : undefined
  const gate = useSaved(`handoff:${s(ctx.params.id)}`)
  const r = partnerSide ? db.get('partnerReferral', s(packet?.referralId)) : api.get('partnerReferral', s(ctx.params.referralId))
  const partner = db.get('partner', s(r?.partnerId))
  const given = db.all('referralConsent').find((c) => c.referralId === r?.id && c.decision === 'GRANTED' && !c.withdrawnAt)
  const rule = db.all('documentSharingRule').find((x) => x.referralType === r?.referralType && x.status === 'APPROVED')
  const allowed = (given?.fieldsShared as string[] | undefined) ?? (rule?.allowedFields as string[] | undefined)
  const keys = Array.isArray(allowed) && allowed.length ? allowed : SHARED
  const person = db.get('account', s(r?.customerUserId))
  const value: Record<string, string> = { name: s(person?.name), mobile: s(person?.mobile), district: t(db.get('geography', s(db.get('listing', s(r?.listingId))?.district))?.name ?? ''), need: wordOf(r?.referralType) }
  const asked = r?.status === 'CONSENT_REQUESTED'
  const mine = Boolean(r) && r?.customerUserId === ctx.user.id
  // Nobody can say yes to a question that is a month old, and a changed name or number is pointed out.
  const askedAt = db.all('auditLog').find((a) => a.action === 'partnerReferral.request_consent' && a.targetId === r?.id && a.result === 'ALLOWED')?.createdAt
  const tooOld = asked && Boolean(askedAt) && nowMs() - Date.parse(s(askedAt)) > 30 * 86_400_000
  const changed = asked && Boolean(askedAt) && db.all('auditLog').some((a) => a.action === 'account.update' && a.targetId === r?.customerUserId && s(a.createdAt) > s(askedAt) && /\b(name|mobile)\b/.test(s(a.detail)))
  const until = partnerSide ? s(packet?.expiresAt) : s(given?.expiresAt) || new Date(nowMs() + 30 * 86_400_000).toISOString()
  const answer = (v: string) => ({ do: 'answerConsent', set: { answer: v, shareProfileId: s(rule?.id), fields: keys } })
  return {
    part: s(p.part), hidden: !r || (partnerSide && (!gate.open || Boolean(packet?.revokedAt) || Date.parse(s(packet?.expiresAt)) < nowMs())), title: t(partnerSide ? 'What the customer shares with you' : 'What we would share'), to: partner ? t(partner.legalName) : t('a partner'), why: t(r?.reason ?? ''), until: dateText(until),
    fields: keys.map((k) => ({ label: wordOf(k), value: value[k] || '—' })), state: partnerSide ? (gate.done ? t('You have confirmed this.') : '') : tooOld ? t('This question is more than 30 days old. We ask you again if it is still needed.') : changed ? t('Your name or number has changed since we asked. Below is what we would share now.') : given && !asked ? t('You said yes.') : r && !asked ? t('Nothing is asked from you here now.') : '', note: t(partnerSide ? 'Use these details only for this need. BhoomiPe records every opening.' : 'You can say no. You can also take a yes back later.'),
    actions: useSteps(partnerSide ? [packet && !gate.done ? pageStep({ label: 'I have the details', tone: 'primary', do: 'acknowledgeHandoff' }, { row: packet as Row, ctx }, 'ok') : null] : [
      r && mine && asked && !tooOld ? pageStep({ label: 'Yes, share these details', tone: 'primary', ...answer('GRANTED') }, { row: r as Row, ctx }, 'yes') : null, r && mine && asked && !tooOld ? pageStep({ label: 'No, do not share', ...answer('DECLINED') }, { row: r as Row, ctx }, 'no') : null,
      r && mine && given && ['CONSENT_GRANTED', 'HANDED_OFF', 'IN_PROGRESS'].includes(s(r.status)) ? pageStep({ label: 'Take my yes back', tone: 'danger', do: 'withdrawConsent', confirm: 'Nothing more will be shared. Take your yes back?' }, { row: r as Row, ctx }, 'undo') : null,
    ]),
  }
}

// ── Find in plain words
type Chip = { key: string; label: string; test: (r: Row) => boolean }
const KIND_WORDS: [RegExp, string][] = [[/complain|report|problem|shikayat/i, 'complaint'], [/visit|dekh/i, 'siteVisit'], [/buyer|lead|request|call/i, 'buyerLead'], [/land|plot|listing|farm|zameen|jami/i, 'listing']]
const TYPE_WORDS: [RegExp, string][] = [[/farmhouse/i, 'FARMHOUSE_LAND'], [/farm|agri|paddy/i, 'AGRICULTURAL_LAND'], [/house|residential|home/i, 'RESIDENTIAL_PLOT'], [/shop|commercial/i, 'COMMERCIAL_PLOT'], [/factory|industr/i, 'INDUSTRIAL_LAND'], [/mixed/i, 'MIXED_USE_LAND']]
const DAY_WORDS: [RegExp, number, number, string][] = [[/\btoday\b|\baaj\b/i, 0, 1, 'today'], [/\btomorrow\b/i, 1, 2, 'tomorrow'], [/\byesterday\b/i, -1, 0, 'yesterday'], [/this week/i, -6, 7, 'this week'], [/last week/i, -14, -6, 'last week'], [/this month/i, -30, 30, 'this month']]
/** Reads a question with plain rules: a kind, a place, a land type, money and a state. It only finds. */
export function readQuestion(q: string): { entity: string; chips: Chip[] } {
  const entity = KIND_WORDS.find(([re]) => re.test(q))?.[1] ?? 'listing'
  const land = (r: Row) => (entity === 'listing' ? r : api.get('listing', s(r.listingId)))
  const chips: Chip[] = []
  const place = api.list('geography').find((g) => q.toLowerCase().includes(s(g.name).toLowerCase()))
  if (place) chips.push({ key: 'place', label: t(place.name), test: (r) => { const l = land(r); return Boolean(l) && ([l?.district, l?.taluka, l?.village].includes(place.id) || s(l?.locationText).toLowerCase().includes(s(place.name).toLowerCase())) } })
  const type = TYPE_WORDS.find(([re]) => re.test(q))?.[1]
  if (type) chips.push({ key: 'type', label: wordOf(type), test: (r) => land(r)?.propertyType === type })
  const money = q.match(/(under|below|less than|upto|up to|over|above|more than)\s*(?:rs\.?|₹|inr)?\s*([\d.]+)\s*(lakh|lac|crore|cr)?/i)
  if (money) { const n = Number(money[2]) * ({ lakh: 1e5, lac: 1e5, crore: 1e7, cr: 1e7 }[s(money[3]).toLowerCase()] ?? 1); const up = /under|below|less|up/i.test(money[1]); chips.push({ key: 'money', label: `${t(up ? 'up to' : 'over')} ₹${n.toLocaleString('en-IN')}`, test: (r) => { const v = Number(land(r)?.askingPriceInr); return Boolean(v) && (up ? v <= n : v >= n) } }) }
  const days = DAY_WORDS.find(([re]) => re.test(q))
  if (days) { const from = new Date(nowMs()); from.setHours(0, 0, 0, 0); const start = from.getTime() + days[1] * 86_400_000; const end = from.getTime() + days[2] * 86_400_000; chips.push({ key: 'when', label: t(days[3]), test: (r) => { const at = Date.parse(s(entity === 'siteVisit' ? r.scheduledAt || r.requestedSlotAt : r.createdAt || r.submittedAt)); return at >= start && at < end } }) }
  const field = metaOf(entity).statusField ?? 'status'
  const named = [...new Set(api.list(entity).map((r) => s(r[field])))].find((v) => v && v !== 'OPEN' && (q.toLowerCase().includes(v.toLowerCase().replace(/_/g, ' ')) || q.toLowerCase().includes(wordOf(v).toLowerCase())))
  if (named) chips.push({ key: 'state', label: wordOf(named), test: (r) => r[field] === named })
  const open = !named && /\b(open|waiting|pending|new)\b/i.test(q)
  const state = { complaint: ['OPEN', 'PENDING_ACTION', 'ESCALATED', 'REOPENED'], siteVisit: ['REQUESTED', 'PENDING_READINESS', 'SCHEDULED'], buyerLead: ['ROUTED', 'ROUTING_FAILED'], listing: ['SUBMITTED', 'UNDER_REVIEW', 'PENDING_INFO'] }[entity] ?? []
  if (open) chips.push({ key: 'open', label: t('still open'), test: (r) => state.includes(s(r.status)) })
  return { entity, chips }
}
/** What can be taken over from a question into the wish of a buyer. */
function wishOf(q: string): Values {
  const place = api.list('geography').find((g) => q.toLowerCase().includes(s(g.name).toLowerCase()))
  const district = place && place.parentId && !api.list('listing').some((l) => l.district === place.id) ? s(place.parentId) : s(place?.id)
  const money = q.match(/(?:under|below|less than|upto|up to)\s*(?:rs\.?|₹|inr)?\s*([\d.]+)\s*(lakh|lac|crore|cr)?/i)
  const many = { lakh: 1e5, lac: 1e5, crore: 1e7, cr: 1e7 }[s(money?.[2]).toLowerCase()] ?? 1
  return { preferredDistrict: district, budgetMax: money ? String(Number(money[1]) * many) : '', landPurpose: /farm|agri|खेत/i.test(q) ? 'AGRICULTURAL' : '' }
}
const ENTITY_NAME: Record<string, string> = { listing: 'Land', buyerLead: 'Buyer requests', siteVisit: 'Site visits', complaint: 'Complaints' }
const ENTITY_LINK: Record<string, string> = { listing: '/admin/verification/{id}', buyerLead: '/admin/buyer-requests/{id}', siteVisit: '/admin/site-visits/{id}', complaint: '/admin/complaints/{id}' }
export function useAsk(p: BlockProps) {
  const ctx = ctxOf(p)
  const [q, setQ] = useState('')
  const [asked, setAsked] = useState('')
  const [off, setOff] = useState<string[]>([])
  const { entity, chips } = readQuestion(asked)
  const on = chips.filter((c) => !off.includes(c.key))
  const words = asked.toLowerCase().split(/\s+/).filter((w) => w.length > 2)
  const found = !asked ? [] : api.list(entity).filter((r) => (on.length ? on.every((c) => c.test(r)) : words.some((w) => [titleOf(entity, r), r.id, s(r.ticketNo), s(r.listingId), s(r.mobile)].join(' ').toLowerCase().includes(w))))
  const link = (r: Row) => { const to = linkFrom(ENTITY_LINK[entity], r, ctx); return mayFollow(to, ctx.user.role) ? to : entity === 'listing' && r.status === 'VERIFIED' ? `/listings/${r.id}` : '' }
  const ask = (text: string) => { setQ(text); setAsked(text.trim()); setOff([]); if (text.trim()) saveDraft('wish', wishOf(text)) }
  return { q, setQ, ask: () => ask(q), examples: ['Farm land in Khordha under 50 lakh', 'Open complaints in Puri', 'Visits still open'].map((e) => ({ label: t(e), run: () => ask(e) })), kind: asked ? t(ENTITY_NAME[entity]) : '', chips: on.map((c) => ({ label: c.label, remove: () => setOff((x) => [...x, c.key]) })), count: asked ? t('{n} found', { n: found.length }) : '', items: found.slice(0, 20).map((r) => ({ id: r.id, title: titleOf(entity, r), status: statusOf(entity, r), to: link(r) })), note: t(asked && !chips.length && !found.length ? 'We did not understand that. Say a little more: what do you look for, in which place, and for when?' : 'It only finds. It never changes anything.') }
}
export function useSwitch(p: BlockProps) {
  const ctx = ctxOf(p)
  const acc = db.get('account', ctx.user.id)
  const words: Record<string, [string, string, string]> = { BUYER: ['Buy land', 'Search, save and ask about land', 'home'], SELLER: ['Sell my land', 'Your listings, papers and interest', 'sell'], BROKER: ['Work as a broker', 'Your leads, claims and shares', 'user'] }
  const only = p.only as string[] | undefined
  return { name: ctx.user.name, items: ((acc?.journeys as string[] | undefined) ?? ['BUYER']).filter((j) => !only || only.includes(j)).map((j) => ({ key: j, label: t(words[j]?.[0] ?? j), text: [t(words[j]?.[1] ?? ''), p.rows.length ? (p.entity === 'savedListing' ? t('{n} saved', { n: p.rows.length }) : t('{n} listings', { n: p.rows.length })) : ''].filter(Boolean).join(' · '), icon: words[j]?.[2] ?? 'user', on: ctx.user.role === j, run: () => { const o = runHandler('continueAs', { values: { journey: j }, ctx }); if (o.ok && o.to) nav.go(o.to) } })) }
}
export function useDevices(p: BlockProps) {
  const ctx = ctxOf(p)
  const rows = p.rows.slice(0, 4)
  return { title: t(p.title ?? 'The same desk on a phone and on a computer'), phone: t('Phone'), desktop: t('Computer'), heads: [t('Visit'), t('When'), t('State')], rows: rows.map((r) => ({ id: r.id, title: titleOf(s(p.entity), r), when: dateText(r.scheduledAt || r.requestedSlotAt, true), status: statusOf(s(p.entity), r), to: linkFrom('/admin/site-visits/{id}', r, ctx) })) }
}
