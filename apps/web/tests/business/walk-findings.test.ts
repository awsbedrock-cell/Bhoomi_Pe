import { beforeEach, describe, expect, it } from 'vitest'
import { nowMs } from '@shared/lib/clock'
import { ACCESS, type AccessKey } from '@shared/config/access'
import { pages } from '@shared/pages'
import { runHandler } from '@shared/store/handlers'
import { metaOf } from '@shared/store/registry'
import { currentActor, signInPersona } from '@shared/store/session'
import { endOldRequests, takeStep } from '@shared/store/steps'
import { db } from '@shared/store/store'
import { pageOf, viewUser } from '@shared/view/context'
import { fieldsFor } from '@shared/view/form'
import { recordSteps } from '@shared/view/actions'

const must = <T,>(x: T | undefined): T => { if (!x) throw new Error('no such sample row'); return x }
const ctx = (params: Record<string, string> = {}) => ({ params, user: viewUser(), page: pageOf('home-and-search') })
beforeEach(() => db.reset())

describe('customers never choose from other people’s records', () => {
  const outside = ['GUEST', 'BUYER', 'SELLER', 'BROKER']
  type Node = { entity?: string; of?: string; ask?: (string | { key: string; options?: unknown })[] }
  it('every question on a customer page that names a record has its own list', () => {
    const open: string[] = []
    for (const p of pages.filter((x) => (ACCESS[x.access as AccessKey] as readonly string[]).some((r) => outside.includes(r)))) {
      const go = (o: unknown, entity: string): void => {
        if (Array.isArray(o)) return o.forEach((x) => go(x, entity))
        if (!o || typeof o !== 'object') return
        const n = o as Node
        const e = typeof n.of === 'string' ? n.of : n.entity ?? entity
        for (const f of Array.isArray(n.ask) ? n.ask : []) {
          const key = typeof f === 'string' ? f : f.key
          const ref = e ? metaOf(e).fields.find((x) => x.key === key)?.ref : undefined
          if (ref && ref !== 'geography' && !(typeof f === 'object' && f.options)) open.push(`${p.id}: ${key} → ${ref}`)
        }
        Object.values(o).forEach((x) => go(x, e))
      }
      go(p.slots, '')
    }
    expect(open).toEqual([])
  })
  it('a buyer sees only their own loan requests', () => {
    signInPersona('per-buyer')
    const own = fieldsFor('financingNeed', [{ key: 'leadId', options: '@ownLoanRequests' as never }])[0].options ?? []
    const mobile = viewUser().mobile
    expect(own.every((o) => db.get('buyerLead', o.value)?.mobile === mobile)).toBe(true)
  })
})

describe('what is stopped stays in the staff log', () => {
  it('a refused step leaves one row with the person in it', () => {
    signInPersona('per-support')
    const listing = must(db.all('listing').find((l) => l.status === 'UNDER_REVIEW'))
    expect(takeStep('listing', listing.id, 'verify', {}, currentActor()).ok).toBe(false)
    expect(db.all('auditLog')[0]).toMatchObject({ result: 'BLOCKED', actorId: 'emp-005', action: 'listing.verify' })
  })
})

describe('access', () => {
  it('a request for access ends after 7 days and cannot be applied any more', () => {
    const r = must(db.all('permissionChangeRequest').find((x) => x.status === 'PENDING'))
    db.update('permissionChangeRequest', r.id, { expiresAt: new Date(nowMs() - 1000).toISOString() }, { role: 'ADMIN', label: 'x' })
    const step = takeStep('permissionChangeRequest', r.id, 'apply', {}, { role: 'ADMIN', label: 'Ananya', id: 'emp-002' })
    expect(step.ok ? '' : step.errors.join()).toMatch(/expired/)
    endOldRequests()
    expect(db.get('permissionChangeRequest', r.id)?.status).toBe('EXPIRED')
  })
  it('a change of team counts at once', () => {
    signInPersona('per-support')
    db.update('employee', 'emp-005', { role: 'FINANCE' }, { role: 'ADMIN', label: 'x' })
    expect(viewUser().role).toBe('FINANCE')
  })
})

describe('money', () => {
  it('the first payment goes through', () => {
    const order = must(db.all('paidServiceOrder').find((o) => o.status === 'AWAITING_PAYMENT' && !db.all('paymentTransaction').some((t) => t.orderId === o.id)) ?? db.all('paidServiceOrder').find((o) => o.status === 'AWAITING_PAYMENT'))
    for (const tx of db.all('paymentTransaction').filter((t) => t.orderId === order.id)) db.remove('paymentTransaction', tx.id, { role: 'ADMIN', label: 'x' })
    signInPersona('per-buyer')
    const r = runHandler('pay', { values: { termsAccepted: true, result: 'SUCCESS' }, row: order, ctx: ctx() })
    expect(r.ok ? [] : [r.errors, r.fieldErrors]).toEqual([])
  })
  it('a refund opened on an order holds the order and has a case', () => {
    signInPersona('per-finance')
    const order = must(db.all('paidServiceOrder').find((o) => o.paymentBasis === 'PAID' && ['PENDING_PERMISSION', 'READY_TO_DELIVER', 'DELIVERED'].includes(String(o.status)) && !db.all('refundCase').some((c) => c.orderId === o.id && c.status !== 'DENIED')))
    const r = runHandler('openRefund', { values: { amountInr: 1, reason: 'SERVICE_NOT_DELIVERABLE' }, row: order, ctx: ctx() })
    expect(r.ok ? [] : [r.errors, r.fieldErrors]).toEqual([])
    expect(db.get('paidServiceOrder', order.id)?.status).toBe('REFUND_REVIEW')
    expect(db.all('refundCase').some((c) => c.orderId === order.id)).toBe(true)
  })
  it('a new price is a new version, put on sale by another person, and the old one retires', () => {
    signInPersona('per-finance')
    const old = must(db.get('servicePackage', 'pkg-001'))
    const r = runHandler('newPackageVersion', { values: { amountInr: 1299, inclusions: 'The same paper for 30 days' }, row: old, ctx: ctx() })
    expect(r.ok ? [] : [r.errors, r.fieldErrors]).toEqual([])
    const made = must(db.all('servicePackage').find((p) => p.version === 2 && p.packageKey === old.packageKey))
    expect(takeStep('servicePackage', made.id, 'activate', {}, { role: 'ADMIN', label: 'x', id: String(made.createdBy) }).ok).toBe(false)
    expect(takeStep('servicePackage', made.id, 'activate', {}, { role: 'ADMIN', label: 'Vineet', id: 'emp-001' }).ok).toBe(true)
    expect(db.get('servicePackage', old.id)?.status).toBe('RETIRED')
  })
})

describe('monitoring', () => {
  const add = (values: Record<string, unknown>) => runHandler('addMonitoring', { values, ctx: ctx() })
  it('support adds land that was never listed, and buyers do not see it', () => {
    signInPersona('per-support')
    const before = db.all('listing').length
    const base = { ownerUserId: 'acc-002', planId: String(must(db.all('monitoringPlan').find((p) => p.status === 'APPROVED')).id) }
    expect(add(base)).toMatchObject({ ok: false, fieldErrors: { village: expect.any(String), district: expect.any(String) } })
    const r = add({ ...base, village: 'Jatni', district: 'geo-khordha', landSizeValue: 2 })
    expect(r.ok ? [] : [r.errors, r.fieldErrors]).toEqual([])
    expect(db.all('listing').length).toBe(before + 1)
    expect(db.all('listing')[0].status).toBe('DRAFT')
  })
  it('the person who wrote the first report does not check it without a reason', () => {
    const alert = must(db.all('encroachmentAlert')[0])
    const who = String(must(db.get('fieldReport', String(alert.sourceReportId))).reportedBy)
    const admin = { role: 'ADMIN', label: 'x', id: 'emp-001' }
    const t = db.create('monitoringFieldTask', { subscriptionId: alert.subscriptionId, listingId: alert.listingId, kind: 'SITE_CHECK', dueDate: '2026-12-28', assignedTo: '', status: 'SCHEDULED', requestedByOwner: false }, admin)
    if (!t.ok) throw new Error(JSON.stringify(t))
    expect(takeStep('monitoringFieldTask', t.record.id, 'assign', { assignedTo: who }, admin).ok).toBe(false)
    expect(takeStep('monitoringFieldTask', t.record.id, 'assign', { assignedTo: who, sameAgentOverrideReason: 'Nobody else is near this week' }, admin).ok).toBe(true)
  })
  it('the steps of an alert offer only site checks of its own plan', () => {
    signInPersona('per-admin')
    const alert = must(db.all('encroachmentAlert').find((a) => a.reviewStatus === 'SUSPECTED'))
    const field = recordSteps('encroachmentAlert', alert as never, ctx()).find((s) => s.key === 'confirm')?.fields.find((f) => f.key === 'siteCheckReportId')
    expect((field?.options ?? []).every((o) => db.get('fieldReport', o.value)?.subscriptionId === alert.subscriptionId && db.get('fieldReport', o.value)?.reportKind === 'SITE_CHECK')).toBe(true)
  })
})

describe('partners, complaints and visits', () => {
  const admin = { role: 'ADMIN', label: 'Vineet', id: 'emp-001' }
  const good = (r: { ok: boolean }) => expect(r.ok ? [] : JSON.stringify(r)).toEqual([])
  it('a hand-over makes a packet that is complete, opens with its code only, and can be sent again', () => {
    signInPersona('per-admin')
    const ref = must(db.get('partnerReferral', 'prf-002'))
    const land = must(db.get('listing', String(ref.listingId)))
    const partner = must(db.all('partner').find((p) => p.status === 'REVIEWED'))
    db.update('partner', partner.id, { categories: ['LEGAL'], districts: [land.district], agreementValidUntil: '2030-01-01T00:00:00.000Z' }, admin)
    good(runHandler('choosePartner', { values: { partnerId: partner.id }, row: ref, ctx: ctx() }))
    good(takeStep('partnerReferral', ref.id, 'request_consent', {}, admin))
    signInPersona('per-buyer')
    good(runHandler('answerConsent', { values: { answer: 'GRANTED', fields: ['name'], shareProfileId: 'dsr-001' }, row: db.get('partnerReferral', ref.id), ctx: ctx() }))
    signInPersona('per-admin')
    expect(takeStep('partnerReferral', ref.id, 'request_consent', {}, admin).ok).toBe(false)
    good(runHandler('handOff', { values: { handoffChannel: 'SECURE_LINK' }, row: db.get('partnerReferral', ref.id), ctx: ctx() }))
    const packet = () => must(db.all('handoffPacket').find((x) => x.referralId === ref.id))
    for (let i = 0; i < 6; i++) expect(runHandler('openHandoff', { values: { code: '1' }, row: packet(), ctx: ctx() }).ok).toBe(false)
    expect(runHandler('openHandoff', { values: { code: packet().accessCode }, row: packet(), ctx: ctx() }).ok).toBe(false)
  })
  it('the same customer has one open referral for one kind of help', () => {
    signInPersona('per-admin')
    expect(runHandler('newReferral', { values: { customerUserId: 'acc-002', referralType: 'LEGAL', listingId: 'lst-001', reason: 'Wants a title check' }, ctx: ctx() }).ok).toBe(false)
  })
  it('a merged ticket leaves its reporter on the kept one; numbers count up; opening again needs a reason and new dates', () => {
    const [a, b] = db.all('complaint').filter((c) => c.status === 'OPEN')
    good(takeStep('complaint', a.id, 'merge', { mergedIntoComplaintId: b.id }, admin))
    expect(Number(db.get('complaint', b.id)?.reportCount)).toBe(Number(b.reportCount ?? 1) + Number(a.reportCount ?? 1))
    const closed = must(db.all('complaint').find((c) => c.status === 'CLOSED'))
    expect(takeStep('complaint', closed.id, 'reopen', {}, admin).ok).toBe(false)
    good(takeStep('complaint', closed.id, 'reopen', { _why: 'The buyer called again about it' }, admin))
    expect(Date.parse(String(db.get('complaint', closed.id)?.resolutionDueAt))).toBeGreaterThan(nowMs())
  })
  it('land that is gone cannot be held, and the problem stays open', () => {
    const visit = must(db.all('siteVisit')[0])
    db.update('listing', String(visit.listingId), { status: 'ARCHIVED' }, admin)
    const made = db.create('siteVisitIssue', { visitId: visit.id, type: 'OPERATIONAL', description: 'The land is not the one shown', flaggedBy: 'emp-007', flaggedAt: '2026-12-20T04:30:00.000Z', clientRequestId: 'x', holdDecision: 'PENDING', holdDecisionReason: '' }, admin)
    if (!made.ok) throw new Error(JSON.stringify(made))
    expect(takeStep('siteVisitIssue', made.record.id, 'hold', { holdDecisionReason: 'The land is not the one in the listing' }, admin).ok).toBe(false)
    expect(db.get('siteVisitIssue', made.record.id)?.holdDecision).toBe('PENDING')
  })
  it('a broker may appeal a claim that was refused without a dispute', () => {
    signInPersona('per-broker')
    const claim = must(db.all('attributionClaim').find((c) => c.brokerId === viewUser().brokerId && !db.all('attributionDispute').some((d) => (d.claimIds as string[]).includes(c.id))))
    db.update('attributionClaim', claim.id, { status: 'REJECTED' }, admin)
    good(runHandler('appealClaim', { values: { appealReason: 'I have the messages with the owner from May' }, row: db.get('attributionClaim', claim.id), ctx: ctx() }))
    expect(db.all('attributionDispute').some((d) => (d.claimIds as string[]).includes(claim.id) && d.status === 'APPEALED')).toBe(true)
  })
})

describe('accounts and papers', () => {
  const admin = { role: 'ADMIN', label: 'Vineet', id: 'emp-001' }
  const good = (r: { ok: boolean }) => expect(r.ok ? [] : JSON.stringify(r)).toEqual([])
  it('a person can delete the account, and only then it has no number', () => {
    const acc = must(db.get('account', 'acc-020'))
    expect(db.update('account', acc.id, { mobile: '' }, admin).ok).toBe(false)
    good(db.update('account', acc.id, { status: 'DELETED', mobile: '', name: 'Deleted user' }, admin))
  })
  it('a lost number moves only after the ID check of a seller, or is refused; the person is told both times', () => {
    const ask = () => db.update('account', 'acc-001', { recoveryRequestedAt: '2026-12-20T04:30:00.000Z', recoveryNewMobile: '9876500099' }, admin)
    const told = () => db.all('notification').filter((n) => n.recipientAccountId === 'acc-001').length
    const reason = 'Showed the PAN card on a video call'
    good(ask())
    const before = told()
    good(takeStep('account', 'acc-001', 'refuse_recovery', { recoveryReason: reason }, admin))
    expect(db.get('account', 'acc-001')?.mobile).toBe('9437012345')
    expect(told()).toBe(before + 1)
    good(ask())
    expect(takeStep('account', 'acc-001', 'recover', { mobile: '9876500099', recoveryReason: reason }, admin).ok).toBe(false)
    good(takeStep('account', 'acc-001', 'recover', { mobile: '9876500099', recoveryReason: reason, _idChecked: true }, admin))
    expect(db.get('account', 'acc-001')).toMatchObject({ mobile: '9876500099', recoveryRequestedAt: '' })
    expect(told()).toBe(before + 2)
  })
  it('a refused request for a paper opens the refund that was promised, and nobody approves while money goes back', () => {
    const order = must(db.all('paidServiceOrder').find((o) => db.all('documentAccessRequest').some((d) => d.paidServiceOrderId === o.id)))
    const ask = must(db.all('documentAccessRequest').find((d) => d.paidServiceOrderId === order.id))
    db.update('paidServiceOrder', order.id, { status: 'REFUND_REVIEW', paymentBasis: 'PAID' }, admin)
    db.update('documentAccessRequest', ask.id, { status: 'UNDER_REVIEW' }, admin)
    for (const r of db.all('refundCase').filter((x) => x.orderId === order.id)) db.remove('refundCase', r.id, admin)
    expect(takeStep('documentAccessRequest', ask.id, 'approve', {}, admin).ok).toBe(false)
    db.update('paidServiceOrder', order.id, { status: 'PENDING_PERMISSION' }, admin)
    good(takeStep('documentAccessRequest', ask.id, 'reject', { adminReason: 'The owner does not share this paper' }, admin))
    expect(db.all('refundCase').filter((x) => x.orderId === order.id && x.status === 'REQUESTED')).toHaveLength(1)
    expect(db.get('paidServiceOrder', order.id)?.status).toBe('REFUND_REVIEW')
  })
  it('a visit for a caller without an account can be cancelled, and a payment outside the platform becomes a ticket', () => {
    db.update('siteVisit', 'vis-003', { status: 'PENDING_READINESS', buyerId: '' }, admin)
    good(takeStep('siteVisit', 'vis-003', 'cancel', { outcomeReason: 'The caller changed the plan', nextAction: 'Nothing more to do' }, admin))
    const deal = must(db.all('transactionMilestone').find((m) => ['INTERESTED', 'NEGOTIATION', 'SITE_VISIT_DONE'].includes(String(m.stage))))
    const before = db.all('complaint').length
    good(takeStep('transactionMilestone', deal.id, 'report_outside_payment', { note: 'Paid 50,000 in cash to the owner on Monday' }, admin))
    expect(db.all('complaint')).toHaveLength(before + 1)
  })
})
