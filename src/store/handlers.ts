/**
 * store/handlers.ts — every function a page file can name in `do`. A page says what to call; what it does is here,
 * once for web, phone and desktop. `inOneStep` makes several saves happen together or not at all.
 */
import { LISTING_DRAFT, missingInDraft, recordOfDraft, type DraftPhoto } from './land'
import { TERMS_VERSION } from '../data/account'
import { nowIso, nowMs } from '../lib/clock'
import { device } from '../lib/device'
import { setLanguage } from '../lib/i18n'
import type { EntityRecord } from '../lib/entity'
import { clearDraft, draftNow, sendOtp, updateDraft } from './onboarding'
import { persist } from '../lib/persist'
import { draftOf, dropDraft, holdOpen, saveDraft } from './draft'
import { currentActor, currentPersona, returnPath, setReturnTo, signInAgent, signInLive, signInPersona, signOut, takeReturnTo } from './session'
import { db, inOneStep, nothingLost, type WriteResult } from './store'
import { auth } from '../config/auth'
import { liveGoogle, liveGoogleOn, liveOn, livePassword, liveSend } from './live-sign-in'
import type { EntityKey } from './registry'
import * as flow from './workflows'
import type { Ctx, Outcome, Row, Values } from '../view/types'

export type Call = { values: Values; ctx: Ctx; row?: Row; entity?: string }
type Handler = (c: Call) => Outcome
const no = (...errors: string[]): Outcome => ({ ok: false, errors, fieldErrors: {} })
const out = (r: WriteResult, more: { to?: string; message?: string } = {}): Outcome => (r.ok ? { ok: true, id: r.record.id, ...more } : { ok: false, errors: r.errors, fieldErrors: r.fieldErrors })
const s = (v: unknown): string => (v == null ? '' : String(v))
const list = (v: unknown): string[] => (Array.isArray(v) ? v.map(String) : [])
const me = () => currentPersona()
const mobileOf = (v: unknown) => s(v).replace(/\D/g, '').slice(-10)

/** A broker whose profile is closed or under question may look, but not work (Broker Onboarding BR-002). */
export const brokerClosed = (b: Row | EntityRecord | undefined): string => (!b ? 'You have no broker profile yet.' : ['SUSPENDED', 'KYC_REJECTED', 'DUPLICATE_REVIEW'].includes(s(b.status)) ? 'Your broker profile is not open for work now. See your broker page for the reason.' : '')

/** Where a person lands after the code is right: blocked account, new terms, number check, several journeys, then back to what they did. */
export function afterSignIn(accountId: string): string {
  const acc = db.get('account', accountId)
  if (!acc) return '/signup/name'
  if (acc.status === 'SUSPENDED') return '/signed-out/suspended'
  if (acc.status === 'INVITATION_PENDING') db.transition('account', acc.id, 'confirm_invitation', {}, { role: 'SYSTEM', label: 'System' })
  const journeys = list(acc.journeys)
  const role = journeys.includes('SELLER') ? 'SELLER' : journeys.includes('BROKER') ? 'BROKER' : 'BUYER'
  signInLive(accountId, role)
  updateDraft({ name: s(acc.name) })
  if (acc.termsVersion !== TERMS_VERSION) return '/terms/updated'
  return nextStop(accountId)
}
function nextStop(accountId: string): string {
  const acc = db.get('account', accountId)
  const journeys = list(acc?.journeys)
  const months = Number(db.all('appSetting')[0]?.reverifyMonths ?? 12)
  const idle = Date.parse(s(acc?.lastActiveAt))
  if (journeys.some((j) => j !== 'BUYER') && !Number.isNaN(idle) && nowMs() - idle > months * 30.4 * 86_400_000) return '/reverify'
  if (acc) db.update('account', acc.id, { lastActiveAt: nowIso() }, currentActor())
  return journeys.length > 1 && !returnPath() ? '/continue-as' : takeReturnTo() || '/dashboard'
}
const HOME: Record<string, string> = { BUYER: '/', SELLER: '/seller', BROKER: '/broker/work' }

function request(v: Values, c: Call): WriteResult {
  const p = me()
  const acc = db.get('account', p.accountId)
  return flow.submitHubRequest({
    actionType: s(v.actionType), listingId: s(v.listingId), buyerAccountId: p.employeeId ? s(v.buyerAccountId) : p.accountId, name: s(v.name || acc?.name), mobile: mobileOf(v.mobile || acc?.mobile),
    budget: v.budget ? Number(v.budget) : null, timeline: s(v.timeline), question: s(v.question), consent: v.consent === true, docId: s(v.docId) || undefined,
    visitSlotAt: s(v.visitSlotAt) || undefined, source: s(v.source) || undefined, adminNote: s(v.adminNote), sessionId: c.ctx.user.sessionId, mobileConfirmed: v.mobileConfirmed === true || Boolean(p.accountId),
  }, currentActor())
}

export const HANDLERS: Record<string, Handler> = {
  // Any entity
  create: ({ values, entity }) => out(db.create(entity as EntityKey, values, currentActor()), { message: 'Saved.' }),
  update: ({ values, entity, row }) => (row ? out(db.update(entity as EntityKey, row.id, values, currentActor()), { message: 'Saved.' }) : no('Record not found')),
  track: ({ values, row }) => (db.track(s(values.event), { ...values, entityId: row?.id }, me().role), { ok: true }),

  // Buying
  sendRequest: (c) => {
    const r = request({ ...c.values, listingId: c.values.listingId ?? c.row?.id ?? c.ctx.params.id }, c)
    if (!r.ok || !c.ctx.user.isGuest) return out(r, { message: 'Request sent.' })
    saveDraft('ask', { done: '', listingId: s(r.record.listingId), leadId: r.record.id, mobile: mobileOf(c.values.mobile) })
    sendOtp(mobileOf(c.values.mobile))
    return { ok: true, message: 'Request sent. Our team will call you within 2 hours during business hours.' }
  },
  /** A guest proves the number with a code; they may skip it (Buyer Request Hub). */
  confirmNumber: () => {
    const d = draftOf('ask')
    const r = db.update('buyerLead', s(d.leadId), { mobileConfirmed: true }, currentActor())
    if (!r.ok) return out(r)
    dropDraft('ask')
    saveDraft('ask', { done: d.listingId })
    return { ok: true, to: `/listings/${s(d.listingId)}` }
  },
  signInFirst: ({ ctx }) => (setReturnTo(ctx.page.route.replace(/:(\w+)/g, (_, k: string) => s(ctx.params[k]))), { ok: true, to: '/signup/language' }),
  leaveNumber: ({ values, ctx }) => out(db.create('interestLead', { locationQuery: s(values.locationQuery) || s(draftOf('filters').place) || 'Any place', mobile: mobileOf(values.mobile), sessionId: ctx.user.sessionId }, currentActor()), { message: 'Thanks — we will contact you when matching land is verified.' }),
  toggleSave: ({ values, row, ctx }) => {
    const turn = () => flow.toggleSave(s(values.listingId ?? row?.id), ctx.user.id, ctx.user.sessionId, currentActor())
    const r = turn()
    if (!r.ok) return out(r)
    const message = r.record.deletedAt ? 'Removed from your saved land.' : 'Saved. You find it under Saved.'
    // A phone with full storage cannot keep it: say so, and do not show it as saved.
    return { ok: true, later: persist.kept().then((kept): Outcome => (kept ? { ok: true, message } : (turn(), no('It could not be saved. Please try again.')))) }
  },
  report: ({ values, row, ctx }) => {
    const r = flow.reportListingIssue(s(values.listingId ?? row?.id ?? ctx.params.id), ctx.user.id, s(values.reason), s(values.details), currentActor(), ctx.user.sessionId)
    // On a shared link the words of the broker are looked at too (Marketing Assets PD-010).
    const share = db.get('brokerShareEvent', s(ctx.params.shareId))
    if (r.ok && share?.personalMessage && ['SENT', 'APPROVED'].includes(s(share.messageStatus))) {
      const told = db.transition('brokerShareEvent', share.id, 'report_message', {}, { ...currentActor(), role: 'BUYER' })
      if (!told.ok) return out(told)
    }
    return out(r, { message: r.ok ? `Thank you. Ticket ${s(r.record.ticketNo)} was created and a support owner will review it.` : undefined })
  },
  notifyDocument: ({ values, ctx }) => out(flow.notifyMeForDocument(s(values.docId), s(values.listingId), ctx.user.id, ctx.user.sessionId, currentActor()), { message: 'We will tell you when it is available.' }),
  changeVisit: ({ values, row }) => out(db.create('siteVisitChangeRequest', { visitId: row?.id, kind: s(values.kind), preferredSlot: s(values.preferredSlot), reason: s(values.reason), status: 'OPEN' }, currentActor()), { message: 'Request sent. Support will call you.' }),
  saveFinancing: ({ values: all, row }) => {
    const papers = Object.entries(all).filter(([k, v]) => k.startsWith('paper_') && v).map(([k, v]) => [k.slice(6), s(v)])
    const values: Values = { ...Object.fromEntries(Object.entries(all).filter(([k]) => !k.startsWith('paper_'))), ...(papers.length ? { checklistHave: papers.filter(([, v]) => v === 'HAVE').map(([k]) => k), checklist: JSON.stringify(Object.fromEntries(papers)) } : {}) }
    return out(row ? db.update('financingNeed', row.id, values, currentActor()) : db.create('financingNeed', { ...values, status: 'PENDING_SUPPORT_CALL', handoffCandidate: false, supportNote: '' }, currentActor()), { message: 'Saved. Support calls you about it.' })
  },
  recordPrice: ({ values, row, ctx }) => (row && !sellsIt(row, ctx) ? no('Only the owner or the broker of this land records the price.') : row ? out(flow.recordAgreedPrice(row as EntityRecord, Number(values.agreedPriceInr), s(values.agreedOn), ctx.user.id || ctx.user.employeeId, currentActor()), { message: 'The price is recorded. The buyer can see it.' }) : no('Record not found')),
  disputePrice: ({ values, row }) => (row ? out(flow.disputeAgreedPrice(row as EntityRecord, s(values.note), currentActor()), { message: 'Support checks the price before the deal moves on.' }) : no('Record not found')),
  requestMonitoring: ({ values, ctx }) => out(flow.requestMonitoring(s(values.listingId), ctx.user.id, currentActor(), s(values.planId), values.scopeAccepted === true), { message: 'Request received. Our team will confirm the area and set up visits.' }),
  /** From the list of refunds, or from the order itself: the order stops and the case is opened together. */
  openRefund: ({ values, row, ctx }) => inOneStep(() => {
    const order = db.get('paidServiceOrder', s(values.orderId) || s(row?.id))
    if (order?.paymentBasis !== 'PAID') return { ok: false, errors: [], fieldErrors: { orderId: 'Nothing was paid for this order, so nothing can be given back.' } }
    if (!(Number(values.amountInr) > 0) || Number(values.amountInr) > Number(order.amountInr)) return { ok: false, errors: [], fieldErrors: { amountInr: `The buyer paid ${Number(order.amountInr)} INR. You cannot give back more.` } }
    if (db.all('refundCase').some((r) => r.orderId === order.id && r.status !== 'DENIED')) return { ok: false, errors: [], fieldErrors: { orderId: 'This order has a refund case already.' } }
    const tx = db.all('paymentTransaction').find((t) => t.orderId === order.id && t.status === 'SUCCESS')
    const made = db.create('refundCase', { ...values, orderId: order.id, status: 'REQUESTED', decidedBy: '', executedBy: '', decisionReason: '', requestedBy: ctx.user.employeeId, transactionId: s(tx?.id) }, currentActor())
    if (!made.ok) return out(made)
    if (['PENDING_PERMISSION', 'READY_TO_DELIVER', 'DELIVERED'].includes(s(order.status))) {
      const held = db.transition('paidServiceOrder', order.id, 'refund_review', {}, currentActor())
      if (!held.ok) return out(held)
    }
    return { ok: true, id: made.record.id, message: 'Refund case opened.', to: row ? `/admin/payments/refunds/${made.record.id}` : undefined }
  }),
  /** A price never changes on a version somebody bought: a new one is written, and another person puts it on sale. */
  newPackageVersion: ({ values, row }) => inOneStep(() => {
    if (!row) return no('Record not found')
    const key = s(row.packageKey) || row.id
    if (!row.packageKey) { const r = db.update('servicePackage', row.id, { packageKey: key }, currentActor()); if (!r.ok) return out(r) }
    const top = Math.max(...db.all('servicePackage').filter((p) => p.packageKey === key).map((p) => Number(p.version) || 1))
    const r = db.create('servicePackage', { name: row.name, serviceType: row.serviceType, accessPeriodDays: row.accessPeriodDays, currency: row.currency, packageKey: key, amountInr: Number(values.amountInr), priceMinor: Number(values.amountInr) * 100, inclusions: s(values.inclusions), version: top + 1, status: 'DRAFT' }, currentActor())
    return out(r, { to: r.ok ? `/admin/payments/packages/${r.record.id}` : undefined })
  }),
  /** Support adds land for an owner who called (Monitoring FR-001); the plan brings its name and how often we visit. */
  addMonitoring: ({ values, ctx }) => {
    return inOneStep(() => {
      let listingId = s(values.listingId)
      if (!listingId) {
        // Land that was never listed stays private: a draft that only staff and the owner see.
        const need = Object.fromEntries([['village', 'Write the village.'], ['district', 'Pick the district.'], ['landSizeValue', 'Write how big the land is.']].filter(([k]) => !values[k]))
        if (Object.keys(need).length) return { ok: false, errors: [], fieldErrors: need }
        let owner = db.all('seller').find((x) => x.accountId === values.ownerUserId)
        if (!owner) {
          const made = db.create('seller', { accountId: s(values.ownerUserId), role: 'OWNER', kycStatus: 'KYC_PENDING', assistedOnboarding: true, agentId: ctx.user.employeeId, district: s(values.district), address: `${s(values.village)} – told us by phone`, aadhaarMaskedReference: '', rejectionCount: 0, reapplyAllowedAt: '', kycSubmittedAt: '', sellerReasonCategory: '', internalReason: '' }, currentActor())
          if (!made.ok) return out(made)
          owner = made.record
        }
        const land = db.create('listing', { title: `Private land in ${s(values.village)}`, locationText: s(values.village), village: s(values.village), district: s(values.district), landSizeValue: Number(values.landSizeValue), landSizeUnit: 'ACRE', plotRefs: s(values.plotRefs), propertyType: 'AGRICULTURAL_LAND', submitterRole: 'OWNER', source: 'INTERNAL_ENTRY', status: 'DRAFT', sellerId: owner.id, submittedByUserId: s(values.ownerUserId), priceVisible: false }, currentActor())
        if (!land.ok) return out(land)
        listingId = land.record.id
      }
      const r = flow.requestMonitoring(listingId, s(values.ownerUserId), currentActor(), s(values.planId))
      if (!r.ok) return out(r)
      // The owner reads and accepts what monitoring covers; support cannot do it for them.
      const u = db.update('monitoringSubscription', r.record.id, { source: 'SUPPORT_CREATED', requestedBy: ctx.user.employeeId, scopeAckAt: '', scopeAckVersion: '' }, currentActor())
      if (!u.ok) return out(u)
      db.notify({ recipientAccountId: s(values.ownerUserId), title: 'We set up monitoring for your land', body: 'Read what it covers and accept it, then we go on.', link: '/buyer/monitoring' })
      return { ok: true, message: 'Added. Check who owns the land next.' }
    })
  },
  acceptScope: ({ row }) => (row ? out(db.update('monitoringSubscription', row.id, { scopeAckAt: nowIso(), scopeAckVersion: `${s(row.planName)}-v${s(db.get('monitoringPlan', s(row.planId))?.version ?? 1)}` }, currentActor()), { message: 'Thank you. We go on with it.' }) : no('Record not found')),
  recheck: ({ values, row }) => {
    const sub = db.get('monitoringSubscription', s(row?.subscriptionId || row?.id))
    if (!sub) return no('Record not found')
    return inOneStep(() => {
      const r = flow.requestRecheck(sub, currentActor())
      if (!r.ok) return out(r)
      return out(db.create('recheckRequest', { listingId: sub.listingId, ownerId: sub.ownerUserId, note: s(values.note), status: 'SUBMITTED' }, currentActor()), { message: 'Recheck asked for. You will see the report here after review.' })
    })
  },
  recheckHere: ({ values, ctx }) => {
    const r = HANDLERS.recheck({ values, ctx, row: db.get('fieldReport', s(ctx.params.id)) })
    return r.ok ? { ...r, to: '/buyer/monitoring' } : r
  },
  addOwnershipProof: ({ values, row }) => out(db.create('ownershipProofDocument', { subscriptionId: row?.id, docType: s(values.docType), gcsPath: s(values.photo) || `gs://bhoomipe-private/proof/${nowMs()}.jpg`, sha256: String(s(values.photo).length), uploadedBy: me().accountId, uploadedAt: nowIso() }, currentActor()), { message: 'Paper added. Our team checks it.' }),
  /** Demo payment: the buyer chooses how the payment service answers. TODO(real): gateway checkout. */
  pay: ({ values, row }) => {
    if (!row) return no('Record not found')
    if (values.termsAccepted !== true) return { ok: false, errors: [], fieldErrors: { termsAccepted: 'Please accept the terms to pay.' } }
    const result = s(values.result || 'SUCCESS')
    return inOneStep(() => {
      const open = db.all('paymentTransaction').find((t) => t.orderId === row.id && ['CREATED', 'PENDING'].includes(s(t.status)))
      const at = result === 'PENDING' ? '' : nowIso()
      const tx = open ? db.update('paymentTransaction', open.id, { status: result, completedAt: at, lastCheckedAt: nowIso(), failureCode: result === 'FAILED' ? 'DECLINED' : '' }, currentActor())
        : db.create('paymentTransaction', { orderId: row.id, gatewayRef: `DEMO-${nowMs().toString(36).toUpperCase()}`, amountInr: row.amountInr, status: result, duplicateOf: '', attemptNo: db.all('paymentTransaction').filter((t) => t.orderId === row.id).length + 1, initiatedAt: nowIso(), completedAt: at, failureCode: result === 'FAILED' ? 'DECLINED' : '' }, currentActor())
      if (!tx.ok) return out(tx)
      if (result === 'FAILED') return { ok: true, message: 'The payment did not go through. No money was taken. You can try again.' }
      if (result === 'PENDING') return { ok: true, message: 'The bank has not answered yet. Press “Check again” in a minute.' }
      const r = db.transition('paidServiceOrder', row.id, 'pay', { termsAccepted: true }, currentActor())
      if (!r.ok) return out(r)
      const ask = db.all('documentAccessRequest').find((d) => d.paidServiceOrderId === row.id && d.status === 'PENDING_PAYMENT')
      if (ask) { const moved = db.transition('documentAccessRequest', ask.id, 'payment_received', {}, currentActor()); if (!moved.ok) return out(moved) }
      return { ok: true, message: 'Paid. Our team checks the request next.' }
    })
  },

  // Sign-up and account
  pickLanguage: ({ values }) => (setLanguage(s(values.language)), updateDraft({ language: s(values.language) }), { ok: true }),
  sendCode: ({ values }) => {
    if (db.all('appSetting')[0]?.signupsOpen === false && !db.all('account').some((a) => a.mobile === mobileOf(values.mobile) && a.status !== 'DELETED')) return { ok: true, to: '/signup/paused' }
    const r = sendOtp(mobileOf(values.mobile))
    if (!r.ok && r.reason === 'SMS_LIMIT') return no('You have asked for 5 codes in the last hour. Get the code by phone call instead.')
    // An invitation counts only for the number it was sent to.
    const invited = db.get('invite', s(draftNow().inviteId))
    updateDraft({ mobile: mobileOf(values.mobile), ...(invited && invited.mobile !== mobileOf(values.mobile) ? { inviteId: '', sellIntent: '' } : {}) })
    if (!liveOn) return { ok: true }
    return { ok: true, later: liveSend(mobileOf(values.mobile)).then((e): Outcome => (e ? no(e) : { ok: true })) }
  },
  codeRight: ({ values }) => {
    const agent = db.all('employee').find((e) => e.mobile === s(values.mobile) && e.employeeType === 'EXTERNAL_FIELD_AGENT' && e.status === 'ACTIVE')
    if (agent) return signInAgent(agent.id), { ok: true, to: '/staff' }
    const acc = db.get('account', s(values.accountId))
    return { ok: true, to: acc ? afterSignIn(acc.id) : '/signup/name' }
  },
  createAccount: ({ values }) => {
    const d = draftNow()
    if (!d.mobile) return { ok: true, to: '/signup/phone' }
    const r = flow.createAccountFromSignup({ name: s(values.name), mobile: d.mobile, language: d.language, inviteId: d.inviteId }, currentActor())
    if (!r.ok) return out(r)
    signInLive(r.record.id, 'BUYER')
    updateDraft({ name: s(values.name), termsAccepted: true })
    // Who signed up to do something goes back to it; buying or selling is asked another time (User Onboarding PD-018).
    if (returnPath() && !d.inviteId) return clearDraft(), { ok: true, to: takeReturnTo() }
    return { ok: true, to: '/signup/intent' }
  },
  intent: ({ values }) => {
    const pick = s(values.intent)
    updateDraft({ intent: pick as 'BUY' })
    if (pick === 'SELL') return { ok: true, to: '/signup/land' }
    clearDraft()
    return { ok: true, to: takeReturnTo() || '/dashboard' }
  },
  whoseLand: ({ values }) => {
    const r = flow.setSignupIntent(me().accountId, 'SELL', s(values.sellIntent), currentActor())
    if (!r.ok) return out(r)
    const broker = values.sellIntent === 'AS_BROKER'
    signInLive(r.record.id, broker ? 'BROKER' : 'SELLER')
    saveDraft('seller', { role: values.sellIntent === 'OWN_LAND' ? 'OWNER' : 'REPRESENTATIVE' })
    clearDraft()
    return { ok: true, to: broker ? '/sell/broker-area' : '/sell/seller-type' }
  },
  signInPlatform: ({ values }) => ({ ok: true, later: livePassword(s(values.email), s(values.password)).then((e): Outcome => (e ? no(e) : { ok: true, to: takeReturnTo() || '/dashboard' })) }),
  signInGoogle: () => (liveGoogleOn()
    ? { ok: true, later: device.google().then((c) => (c ? liveGoogle(c) : 'Sign in did not work. Please try again.')).then((e): Outcome => (e ? no(e) : { ok: true, to: takeReturnTo() || '/dashboard' })) }
    : HANDLERS.signInDemo({ values: { personaId: auth.demoGooglePersona }, ctx: {} as Ctx })),
  signInDemo: ({ values }) => {
    const p = s(values.personaId)
    signInPersona(p)
    const acc = db.get('account', me().accountId)
    if (!acc) return { ok: true, to: me().employeeId ? '/staff' : '/' }
    return { ok: true, to: acc.termsVersion !== TERMS_VERSION ? '/terms/updated' : nextStop(acc.id) }
  },
  signInStaff: ({ values }) => {
    signInPersona(s(values.personaId))
    const e = db.get('employee', me().employeeId)
    if (e?.status === 'DEACTIVATED' || (e?.accessEndsAt && Date.parse(s(e.accessEndsAt)) + 86_400_000 < nowMs())) { signOut(); return { ok: true, to: '/staff/access-off' } }
    db.create('auditLog', { actorLabel: me().label, actorRole: me().role, action: 'employee.sign_in', targetType: 'employee', targetId: me().employeeId, fromState: '', toState: '', result: 'ALLOWED', detail: 'Company login (demo)', createdAt: nowIso() }, currentActor())
    return { ok: true, to: '/staff' }
  },
  continueAs: ({ values }) => (signInLive(me().accountId, s(values.journey)), { ok: true, to: takeReturnTo() || HOME[s(values.journey)] || '/dashboard' }),
  acceptTerms: ({ values }) => {
    if (values.accept !== true) return { ok: false, errors: [], fieldErrors: { accept: 'Please tick this to go on.' } }
    const r = flow.acceptTerms(me().accountId, currentActor())
    return r.ok ? { ok: true, to: nextStop(me().accountId) } : out(r)
  },
  numberConfirmed: () => {
    const id = me().accountId
    const r = db.update('account', id, { lastActiveAt: nowIso() }, currentActor())
    return r.ok ? { ok: true, to: nextStop(id) } : out(r)
  },
  otherDevice: () => (signOut('/signed-out/other-device'), { ok: true, to: '/signed-out/other-device' }),
  signOut: () => (signOut('/'), { ok: true, to: '/' }),
  invite: ({ values }) => out(flow.sendInvite({ name: s(values.name), mobile: mobileOf(values.mobile), journey: s(values.journey), channel: s(values.channel) }, currentActor()), { message: 'Invitation sent. They confirm with a code on their own phone.' }),
  acceptInvite: ({ ctx }) => {
    const row = db.get('invite', s(ctx.params.inviteId))
    if (!row) return no('Record not found')
    if (row.status !== 'SENT' || Date.parse(s(row.expiresAt)) < nowMs()) return no('This invitation has ended. Ask for a new one, or sign up yourself.')
    updateDraft({ mobile: s(row.mobile), name: s(row.name), inviteId: row.id, sellIntent: row.journey === 'BROKER' ? 'AS_BROKER' : row.journey === 'SELLER' ? 'OWN_LAND' : '' })
    return { ok: true, to: '/signup/phone' }
  },
  addJourney: ({ values }) => {
    const j = s(values.journey)
    const r = flow.addJourney(me().accountId, j, currentActor())
    if (!r.ok) return out(r)
    signInLive(r.record.id, j)
    return { ok: true, to: j === 'BROKER' ? '/sell/broker-area' : j === 'SELLER' ? '/sell/seller-type' : '/' }
  },
  askNewPhone: ({ values }) => {
    const mobile = mobileOf(values.newMobile)
    if (db.all('account').some((a) => a.mobile === mobile && a.status !== 'DELETED')) return { ok: false, errors: [], fieldErrors: { newMobile: 'This number already has an account. One account per number.' } }
    const r = sendOtp(mobile)
    if (!r.ok) return no('You have asked for 5 codes in the last hour. Get the code by phone call instead.')
    saveDraft('phone', { mobile })
    return { ok: true, message: 'Code sent.' }
  },
  phoneConfirmed: ({ values }) => { const r = flow.changePhone(me().accountId, s(values.mobile), currentActor()); dropDraft('phone'); return out(r, { to: '/account/phone/done' }) },
  askDelete: ({ values, ctx }) => {
    if (values.understood !== true) return { ok: false, errors: [], fieldErrors: { understood: 'Please tick this to go on.' } }
    const open = flow.openDealings(ctx.user.id)
    if (open) return no(open)
    const r = sendOtp(ctx.user.mobile)
    if (!r.ok) return no('You have asked for 5 codes in the last hour. Get the code by phone call instead.')
    saveDraft('delete', { mobile: ctx.user.mobile })
    return { ok: true, message: 'Code sent.' }
  },
  deleteConfirmed: () => { const r = flow.deleteAccount(me().accountId, currentActor()); if (!r.ok) return out(r); dropDraft('delete'); signOut('/account/deleted'); return { ok: true, to: '/account/deleted' } },
  recover: ({ values }) => out(flow.requestRecovery({ name: s(values.name), oldMobile: mobileOf(values.oldMobile), newMobile: mobileOf(values.newMobile), reason: s(values.reason) }, currentActor()), { to: '/recover/requested' }),
  saveProfile: ({ values, ctx }) => {
    const acc = db.get('account', ctx.user.id)
    // The name was compared with the identity paper, so only support may change it now (Seller Onboarding PD-004).
    if (acc?.nameLocked && s(values.name) !== s(acc.name)) return { ok: false, errors: [], fieldErrors: { name: 'Your name was checked with your Aadhaar. Ask support to change it.' } }
    return out(db.update('account', ctx.user.id, values, currentActor()), { message: 'Saved.' })
  },

  // Selling
  sellStart: ({ ctx }) => (ctx.user.isGuest ? { ok: true, to: '/signup/language' } : { ok: true, to: ctx.user.sellerId ? '/seller/listings/new/own' : ctx.user.brokerId ? '/seller/listings/new/own' : '/sell/seller-type' }),
  sellerType: ({ values }) => (saveDraft('seller', { role: values.role }), { ok: true, to: '/sell/address' }),
  sellerAddress: ({ values, ctx }) => inOneStep(() => {
    if (!list(db.get('account', ctx.user.id)?.journeys).includes('SELLER')) { const j = flow.addJourney(ctx.user.id, 'SELLER', currentActor()); if (!j.ok) return out(j) }
    const r = db.create('seller', { accountId: ctx.user.id, role: s(draftOf('seller').role) || 'OWNER', kycStatus: 'KYC_PENDING', assistedOnboarding: false, agentId: '', district: values.district, address: values.address, aadhaarMaskedReference: '', rejectionCount: 0, reapplyAllowedAt: '', kycSubmittedAt: '', sellerReasonCategory: '', internalReason: '' }, currentActor())
    if (!r.ok) return out(r)
    dropDraft('seller')
    signInLive(ctx.user.id, 'SELLER')
    return { ok: true, to: '/seller/id-check' }
  }),
  brokerArea: ({ values, ctx }) => inOneStep(() => {
    const acc = db.get('account', ctx.user.id)
    const districts = list(values.operatingDistricts)
    if (!districts.length) return { ok: false, errors: [], fieldErrors: { operatingDistricts: 'Pick at least one district.' } }
    if (!list(acc?.journeys).includes('BROKER')) { const j = flow.addJourney(ctx.user.id, 'BROKER', currentActor()); if (!j.ok) return out(j) }
    // The profile an Admin prepared for this number becomes this person's (Broker Onboarding FR-007).
    const prepared = db.all('broker').find((b) => !b.accountId && b.mobileNumber === s(acc?.mobile))
    const r = prepared ? db.update('broker', prepared.id, { accountId: ctx.user.id, name: s(values.name), operatingDistrict: districts[0], operatingDistricts: districts, pincodes: s(values.pincodes) }, currentActor()) : flow.registerBroker({ accountId: ctx.user.id, name: s(values.name), mobileNumber: s(acc?.mobile), status: 'MOBILE_VERIFIED', previousStatus: '', isVerified: false, isPayoutEligible: false, languages: [s(acc?.language) || 'EN'], operatingDistrict: districts[0], operatingDistricts: districts, pincodes: s(values.pincodes), responseTimeHours: 0, closureRatePercent: 0, rating: 0, rejectionCount: 0, reapplyAllowedAt: '', internalReason: '', dueAt: '' }, currentActor())
    if (!r.ok) return out(r)
    signInLive(ctx.user.id, 'BROKER')
    return { ok: true, to: '/broker' }
  }),
  saveBrokerArea: ({ values, row }) => {
    const districts = list(values.operatingDistricts)
    if (!row) return no('Record not found')
    if (!districts.length) return { ok: false, errors: [], fieldErrors: { operatingDistricts: 'Pick at least one district.' } }
    return out(db.update('broker', row.id, { operatingDistricts: districts, operatingDistrict: districts[0], pincodes: s(values.pincodes), languages: list(values.languages) }, currentActor()), { message: 'Saved. It applies to new leads.' })
  },
  aadhaarStart: ({ values }) => {
    const digits = s(values.aadhaar).replace(/\D/g, '')
    if (digits.length !== 12) return { ok: false, errors: [], fieldErrors: { aadhaar: 'Enter the 12 digits of the Aadhaar number.' } }
    sendOtp('aadhaar')
    // Only the last four digits are kept, also in the draft.
    saveDraft('aadhaar', { mobile: 'aadhaar', reference: `XXXX-XXXX-${digits.slice(-4)}` })
    return { ok: true, message: 'Code sent to the phone linked with your Aadhaar.' }
  },
  aadhaarDone: ({ ctx }) => {
    const reference = s(draftOf('aadhaar').reference)
    if (ctx.user.role === 'BROKER') {
      const broker = db.get('broker', ctx.user.brokerId)
      if (!broker) return { ok: true, to: '/sell/broker-area' }
      const step = { KYC_REJECTED: 'reapply', KYC_MORE_INFO: 'repeat_aadhaar', KYC_PENDING: 'verify_phone' }[s(broker.status)] ?? 'submit_kyc'
      return inOneStep(() => {
        const first = db.transition('broker', broker.id, step, {}, currentActor())
        if (!first.ok) return out(first)
        const sent = step === 'verify_phone' ? db.transition('broker', broker.id, 'submit_kyc', {}, currentActor()) : first
        if (!sent.ok) return out(sent)
        const paper = db.create('brokerKycDocument', { brokerId: broker.id, documentType: 'AADHAAR', storagePath: reference }, currentActor())
        if (!paper.ok) return out(paper)
        dropDraft('aadhaar')
        return { ok: true, to: '/seller/id-check/sent' }
      })
    }
    const seller = db.get('seller', ctx.user.sellerId)
    if (!seller) return { ok: true, to: '/sell' }
    const action = seller.kycStatus === 'KYC_REJECTED' ? 'reapply' : 'aadhaar_auth'
    const r = db.transition('seller', seller.id, action, { aadhaarMaskedReference: reference }, currentActor())
    if (!r.ok) return out(r)
    dropDraft('aadhaar')
    return { ok: true, to: '/seller/id-check/sent' }
  },
  aadhaarFailed: () => (dropDraft('aadhaar'), { ok: true, to: '/seller/id-check/failed' }),
  landStep: ({ values, ctx }) => {
    saveDraft(LISTING_DRAFT, values)
    const steps = ctx.user.brokerId || draftOf(LISTING_DRAFT).own === 'OTHER' ? ['own', 'type', 'location', 'size', 'price', 'plot', 'owner', 'photos', 'papers', 'review'] : ['own', 'type', 'location', 'size', 'price', 'plot', 'photos', 'papers', 'review']
    const at = steps.indexOf(ctx.params.step)
    return { ok: true, to: `/seller/listings/new/${steps[Math.min(at + 1, steps.length - 1)]}` }
  },
  landCopy: ({ values }) => {
    const src = db.get('listing', s(values.copyFrom))
    if (!src) return no('Pick a listing to copy.')
    saveDraft(LISTING_DRAFT, Object.fromEntries(['propertyType', 'district', 'taluka', 'village', 'locationText', 'roadType', 'landmark', 'landSizeUnit', 'description', 'declaredDocuments'].map((k) => [k, src[k]])))
    return { ok: true, message: 'Copied. Plot number, pin and size stay empty.' }
  },
  landSend: ({ values, ctx }) => landSave(ctx, { ...draftOf(LISTING_DRAFT), ...values }, true),
  openSame: () => ({ ok: true, to: draftOf('sameLand').id ? `/seller/listings/${s(draftOf('sameLand').id)}` : '/seller/listings' }),
  landKeep: ({ values, ctx }) => landSave(ctx, { ...draftOf(LISTING_DRAFT), ...values }, false),
  editListing: ({ values, row }) => {
    if (!row) return no('Record not found')
    if (!['DRAFT', 'SUBMITTED', 'VERIFIED', 'PAUSED', 'PENDING_INFO'].includes(s(row.status))) return no('This listing cannot be edited while it is being reviewed, on hold, rejected or withdrawn.')
    return out(flow.saveListingEdit(row as EntityRecord, { ...values, priceVisible: values.priceMode !== 'ON_REQUEST' }, currentActor()), { to: `/seller/listings/${row.id}` })
  },
  refuseEdit: ({ values, row }) => (row ? out(flow.refuseListingEdit(row as EntityRecord, s(values.reason), currentActor()), { message: 'The earlier version is live again.' }) : no('Record not found')),
  answerMoreInfo: ({ values, row, ctx }) => inOneStep(() => {
    const ask = db.all('moreInfoRequest').find((m) => m.listingId === row?.id && m.status === 'OPEN')
    if (!row || !ask) return no('There is no open question.')
    const r = db.transition('moreInfoRequest', ask.id, 'respond', { sellerResponse: s(values.sellerResponse) }, currentActor())
    if (!r.ok) return out(r)
    const a = db.create('moreInfoResponse', { requestId: ask.id, sellerId: ctx.user.sellerId, uploadedDocumentIds: [], editedFields: [], submittedAt: nowIso() }, currentActor())
    if (!a.ok) return out(a)
    const open = s(db.get('listing', row.id)?.status) === 'PENDING_INFO' ? db.transition('listing', row.id, 'provide_info', {}, currentActor()) : r
    return out(open, { message: 'Sent. The listing is back in review.' })
  }),
  uploadDocument: ({ values, ctx }) => {
    const seller = db.get('seller', ctx.user.sellerId)
    if (seller && seller.kycStatus !== 'KYC_APPROVED') return no('Papers open once your identity is approved. Finish the Aadhaar check first.')
    const type = s(values.documentType)
    return out(db.create('listingDocument', { listingId: s(values.listingId), documentType: type, fileName: s(values.fileName) || `${type.toLowerCase()}.jpg`, permission: 'PRIVATE', accessControl: 'PLATFORM_RESTRICTED', reviewStatus: 'UNDER_REVIEW', uploadedByUserId: ctx.user.id, uploadedAt: nowIso(), changeReason: '' }, currentActor()), { message: 'Uploaded. Our team checks it first.' })
  },
  addPhoto: ({ values, row, ctx }) => {
    const id = s(values.listingId || row?.listingId || row?.id)
    const r = flow.addListingPhoto(id, s(values.src), s(values.caption), Number(values.planX ?? 50), Number(values.planY ?? 50), currentActor())
    if (!r.ok) return out(r)
    return out(db.update('mediaAsset', r.record.id, { view: s(values.view) || 'SURROUNDINGS', mediaType: s(values.mediaType) || 'PHOTO', geoLat: values.geoLat ?? r.record.geoLat, geoLng: values.geoLng ?? r.record.geoLng, hasGeoTag: ctx.user.isStaff && values.geoLat != null }, currentActor()))
  },
  setPin: ({ values, row }) => (row ? out(flow.saveListingEdit(row as EntityRecord, values, currentActor()), { message: 'Pin saved.' }) : no('Record not found')),
  hideNudge: ({ row }) => (row ? out(db.update('demandSnapshot', row.id, { nudgeDismissed: new Date(nowMs() + 7 * 86_400_000).toISOString() }, currentActor()), { message: 'Hidden for 7 days.' }) : no('Record not found')),

  // Brokers
  recordClaim: ({ values, ctx }) => {
    const broker = db.get('broker', ctx.user.brokerId)
    const closed = brokerClosed(broker)
    if (!broker || closed) return no(closed)
    if (values.consent !== true) return { ok: false, errors: [], fieldErrors: { consent: 'Please confirm that the person agreed.' } }
    const data = { ...values }
    delete data.consent
    const r = flow.submitClaim(broker, { ...data, ownerMobile: values.ownerMobile ? mobileOf(values.ownerMobile) : '', buyerMobile: values.buyerMobile ? mobileOf(values.buyerMobile) : '' }, currentActor())
    return out(r, { to: r.ok ? `/broker/claims/${r.record.id}/recorded` : undefined })
  },
  appealClaim: ({ values, row, ctx }) => {
    const d = db.all('attributionDispute').find((x) => list(x.claimIds).includes(s(row?.id)))
    if (!row) return no('Record not found')
    return inOneStep(() => {
      // A claim refused directly has no dispute yet: the appeal opens one, already decided, so the same rules hold.
      const made = d ? undefined : db.create('attributionDispute', { claimIds: [row.id], listingId: s(row.listingId), status: 'REJECTED', triggerType: 'MANUAL', createdByAdminId: '', outcome: '', winningClaimId: '', decisionReason: s(row.adminReason), resolvedAt: nowIso() }, currentActor())
      if (made && !made.ok) return out(made)
      return out(flow.appealDispute(d ?? (made as { record: EntityRecord }).record, ctx.user.brokerId, s(values.appealReason), currentActor()), { message: 'Appeal sent. We answer within 5 working days.' })
    })
  },
  leadContacted: ({ row, ctx }) => (ctx.user.brokerId && brokerClosed(db.get('broker', ctx.user.brokerId)) ? no(brokerClosed(db.get('broker', ctx.user.brokerId))) : row ? out(flow.markLeadContacted(row as EntityRecord, currentActor()), { message: 'Noted. Good luck with the call.' }) : no('Record not found')),
  moveLead: ({ row }) => {
    if (!row) return no('Record not found')
    const r = flow.moveMissedLead(row as EntityRecord, currentActor())
    return out(r, { message: r.ok && r.record.routedBrokerId === row.routedBrokerId ? 'There is no other broker in this area. Support was told and calls the buyer.' : 'Moved to the next broker.' })
  },
  overrideLead: ({ values, row }) => (row ? out(flow.overrideRouting(row as EntityRecord, s(values.brokerId), s(values.reason), currentActor()), { message: 'Reassigned.' }) : no('Record not found')),
  answerStaff: ({ values, row }) => (row ? inOneStep(() => {
    // Question and answer stay together on the profile, newest last.
    const r = db.update('broker', row.id, { neededInfo: `${s(row.neededInfo)}\n${s(row.name)}: ${s(values.answer)}`.trim() }, currentActor())
    if (!r.ok) return out(r)
    db.notify({ recipientRole: 'BROKER_OPS', title: 'A broker answered a question', body: `${s(row.name)}: ${s(values.answer)}`, link: `/admin/kyc/brokers/${row.id}` })
    return { ok: true, message: 'Sent to our broker team.' }
  }) : no('Record not found')),

  /** Approved words go out with the same link, and only now count as sent (Marketing Assets PD-010). */
  sendApproved: ({ row }) => {
    if (!row || row.messageStatus !== 'APPROVED') return no('This message is not approved.')
    const text = [s(row.personalMessage), device.origin() && `${device.origin()}/s/${row.id}`].filter(Boolean).join('\n')
    if (row.channel === 'SMS') device.open(`sms:?body=${encodeURIComponent(text)}`)
    else if (row.channel === 'COPY_LINK') void device.copy(text)
    else device.open(`https://wa.me/?text=${encodeURIComponent(text)}`)
    return out(db.update('brokerShareEvent', row.id, { messageStatus: 'SENT' }, currentActor()), { message: 'Shared and counted for you.' })
  },

  // Field and staff
  agentWho: ({ values }) => {
    const r = sendOtp(mobileOf(values.mobile))
    if (!r.ok) return no('You have asked for 5 codes in the last hour. Get the code by phone call instead.')
    saveDraft('agent', { name: values.name, mobile: mobileOf(values.mobile) })
    return { ok: true, message: 'Code sent.' }
  },
  agentPhoneRight: () => (saveDraft('agent', { verified: true }), { ok: true, to: '/field-agent/join/work' }),
  agentWork: ({ values }) => {
    const d = draftOf('agent')
    if (!d.verified) return { ok: true, to: '/field-agent/join' }
    const r = flow.requestFieldAgentAccess({ name: s(d.name), mobile: s(d.mobile), company: s(values.company), area: s(values.area), idProof: s(values.idProof) }, currentActor())
    if (!r.ok) return out(r)
    dropDraft('agent')
    saveDraft('agentRequest', { id: r.record.id })
    return { ok: true, to: '/field-agent/waiting' }
  },
  agentStatus: () => {
    const e = db.get('employee', s(draftOf('agentRequest').id))
    return { ok: true, to: e?.status === 'ACTIVE' ? '/field-agent/approved' : e?.status === 'REJECTED' ? '/field-agent/rejected' : undefined, message: 'An Admin has not decided yet.' }
  },
  personalNumber: ({ values }) => {
    const r = sendOtp(mobileOf(values.mobile))
    if (!r.ok) return no('You have asked for 5 codes in the last hour. Get the code by phone call instead.')
    saveDraft('personal', { mobile: mobileOf(values.mobile) })
    return { ok: true, message: 'Code sent.' }
  },
  personalConfirmed: ({ values, ctx }) => { dropDraft('personal'); return out(db.update('employee', ctx.user.employeeId, { personalMobile: s(values.mobile), linkedAccountId: s(values.accountId) }, currentActor()), { to: '/staff' }) },
  sendFieldReport: ({ values, row, ctx }) => inOneStep(() => {
    if (!row) return no('Record not found')
    const photos = (draftOf(`photos:${row.id}`).photos as DraftPhoto[] | undefined) ?? []
    const flags = list(values.statusFlags)
    if (!flags.length) return { ok: false, errors: [], fieldErrors: { statusFlags: 'Pick what you found.' } }
    if (!flags.includes('NOT_VISITED') && !flags.includes('ACCESS_ISSUE') && !photos.length) return no('Add at least one photo of the land.')
    if (flags.some((f) => f !== 'OK') && s(values.fieldNotes).length < 10) return { ok: false, errors: [], fieldErrors: { fieldNotes: 'Write what you saw, in at least 10 letters.' } }
    const geoCheck = flow.photoPlace(photos, db.get('listing', s(row.listingId)))
    const today = nowIso()
    const r = db.create('fieldReport', { listingId: row.listingId, subscriptionId: row.subscriptionId, reportKind: s(row.kind), reportedBy: ctx.user.employeeId, visitDate: today.slice(0, 10), statusFlags: flags, geoCheck, siteCheckOutcome: s(values.siteCheckOutcome), fieldNotes: s(values.fieldNotes), boundaryWalkOutcome: s(values.boundaryWalkOutcome), summary: '', adminStatus: 'PENDING', reviewedBy: '', rejectReason: '', submittedAt: today, mediaRetainUntil: '', taskId: row.id }, currentActor())
    if (!r.ok) return out(r)
    for (const [n, p] of photos.entries()) {
      const x = db.create('fieldReportPhoto', { reportId: r.record.id, gcsPath: p.src, geoLat: p.geoLat, geoLng: p.geoLng, geoAccuracyM: null, capturedAt: today, sha256: `${p.src.length}-${n}`, sizeBytes: p.src.length, contentType: 'image/jpeg', duplicateOfPhotoId: '', retentionUntil: new Date(nowMs() + 1095 * 86_400_000).toISOString(), purgedAt: '' }, currentActor())
      if (!x.ok) return out(x)
    }
    // A site check answers an open alert; it does not open a second one.
    if (flags.includes('ENCROACHMENT_SUSPECTED') && row.kind !== 'SITE_CHECK') {
      const a = db.create('encroachmentAlert', { listingId: row.listingId, reviewStatus: 'PENDING', subscriptionId: row.subscriptionId, sourceReportId: r.record.id, urgent: true, siteCheckReportId: '', reviewNote: '' }, currentActor())
      if (!a.ok) return out(a)
      db.notify({ recipientRole: 'ADMIN', title: 'Possible encroachment reported', body: s(db.get('listing', s(row.listingId))?.title), link: `/admin/monitoring/alerts/${a.record.id}` })
    }
    const done = db.transition('monitoringFieldTask', row.id, 'submit', {}, currentActor())
    if (!done.ok) return out(done)
    const outcome = s(values.siteCheckOutcome) || (flags.includes('NOT_VISITED') ? 'NOT_VISITED' : flags.includes('ACCESS_ISSUE') ? 'ACCESS_ISSUE' : 'DONE')
    const kept = db.update('monitoringFieldTask', row.id, { outcome }, currentActor())
    if (!kept.ok) return out(kept)
    dropDraft(`photos:${row.id}`)
    return { ok: true, to: '/field/tasks', message: 'Report sent for review.' }
  }),
  /** Field check: the boundary and the photos go in together; "field checked" needs a photo with its place. */
  sendFieldCheck: ({ values, row, ctx }) => inOneStep(() => {
    if (!row) return no('Record not found')
    const photos = (draftOf(`photos:${row.id}`).photos as DraftPhoto[] | undefined) ?? []
    const level = s(values.confidenceLevel)
    if (level === 'FIELD_CHECKED' && !photos.some((p) => p.geoLat != null)) return no('“Field checked” needs at least one photo taken on the land with its place.')
    if (level === 'FIELD_CHECKED' && flow.photoPlace(photos, db.get('listing', s(row.listingId))) === 'OUTSIDE_TOLERANCE') return no('The photos were taken more than 500 metres from the pin. Move the pin, or take the photos on the land.')
    for (const p of photos) {
      const x = flow.addListingPhoto(s(row.listingId), p.src, p.caption, 50, 50, currentActor())
      if (!x.ok) return out(x)
      db.update('mediaAsset', x.record.id, { view: p.view, geoLat: p.geoLat, geoLng: p.geoLng, hasGeoTag: p.geoLat != null }, currentActor())
    }
    const bnd = db.all('boundaryGeometry').find((b) => b.listingId === row.listingId)
    const patch = { confidenceLevel: level, source: 'FIELD_GEO_TAG', polygon: s(values.polygon) || s(bnd?.polygon), verifierNote: s(values.note), displayApproved: false }
    const points = s(values.boundaryPoints).trim()
    if (points && !points.split(/\n+/).every((x) => /^\s*-?\d{1,3}(\.\d+)?\s*,\s*-?\d{1,3}(\.\d+)?\s*$/.test(x))) return { ok: false, errors: [], fieldErrors: { boundaryPoints: 'Write each corner as: 20.29, 85.82' } }
    if (points) patch.verifierNote = [patch.verifierNote, `Corners: ${points.replace(/\n+/g, '; ')}`].filter(Boolean).join('\n')
    const b = bnd ? db.update('boundaryGeometry', bnd.id, patch, currentActor()) : db.create('boundaryGeometry', { listingId: row.listingId, overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: '', ...patch }, currentActor())
    if (!b.ok) return out(b)
    if (row.status === 'OPEN') { const a = db.update('fieldCheckTask', row.id, { status: 'ASSIGNED', assignedTo: ctx.user.employeeId }, currentActor()); if (!a.ok) return out(a) }
    const done = db.transition('fieldCheckTask', row.id, 'complete', { outcome: s(values.outcome), note: s(values.note) }, currentActor())
    if (!done.ok) return out(done)
    dropDraft(`photos:${row.id}`)
    return { ok: true, to: '/field/checks', message: 'Sent to the verification team.' }
  }),
  /** The decision about the line keeps who decided and when (Boundary Validation FR-005). */
  decideBoundary: ({ values, row, ctx }) => {
    if (!row) return no('Record not found')
    if (values.mismatchSeverity && values.mismatchSeverity !== 'NONE' && s(values.verifierNote).length < 10) return { ok: false, errors: [], fieldErrors: { verifierNote: 'Say in at least 10 letters what does not match.' } }
    return out(db.update('boundaryGeometry', row.id, { ...values, verifierId: ctx.user.employeeId, reviewedBy: ctx.user.employeeId, reviewedAt: nowIso(), approvedAt: values.displayApproved ? nowIso() : '' }, currentActor()), { message: 'Saved with your name and the time.' })
  },
  askFieldCheck: ({ values, row }) => out(flow.requestFieldCheck(s(row?.id), s(values.reason) || 'BOUNDARY_UNCLEAR', s(values.note), currentActor()), { message: 'The field team has the task.' }),
  addLeadByHand: (c) => {
    if (['SITE_VISIT', 'BOOKING'].includes(s(c.values.actionType)) && !c.values.listingId) return { ok: false, errors: [], fieldErrors: { listingId: 'Pick the land first.' } }
    const r = request({ consent: true, ...c.values }, c)
    return out(r, { to: r.ok ? `/admin/buyer-requests/${r.record.id}` : undefined })
  },
  /** What a buyer wrote or said becomes a lead that goes to a broker, with the wish next to it (Ask Anything FR-003). */
  leadWithWish: (c) => inOneStep(() => {
    const { name, mobile, ...wish } = c.values
    let leadId = s(c.values.leadId)
    if (!leadId) {
      if (!s(name) || !s(mobile)) return { ok: false, errors: [], fieldErrors: { name: 'Pick a buyer above, or write the name and the number.' } }
      const r = request({ actionType: 'CALLBACK', source: 'WHATSAPP_OFFLINE', consent: true, name, mobile, question: 'Read from the message of the buyer' }, c)
      if (!r.ok) return out(r)
      leadId = r.record.id
    }
    return HANDLERS.addRequirement({ ...c, values: { ...wish, leadId } })
  }),
  addFollowUp: ({ values, row, ctx }) => out(db.create('leadFollowUp', { leadId: row?.entity === 'buyerLead' ? row.id : s(values.leadId || row?.id), note: s(values.note), nextContactAt: s(values.nextContactAt), createdBy: ctx.user.employeeId }, currentActor()), { message: 'Follow-up saved.' }),
  addRequirement: ({ values, row }) => {
    const leadId = s(values.leadId || row?.id)
    const own = db.all('buyerRequirement').find((r) => r.leadId === leadId)
    if (own) return { ok: true, to: `/admin/crm/requirements/${own.id}`, message: 'This lead already has its requirement.' }
    const r = db.create('buyerRequirement', { ...values, leadId, matchedListingIds: [], additionalDistricts: list(values.additionalDistricts) }, currentActor())
    return out(r, { to: r.ok ? `/admin/crm/requirements/${r.record.id}` : undefined })
  },
  saveMatch: ({ values, ctx }) => inOneStep(() => {
    const req = db.get('buyerRequirement', s(values.requirementId))
    if (!req) return no('Record not found')
    const ids = list(req.matchedListingIds)
    const id = s(values.listingId)
    if (ids.includes(id)) return no('This plot is already marked for the buyer.')
    const u = db.update('buyerRequirement', req.id, { matchedListingIds: [...ids, id] }, currentActor())
    if (!u.ok) return out(u)
    return out(db.create('leadListingMatch', { leadId: req.leadId, listingId: id, matchedBy: ctx.user.employeeId, matchedAt: nowIso() }, currentActor()), { message: 'Marked as a match.' })
  }),
  addBroker: ({ values, ctx }) => {
    if (s(values.internalReason).length < 10) return { ok: false, errors: [], fieldErrors: { internalReason: 'Say in at least 10 letters why you add this broker.' } }
    return inOneStep(() => {
      const r = flow.registerBroker({ ...values, mobileNumber: mobileOf(values.mobileNumber), accountId: '', status: 'KYC_PENDING', previousStatus: '', isVerified: false, isPayoutEligible: false, languages: ['EN'], operatingDistricts: [s(values.operatingDistrict)], pincodes: '', responseTimeHours: 0, closureRatePercent: 0, rating: 0, rejectionCount: 0, reapplyAllowedAt: '', dueAt: '', assigneeId: ctx.user.employeeId, internalReason: `${s(values.internalReason)} (added by ${ctx.user.name})` }, currentActor())
      if (!r.ok) return out(r)
      return out(flow.sendInvite({ name: s(values.name), mobile: mobileOf(values.mobileNumber), journey: 'BROKER', channel: 'SMS' }, currentActor()), { message: 'Added. The broker got an invitation to confirm.' })
    })
  },
  addBlocker: ({ values, row }) => out(db.create('milestoneBlocker', { milestoneId: row?.id, type: s(values.type), description: s(values.description), resolved: false, resolvedAt: '', resolutionNote: '' }, currentActor()), { message: 'Blocker added.' }),
  linkArticle: ({ values, row, ctx }) => out(db.create('complaintKnowledgeLink', { complaintId: row?.id, articleId: s(values.articleId), linkedBy: ctx.user.employeeId, linkedAt: nowIso() }, currentActor()), { message: 'Article linked.' }),
  requestAccess: ({ values, ctx }) => {
    const e = db.get('employee', ctx.user.employeeId)
    const r = db.create('permissionChangeRequest', { employeeId: ctx.user.employeeId, fromRole: s(e?.role), toRole: s(values.toRole), reason: s(values.reason), tempEndAt: s(values.tempEndAt), expiresAt: new Date(nowMs() + 7 * 86_400_000).toISOString(), requestedBy: ctx.user.employeeId, approvedBy: '', status: 'PENDING', isAdminLevel: values.toRole === 'ADMIN' }, currentActor())
    if (r.ok) db.notify({ recipientRole: 'ADMIN', title: 'Somebody asks for more access', body: `${ctx.user.name}: ${s(values.reason)}`, link: `/admin/access/requests/${r.record.id}` })
    return out(r, { message: 'Sent to the Admins. You get a notice when they decide.' })
  },
  askAccessChange: ({ values, ctx }) => {
    const e = db.get('employee', s(values.employeeId))
    if (values.employeeId === ctx.user.employeeId) return { ok: false, errors: [], fieldErrors: { employeeId: 'You cannot ask for a change of your own access here.' } }
    const admin = values.toRole === 'ADMIN' || e?.role === 'ADMIN'
    const r = db.create('permissionChangeRequest', { ...values, fromRole: s(e?.role), expiresAt: new Date(nowMs() + 7 * 86_400_000).toISOString(), requestedBy: ctx.user.employeeId, approvedBy: '', status: 'PENDING', isAdminLevel: admin }, currentActor())
    // Only a change to or from Admin waits for a second Admin (User Onboarding PD-019).
    if (r.ok && !admin && ctx.user.role === 'ADMIN') return out(db.transition('permissionChangeRequest', r.record.id, 'apply', {}, { role: 'ADMIN', label: 'System' }), { message: 'Done. The person has the new team now.', to: `/admin/access/requests/${r.record.id}` })
    return out(r, { to: r.ok ? `/admin/access/requests/${r.record.id}` : undefined })
  },
  grantPermission: ({ values, ctx }) => ctx.params.id === ctx.user.employeeId ? no('You cannot give yourself more access. Ask another Admin.') : out(db.create('userPermissionGrant', { ...values, userId: s(db.get('employee', s(ctx.params.id))?.linkedAccountId) || s(ctx.params.id), grantedBy: ctx.user.employeeId, approvedBy: '', changeRequestId: '', grantedAt: nowIso(), revokedAt: '', revokedBy: '' }, currentActor()), { message: 'Saved with your name and the time.' }),
  revokeGrant: ({ values, row, ctx }) => (row ? out(db.update('userPermissionGrant', row.id, { reason: [s(row.reason), s(values.why) ? `Ended: ${s(values.why)}` : ''].filter(Boolean).join(' '), revokedAt: nowIso(), revokedBy: ctx.user.employeeId }, currentActor()), { message: 'Access removed.' }) : no('Record not found')),
  employeeStep: ({ values, ctx }) => {
    saveDraft('employee', values)
    const next: Record<string, string> = { 'new-employee-role': 'details', 'new-employee-details': 'access', 'new-employee-access': 'review' }
    return { ok: true, to: `/admin/employees/new/${next[ctx.page.id]}` }
  },
  createEmployee: ({ ctx }) => {
    const d = draftOf('employee')
    if (!d.role) return { ok: true, to: '/admin/employees/new/role' }
    const r = db.create('employee', { name: s(d.name), companyEmail: s(d.companyEmail), employeeType: s(d.employeeType) || 'INTERNAL', mobile: d.mobile ? mobileOf(d.mobile) : '', personalMobile: d.personalMobile ? mobileOf(d.personalMobile) : '', role: s(d.role), status: 'ACTIVE', teamLeadId: s(d.teamLeadId), createdBy: ctx.user.employeeId, approvedBy: '', linkedAccountId: '', company: '', area: '', idProof: '', deactivationReason: '', expiresAt: d.tempUntil ? new Date(s(d.tempUntil)).toISOString() : '', accessEndsAt: s(d.tempUntil) }, currentActor())
    if (!r.ok) return out(r)
    dropDraft('employee')
    saveDraft('employee', { createdId: r.record.id, createdName: s(r.record.name), createdStatus: s(r.record.status) })
    return { ok: true, to: '/admin/employees/new/done' }
  },
  exportAudit: ({ values, ctx }) => {
    if (s(values.reason).length < 20) return { ok: false, errors: [], fieldErrors: { reason: 'Give a reason of at least 20 letters.' } }
    const rows = db.all('auditLog').filter((a) => (!values.actorLabel || s(a.actorLabel).toLowerCase().includes(s(values.actorLabel).toLowerCase())) && (!values.action || s(a.action).includes(s(values.action))) && (!values.result || a.result === values.result))
    const r = db.create('auditExport', { requestedBy: ctx.user.employeeId, filter: { who: s(values.actorLabel), action: s(values.action), result: s(values.result) }, reason: s(values.reason), rowCount: rows.length, gcsPath: `gs://bhoomipe-private/audit/${nowMs()}.csv` }, currentActor())
    if (!r.ok) return out(r)
    const cell = (v: unknown) => `"${s(v).replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`
    device.save('audit-log.csv', ['createdAt,actorLabel,actorRole,action,targetType,targetId,result', ...rows.map((a) => [a.createdAt, a.actorLabel, a.actorRole, a.action, a.targetType, a.targetId, a.result].map(cell).join(','))].join('\n'))
    return { ok: true, message: `Export recorded (${rows.length} rows).` }
  },
  /** An approved rule is never changed: the change is the next version, and another Admin approves it (AI Assist FR-007). */
  editGuardrail: ({ values, row, ctx }) => {
    if (!row) return no('Record not found')
    if (row.status === 'DRAFT') return out(db.update('aiGuardrail', row.id, values, currentActor()), { message: 'Saved.' })
    const old: Partial<Row> = { ...row }
    delete old.id
    const r = db.create('aiGuardrail', { ...old, ...values, version: Number(row.version ?? 1) + 1, status: 'DRAFT', draftedBy: ctx.user.employeeId, approvedBy: '', approvedAt: '', disabledBy: '', disabledAt: '', disabledReason: '' }, currentActor())
    return out(r, { message: 'Saved as a new draft. The rule in use stays until another Admin approves the draft.', to: r.ok ? `/admin/ai/features/${r.record.id}` : undefined })
  },
  hideSuggestion: ({ values, ctx }) => out(db.create('aiSuppression', { ...values, createdBy: ctx.user.employeeId, liftedBy: '', liftedAt: '' }, currentActor()), { message: 'Hidden from reviewers.' }),
  liftSuppression: ({ row, ctx }) => (row ? out(db.update('aiSuppression', row.id, { liftedBy: ctx.user.employeeId, liftedAt: nowIso() }, currentActor()), { message: 'Shown again.' }) : no('Record not found')),
  reportAiIncident: ({ values, ctx }) => out(db.create('aiIncident', { ...values, reportedBy: ctx.user.employeeId, status: 'OPEN', resolutionNote: '' }, currentActor()), { message: 'Reported.' }),
  newAccessIncident: ({ values, ctx }) => out(db.create('accessIncident', { ...values, status: 'OPEN', openedBy: ctx.user.employeeId, actionsTaken: '', auditEventIds: [] }, currentActor()), { message: 'Incident opened.' }),
  newReferral: ({ values, ctx }) => {
    if (values.referralType === 'FINANCE') return { ok: false, errors: [], fieldErrors: { referralType: 'Finance referrals are switched off in this phase.' } }
    const same = db.all('partnerReferral').find((x) => x.customerUserId === values.customerUserId && x.referralType === values.referralType && x.status !== 'CLOSED')
    if (same) return { ok: false, errors: [], fieldErrors: { customerUserId: `This customer already has an open referral for this help: ${s(same.referralNo)}.` } }
    const r = db.create('partnerReferral', { ...values, referralNo: `R-${String(db.all('partnerReferral').length + 1).padStart(6, '0')}`, partnerId: '', status: 'NEED_OPEN', consentGiven: false, handoffChannel: '', closureOutcome: '', closureNote: '', createdBy: ctx.user.employeeId, needApprovedBy: ctx.user.employeeId, needApprovedAt: nowIso() }, currentActor())
    return out(r, { to: r.ok ? `/admin/partners/referrals/${r.record.id}` : undefined })
  },
  choosePartner: ({ values, row }) => {
    const p = db.get('partner', s(values.partnerId))
    if (!row || !p) return { ok: false, errors: [], fieldErrors: { partnerId: 'Pick a partner.' } }
    const why = partnerProblem(row, p)
    return why ? { ok: false, errors: [], fieldErrors: { partnerId: why } } : out(db.transition('partnerReferral', row.id, 'select_partner', { partnerId: p.id }, currentActor()), { message: 'Partner chosen.' })
  },
  handOff: ({ values, row }) => {
    const p = db.get('partner', s(row?.partnerId))
    if (!row || !p) return no('Pick a partner first.')
    const why = partnerProblem(row, p)
    if (why) return no(why)
    return inOneStep(() => {
      const r = db.transition('partnerReferral', row.id, 'hand_off', { handoffChannel: s(values.handoffChannel) }, currentActor())
      if (!r.ok) return out(r)
      const c = db.all('partnerContact').find((x) => x.partnerId === p.id && x.isHandoffContact && x.active)
      // The step makes the packet; who gets it, for how long and with which code is settled here.
      const packet = db.all('handoffPacket').filter((x) => x.referralId === row.id).sort((a, b) => s(b.createdAt).localeCompare(s(a.createdAt)))[0]
      if (!packet) return no('The packet could not be made.')
      if (!c) return no('This partner has nobody who takes hand-overs. Add a contact for it first.')
      return out(db.update('handoffPacket', packet.id, { contactId: c.id, payloadEncrypted: `demo-sealed:${packet.id}`, payloadHash: s(row.payloadHash) || `demo-${row.id}`, tokenHash: `demo-${packet.id}`, expiresAt: new Date(nowMs() + 7 * 86_400_000).toISOString(), accessCode: String(100000 + (nowMs() % 900000)), viewLimit: 3, viewsUsed: 0 }, currentActor()), { message: values.handoffChannel === 'ADMIN_MANUAL' ? readOut(row) : 'Handed over. The partner gets a link and, separately, a code.' })
    })
  },
  /** A new code for the same details, after too many wrong codes or a link that has ended. */
  resendHandoff: ({ row }) => inOneStep(() => {
    const packet = db.all('handoffPacket').find((x) => x.referralId === row?.id && !x.revokedAt)
    if (!packet) return no('The packet could not be made.')
    const log = db.create('handoffAccessLog', { packetId: packet.id, event: 'LINK_SENT', networkPrefix: 'demo', occurredAt: nowIso() }, currentActor())
    if (!log.ok) return out(log)
    return out(db.update('handoffPacket', packet.id, { expiresAt: new Date(nowMs() + 7 * 86_400_000).toISOString(), accessCode: String(100000 + (nowMs() % 900000)), viewsUsed: 0 }, currentActor()), { message: 'Sent again with a new code. The old code no longer works.' })
  }),
  readOutDetails: ({ row }) => (row ? { ok: true, message: readOut(row) } : no('Record not found')),
  answerConsent: ({ values, row, ctx }) => inOneStep(() => {
    if (!row) return no('Record not found')
    if (row.customerUserId !== ctx.user.id) return no('Only the customer can answer this.')
    if (row.status !== 'CONSENT_REQUESTED') return no('This question is already answered.')
    const asked = db.all('auditLog').find((a) => a.action === 'partnerReferral.request_consent' && a.targetId === row.id && a.result === 'ALLOWED')
    if (asked && nowMs() - Date.parse(s(asked.createdAt)) > 30 * 86_400_000) return no('This question is more than 30 days old. We ask you again if it is still needed.')
    const yes = values.answer === 'GRANTED'
    const moved = db.transition('partnerReferral', row.id, yes ? 'consent_granted' : 'decline', {}, currentActor())
    if (!moved.ok) return out(moved)
    const given = db.all('referralConsent').filter((x) => x.referralId === row.id).sort((a, b) => s(b.decidedAt).localeCompare(s(a.decidedAt)))[0]
    if (!given) return no('The answer could not be kept.')
    return out(db.update('referralConsent', given.id, { fieldsShared: list(values.fields), payloadHash: list(values.fields).join('|'), shareProfileId: s(values.shareProfileId), sessionId: ctx.user.sessionId, expiresAt: yes ? new Date(nowMs() + 30 * 86_400_000).toISOString() : '' }, currentActor()), { message: 'Thanks — your answer was recorded.' })
  }),
  withdrawConsent: ({ row }) => (row ? out(db.transition('partnerReferral', row.id, 'withdraw', {}, currentActor()), { message: 'Withdrawn. Nothing more is shared.' }) : no('Record not found')),
  openHandoff: ({ values, row }) => {
    if (!row) return no('Record not found')
    const resent = db.all('handoffAccessLog').filter((x) => x.packetId === row.id && x.event === 'LINK_SENT').map((x) => s(x.occurredAt)).sort().at(-1) ?? ''
    const wrong = db.all('handoffAccessLog').filter((x) => x.packetId === row.id && x.event === 'OTP_FAILED' && s(x.occurredAt) > resent).length
    if (wrong >= 5) return no('Too many wrong codes. Ask BhoomiPe for a new link.')
    const late = Date.parse(s(row.expiresAt)) < nowMs() || Number(row.viewsUsed) >= Number(row.viewLimit) || Boolean(row.revokedAt)
    const right = s(values.code) === s(row.accessCode)
    db.create('handoffAccessLog', { packetId: row.id, event: late ? 'EXPIRED' : right ? 'OPENED' : 'OTP_FAILED', networkPrefix: 'demo', occurredAt: nowIso() }, currentActor())
    if (late) return no('This link has ended. Ask BhoomiPe for a new one.')
    if (!right) return no('That code is not right.')
    holdOpen(`handoff:${row.id}`, { open: true })
    return out(db.update('handoffPacket', row.id, { viewsUsed: Number(row.viewsUsed) + 1 }, currentActor()))
  },
  acknowledgeHandoff: ({ row }) => inOneStep(() => {
    if (!row) return no('Record not found')
    db.create('handoffAccessLog', { packetId: row.id, event: 'ACKNOWLEDGED', networkPrefix: 'demo', occurredAt: nowIso() }, currentActor())
    const ref = db.get('partnerReferral', s(row.referralId))
    if (ref?.status === 'HANDED_OFF') { const r = db.update('partnerReferral', ref.id, { status: 'IN_PROGRESS', partnerAcknowledgedAt: nowIso() }, currentActor()); if (!r.ok) return out(r) }
    holdOpen(`handoff:${row.id}`, { done: true })
    return { ok: true, message: 'Thank you. BhoomiPe knows that you have the details.' }
  }),
  savePlan: ({ values, ctx }) => out(db.create('monitoringPlan', { ...values, planKey: s(values.name).toLowerCase().replace(/\W+/g, '_'), version: 1, packageKey: 'servicepackage_2', status: 'DRAFT', createdBy: ctx.user.employeeId, draftedBy: ctx.user.employeeId, approvedBy: '', approvedAt: '' }, currentActor()), { message: 'Draft saved. Another Admin approves it.' }),
  readNotice: ({ row }) => (row ? out(db.update('notification', row.id, { read: true }, currentActor())) : no('Record not found')),
}

/** Exactly the details the customer agreed to share, for a hand-off by phone (Partner Panel TR-008). */
function readOut(referral: Row): string {
  const given = db.all('referralConsent').find((c) => c.referralId === referral.id && c.decision === 'GRANTED' && !c.withdrawnAt)
  const person = db.get('account', s(referral.customerUserId))
  const place = db.get('geography', s(db.get('listing', s(referral.listingId))?.district))
  const all: Record<string, string> = { name: s(person?.name), mobile: s(person?.mobile), district: s(place?.name), need: s(referral.referralType).toLowerCase().replace(/_/g, ' '), reason: s(referral.reason) }
  const shared = list(given?.fieldsShared).filter((k) => all[k])
  return shared.length ? `Say only this on the phone: ${shared.map((k) => `${k}: ${all[k]}`).join('; ')}.` : 'The customer has not agreed to share anything.'
}
/** The owner of the land of a deal, its broker, or the broker whose claim counts (Milestone PD-006). */
function sellsIt(m: Row, ctx: Ctx): boolean {
  const land = db.get('listing', s(m.listingId))
  const { sellerId, brokerId } = ctx.user
  return Boolean((sellerId && land?.sellerId === sellerId) || (brokerId && (land?.brokerId === brokerId || db.get('attributionClaim', s(m.brokerAttributionId))?.brokerId === brokerId)))
}

/** Why this partner cannot take the referral now, checked when it is chosen and again at hand-off (Partner Panel TR-004). */
export function partnerProblem(referral: Row, p: EntityRecord): string {
  if (p.status !== 'REVIEWED') return 'This partner is not reviewed.'
  if (p.agreementValidUntil && Date.parse(s(p.agreementValidUntil)) < nowMs()) return 'The agreement with this partner has ended.'
  if (!list(p.categories).includes(s(referral.referralType))) return 'This partner does not offer this kind of help.'
  const district = s(db.get('listing', s(referral.listingId))?.district)
  if (district && list(p.districts).length && !list(p.districts).includes(district)) return 'This partner does not work in this district.'
  return ''
}

function landSave(ctx: Ctx, d: Values, send: boolean): Outcome {
  if (send && d.termsAccepted !== true) return { ok: false, errors: [], fieldErrors: { termsAccepted: 'Please accept the terms to go on.' } }
  const missing = missingInDraft(d)
  if (send && missing.length) return no(`Still missing: ${missing.join(', ')}`)
  let twice = false
  const done = inOneStep((): Outcome => {
    const made = db.create('listing', recordOfDraft(d, ctx), currentActor())
    if (!made.ok) return out(made)
    for (const [n, p] of ((d.photos as DraftPhoto[] | undefined) ?? []).entries()) {
      const r = flow.addListingPhoto(made.record.id, p.src, p.caption, 30 + (n % 5) * 10, 50, currentActor())
      if (!r.ok) return out(r)
      db.update('mediaAsset', r.record.id, { view: p.view, mediaType: p.kind }, currentActor())
    }
    if (d.disputed === 'YES') db.create('verificationNextAction', { listingId: made.record.id, decision: 'DISPUTE', action: 'Look at the dispute the owner told us about', ownerRole: 'LEGAL_RISK', status: 'OPEN' }, currentActor())
    if (s(d.ownerMobile)) db.create('verificationNextAction', { listingId: made.record.id, decision: 'OWNER', action: `Call the owner before you approve: ${s(d.ownerName)}, ${mobileOf(d.ownerMobile)}`, ownerRole: 'VERIFIER', status: 'OPEN' }, currentActor())
    if (d.disputed === 'YES') db.notify({ recipientRole: 'ADMIN', title: 'Land with a dispute was listed', body: s(made.record.title), link: `/admin/verification/${made.record.id}` })
    if (send) {
      const r = db.transition('listing', made.record.id, 'submit', {}, currentActor())
      if (!r.ok) {
        const same = db.all('listing').find((l) => l.id !== made.record.id && l.submittedByUserId === made.record.submittedByUserId && l.plotRefs && l.plotRefs === made.record.plotRefs && l.status !== 'ARCHIVED')
        if (!same) return out(r)
        saveDraft('sameLand', { id: same.id, title: s(same.title) })
        twice = true
        return out(r)
      }
    }
    dropDraft(LISTING_DRAFT)
    return { ok: true, id: made.record.id, to: send ? `/seller/listings/${made.record.id}/submitted` : `/seller/listings/${made.record.id}` }
  })
  return twice ? { ok: true, to: '/seller/listings/duplicate' } : done
}

export function runHandler(name: string, call: Call): Outcome {
  const h = HANDLERS[name]
  if (!h) throw new Error(`handlers: no function "${name}"`)
  return nothingLost(name, () => h(call))
}
/** The photos a form keeps before it is sent. */
export const photosOf = (name: string): DraftPhoto[] => (draftOf(name).photos as DraftPhoto[] | undefined) ?? []
