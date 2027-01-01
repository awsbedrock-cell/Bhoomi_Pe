/**
 * store/steps.ts — taking a step of a record. What a step needs and does is data in data/<entity>.ts; a few steps
 * also have to look at several records at once, and that part is here. Everything happens together or not at all.
 */
import { nowIso, nowMs } from '../lib/clock'
import type { EntityRecord } from '../lib/entity'
import type { EntityKey } from './registry'
import { db, inOneStep, nothingLost, type Actor, type WriteResult } from './store'
import { attributionFor } from './workflows'

type Values = Record<string, unknown>
const s = (v: unknown): string => (v == null ? '' : String(v))
const list = (v: unknown): string[] => (Array.isArray(v) ? v.map(String) : [])
const newest = (key: EntityKey, test: (r: EntityRecord) => boolean) => db.all(key).find(test) // new rows are put first
const DAY = 86_400_000

/** The three checks of a deal as they stand now (Milestone FR-003). The payment check stays blocked in this phase. */
export function dealChecks(m: EntityRecord): { documentGate: string; disputeGate: string; visitGate: string } {
  const ror = db.all('listingDocument').filter((d) => d.listingId === m.listingId && d.documentType === 'ROR')
  const fight = db.all('attributionDispute').some((d) => d.listingId === m.listingId && ['OPEN', 'PENDING', 'ESCALATED', 'APPEALED'].includes(s(d.status)))
    || db.all('verificationNextAction').some((a) => a.listingId === m.listingId && a.decision === 'DISPUTE' && a.status === 'OPEN')
    || db.all('complaint').some((c) => c.listingId === m.listingId && c.priority === 'CRITICAL' && !['CLOSED', 'MERGED'].includes(s(c.status)))
  const seen = db.all('siteVisit').some((v) => v.listingId === m.listingId && v.status === 'COMPLETED' && (m.leadId ? v.leadId === m.leadId || v.buyerId === m.buyerId : v.buyerId === m.buyerId))
  const over = (gate: string) => db.all('gateCheckOverride').some((o) => o.gate === gate && db.get('milestoneGateCheck', s(o.gateCheckId))?.milestoneId === m.id)
  const now = (gate: string, state: string) => (state === 'FAIL' && over(gate) ? 'WARN' : state)
  return {
    documentGate: now('DOCUMENT', ror.some((d) => d.reviewStatus === 'APPROVED') ? 'PASS' : ror.length && ror.every((d) => d.reviewStatus === 'REJECTED') ? 'FAIL' : 'WARN'),
    disputeGate: now('DISPUTE', fight ? 'FAIL' : 'PASS'), visitGate: seen ? 'PASS' : 'WARN',
  }
}

/** The customer's yes to this referral, while it counts. */
export const agreed = (r: { id: string }): boolean => db.all('referralConsent').some((c) => c.referralId === r.id && c.decision === 'GRANTED' && !c.withdrawnAt && (!c.expiresAt || Date.parse(s(c.expiresAt)) > nowMs()))

/** What a step adds to the answers before the rules look at them. */
const PREPARE: Record<string, (row: EntityRecord, values: Values) => Values> = {
  // The outcome goes out in approved words; support may only add to them (Complaints TR-012).
  'complaint.send_outcome': (_, v) => ({ ...v, _message: [s(db.get('outcomeTemplate', s(v._templateId))?.body), s(v._message).trim()].filter(Boolean).join('\n') }),
}

/** A decision keeps which hints the person had read (AI Assist FR-007). */
function keepHints(l: EntityRecord, _: EntityRecord, actor: Actor): WriteResult | void {
  const made = newest('verificationDecision', (d) => d.listingId === l.id)
  for (const h of db.all('aiSuggestion').filter((x) => x.listingId === l.id && !['SUPPRESSED', 'DISCARDED'].includes(s(x.state)))) {
    const read = db.all('aiSuggestionView').some((v) => v.suggestionId === h.id && v.userId === actor.id)
    const r = db.create('aiDecisionLink', { decisionType: 'VERIFICATION', decisionId: made?.id ?? l.id, suggestionId: h.id, deciderId: actor.id ?? '', viewedByDecider: read, actionsSnapshot: JSON.stringify({ answer: s(h.reviewerAction) }), linkedAt: nowIso() }, actor)
    if (!r.ok) return r
  }
}

/** Looked at before the step: an answer stops it. */
const BEFORE: Record<string, (row: EntityRecord, values: Values, actor: Actor) => string | void> = {
  'transactionMilestone.initiate_booking': (m, _, actor) => {
    // The result is kept also when the step is then refused, so an Admin sees which check failed.
    const gates = dealChecks(m)
    db.update('transactionMilestone', m.id, { ...gates, updatedAt: nowIso() }, actor)
    db.create('milestoneGateCheck', { milestoneId: m.id, transitionId: '', ...gates, paymentGate: 'BLOCKED', checkedAt: nowIso() }, actor)
  },
  'monitoringSubscription.activate': (m) => {
    const cap = Number(db.all('appSetting')[0]?.monitoringPlansPerAgent ?? 40)
    const busy = db.all('monitoringSubscription').filter((x) => x.status === 'ACTIVE' && x.opsOwnerId && x.opsOwnerId === m.opsOwnerId).length
    return busy >= cap ? `This person looks after ${busy} plans already. The limit is ${cap}. Pick somebody else.` : undefined
  },
  // Sellers and brokers prove who they are with Aadhaar again before the account moves (User Onboarding PD-029).
  'account.recover': (a, v) => (list(a.journeys).some((j) => j !== 'BUYER') && v._idChecked !== true ? 'This person sells land or works as a broker. Do the Aadhaar check again first, and tick it here.' : undefined),
  'siteVisitIssue.hold': (i) => {
    const land = db.get('listing', s(db.get('siteVisit', s(i.visitId))?.listingId))
    return !land || ['ARCHIVED', 'REJECTED'].includes(s(land.status)) ? 'The hold could not be applied: this land is not on BhoomiPe any more. Try again when it is back, or decide that no hold is needed.' : undefined
  },
  'complaint.merge': (_, v) => (['CLOSED', 'MERGED'].includes(s(db.get('complaint', s(v.mergedIntoComplaintId))?.status)) ? 'The ticket to keep is closed or merged already. Pick an open one.' : undefined),
  'partnerReferral.request_consent': (r) => (r.status === 'CONSENT_GRANTED' && agreed(r) ? 'The customer has agreed already, and the yes still counts.' : undefined),
  'permissionChangeRequest.apply': (r) => (r.expiresAt && Date.parse(s(r.expiresAt)) < nowMs() ? 'This request is older than 7 days and has expired. Ask again.' : undefined),
  // Another person looks, so that nobody checks their own report (Remote Monitoring TR-012).
  'monitoringFieldTask.assign': (t, values) => {
    if (t.kind !== 'SITE_CHECK') return
    const who = s(values.assignedTo)
    const before = db.all('encroachmentAlert').filter((a) => a.subscriptionId === t.subscriptionId && ['PENDING', 'SUSPECTED'].includes(s(a.reviewStatus))).some((a) => db.get('fieldReport', s(a.sourceReportId))?.reportedBy === who)
    return before && s(values.sameAgentOverrideReason).trim().length < 10 ? 'This person wrote the first report. Pick somebody else, or write why nobody else can go (at least 10 letters).' : undefined
  },
  // After a suspension the old review does not count any more (Partner Panel §17).
  'partner.review': (p) => (p.suspendedAt && !db.all('partnerReview').some((r) => r.partnerId === p.id && r.outcome === 'APPROVED' && s(r.recordedAt) > s(p.suspendedAt)) ? 'This partner was suspended. Another Admin must first record a new review that passed.' : undefined),
  'siteVisit.schedule': (v, values) => {
    const at = Date.parse(s(values.scheduledAt ?? v.scheduledAt))
    const who = s(values.coordinatorUserId ?? v.coordinatorUserId)
    const clash = db.all('siteVisit').find((x) => x.id !== v.id && x.status === 'SCHEDULED' && x.coordinatorUserId === who && Math.abs(Date.parse(s(x.scheduledAt)) - at) < 2 * 3_600_000)
    return clash && values._clash !== true ? `This person has another visit within two hours (${s(db.get('listing', s(clash.listingId))?.title)}). Change the time, or tick “Plan it anyway”.` : undefined
  },
}

/** A claim that counts has a deal (Dispute Resolution FR-003, Deal Dashboard FR-001). */
export function dealFor(claim: EntityRecord | undefined, actor: Actor): WriteResult | void {
  if (!claim?.listingId || db.all('deal').some((d) => d.attributionClaimId === claim.id)) return
  return db.create('deal', { attributionClaimId: claim.id, brokerId: claim.brokerId, listingId: claim.listingId, stage: 'LEAD', previousStage: '', status: 'ACTIVE', commissionStatus: 'PENDING_RULE', blockerCategory: '', internalNotes: '', updatedAt: nowIso(), lastUpdatedByAdminId: actor.id ?? '' }, actor)
}
const tellBrokers = (d: EntityRecord, actor: Actor): WriteResult | void => {
  const won = ['WINNER', 'SPLIT_MANUAL'].includes(s(d.outcome)) && d.status === 'RESOLVED' ? s(d.winningClaimId) : ''
  for (const id of list(d.claimIds)) {
    const claim = db.get('attributionClaim', id)
    if (claim) db.notify({ recipientBrokerId: s(claim.brokerId), title: id === won ? 'The dispute is decided: your claim counts' : 'The dispute is decided: your claim does not count', body: id === won ? 'You find the deal under “My deals”.' : 'You can appeal within 30 days.', link: `/broker/claims/${id}` })
  }
  return won ? dealFor(db.get('attributionClaim', won), actor) : undefined
}
/** Done with the step. A failed write undoes the step. */
const AFTER: Record<string, (row: EntityRecord, before: EntityRecord, actor: Actor) => WriteResult | void> = {
  ...Object.fromEntries(['visit_requested', 'visit_completed', 'negotiation', 'booking', 'drop', 'flag_dispute', 'dispute_resolved', 'commission_paid'].map((a) => [`deal.${a}`, (d: EntityRecord) => {
    db.notify({ recipientBrokerId: s(d.brokerId), title: 'Your deal has moved', body: s(db.get('listing', s(d.listingId))?.title), link: `/broker/deals/${d.id}` })
  }])),
  // Whoever reported the same stays known on the ticket that is kept.
  'complaint.merge': (c, _, actor) => {
    const kept = db.get('complaint', s(c.mergedIntoId))
    if (!kept) return
    const who = s(db.get('account', s(c.complainantAccountId))?.name)
    const note = db.create('complaintNote', { complaintId: kept.id, body: `${s(c.ticketNo)} was merged into this ticket.${who ? ` Also reported by ${who}.` : ''}`, authorId: actor.id ?? '', createdAt: nowIso() }, actor)
    if (!note.ok) return note
    return db.update('complaint', kept.id, { reportCount: Number(kept.reportCount ?? 1) + Number(c.reportCount ?? 1), complainantAccountId: s(kept.complainantAccountId) || s(c.complainantAccountId) }, actor)
  },
  // The buyer was promised the fee back in full when a request is refused (Document Access PD-002).
  'documentAccessRequest.reject': (d, _, actor) => {
    const order = db.get('paidServiceOrder', s(d.paidServiceOrderId))
    if (order?.paymentBasis !== 'PAID' || db.all('refundCase').some((r) => r.orderId === order.id && r.status !== 'DENIED')) return
    const tx = db.all('paymentTransaction').find((t) => t.orderId === order.id && t.status === 'SUCCESS')
    const made = db.create('refundCase', { orderId: order.id, reason: 'SERVICE_NOT_DELIVERABLE', amountInr: order.amountInr, status: 'REQUESTED', decidedBy: '', executedBy: '', decisionReason: '', requestedBy: actor.id ?? '', transactionId: s(tx?.id) }, actor)
    return made.ok ? db.transition('paidServiceOrder', order.id, 'refund_review', {}, { role: 'SYSTEM', label: 'BhoomiPe', id: '' }) : made
  },
  // The old number is told by SMS in the real service; here it is kept in the staff log.
  'account.recover': (a, before, actor) => db.create('auditLog', { actorId: actor.id ?? '', actorLabel: actor.label, actorRole: actor.role, action: 'account.old_number_told', targetType: 'account', targetId: a.id, fromState: '', toState: '', result: 'ALLOWED', detail: `SMS to the number that ends in ${s(before.mobile).slice(-4)}: your account moves to a new number`, createdAt: nowIso() }, actor),
  'listing.verify': keepHints,
  'listing.reject': keepHints,
  'listing.hold': keepHints,
  'listing.request_info': keepHints,
  // A new version replaces the one on sale; orders keep the version they bought.
  'servicePackage.activate': (p, _, actor) => {
    for (const old of db.all('servicePackage').filter((x) => x.id !== p.id && p.packageKey && x.packageKey === p.packageKey && x.status === 'ACTIVE')) {
      const r = db.update('servicePackage', old.id, { status: 'RETIRED', onSaleTo: nowIso() }, actor)
      if (!r.ok) return r
    }
    return db.update('servicePackage', p.id, { approvedBy: actor.id ?? '', approvedAt: nowIso() }, actor)
  },
  'attributionDispute.resolve': (d, _, actor) => tellBrokers(d, actor),
  'attributionDispute.resolve_escalated': (d, _, actor) => tellBrokers(d, actor),
  'attributionDispute.reject': (d, _, actor) => tellBrokers(d, actor),
  'attributionDispute.reject_escalated': (d, _, actor) => tellBrokers(d, actor),
  'buyerLead.route_booking': (l, _, actor) => {
    const m = newest('transactionMilestone', (x) => x.leadId === l.id)
    return m ? db.update('transactionMilestone', m.id, { brokerAttributionId: attributionFor(s(l.listingId), s(l.mobile)) }, actor) : undefined
  },
  'transactionMilestone.override_checks': (m, was, actor) => {
    const made = newest('gateCheckOverride', (o) => db.get('milestoneGateCheck', s(o.gateCheckId))?.milestoneId === m.id)
    const failed = [['DOCUMENT', was.documentGate], ['DISPUTE', was.disputeGate]].filter(([, v]) => v === 'FAIL').map(([k]) => s(k))
    if (!made || !failed.length) return
    const first = db.update('gateCheckOverride', made.id, { gate: failed[0] }, actor)
    return first.ok && failed[1] ? db.create('gateCheckOverride', { gateCheckId: made.gateCheckId, gate: failed[1], adminId: made.adminId, reason: made.reason }, actor) : first
  },
  /** The visits of the whole term are planned at once, at the pace of the plan (Remote Monitoring TR-008). */
  'monitoringSubscription.activate': (m, _, actor) => {
    const plan = db.get('monitoringPlan', s(m.planId))
    const every = Number(plan?.visitIntervalDays ?? { MONTHLY: 30, QUARTERLY: 90, HALF_YEARLY: 180 }[s(m.visitFrequency)] ?? 90)
    const first = newest('monitoringFieldTask', (t) => t.subscriptionId === m.id && t.kind === 'ROUTINE')
    const on = (n: number) => new Date(nowMs() + n * every * DAY).toISOString()
    if (first) { const r = db.update('monitoringFieldTask', first.id, { dueDate: on(1) }, actor); if (!r.ok) return r }
    for (let n = 2; n * every <= Number(plan?.termDays ?? 365); n++) {
      const r = db.create('monitoringFieldTask', { subscriptionId: m.id, listingId: m.listingId, kind: 'ROUTINE', dueDate: on(n), assignedTo: '', status: 'SCHEDULED', requestedByOwner: false, createdBy: actor.id ?? '' }, actor)
      if (!r.ok) return r
    }
  },
}

/** Takes a step of a record, with everything that belongs to it. */
export function takeStep(key: EntityKey, id: string, action: string, values: Values, actor: Actor): WriteResult {
  return nothingLost(`${key}.${action}`, () => stepOf(key, id, action, values, actor))
}
function stepOf(key: EntityKey, id: string, action: string, values: Values, actor: Actor): WriteResult {
  const row = db.get(key, id)
  const given = row ? PREPARE[`${key}.${action}`]?.(row, values) ?? values : values
  const may = row && (BEFORE[`${key}.${action}`]?.(row, given, actor) ?? '')
  if (may) return { ok: false, errors: [may], fieldErrors: {} }
  const before = db.get(key, id)
  return inOneStep((): WriteResult => {
    const r = db.transition(key, id, action, given, actor)
    if (!r.ok || !before) return r
    const more = AFTER[`${key}.${action}`]?.(r.record, before, actor)
    return more && !more.ok ? more : r
  })
}

/** Requests nobody decided in 7 days end by themselves (Access Control PD-004). */
export function endOldRequests(): void {
  for (const r of db.all('permissionChangeRequest').filter((x) => x.status === 'PENDING' && x.expiresAt && Date.parse(s(x.expiresAt)) < nowMs())) {
    db.update('permissionChangeRequest', r.id, { status: 'EXPIRED' }, { role: 'SYSTEM', label: 'System' })
  }
}
