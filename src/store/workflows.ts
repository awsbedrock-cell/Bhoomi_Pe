/**
 * store/workflows.ts — cross-entity events from the PRDs (what the backend does on Pub/Sub today).
 * Each workflow is a named sequence of store writes, so every write still passes the entity's
 * spec + rules + audit. Screens call these instead of chaining writes themselves.
 */
import { db, type Actor, type WriteResult } from './store'
import type { EntityRecord } from '../lib/entity'
import { S } from '../strings/en'

export type HubInput = {
  actionType: string
  listingId: string
  buyerAccountId: string
  name: string
  mobile: string
  budget: number | null
  timeline: string
  question: string
  consent: boolean
  docId?: string
}

const fail = (errors: string[]): WriteResult => ({ ok: false, fieldErrors: {}, errors })

/**
 * Request Hub submission (Request Hub — Serious Buyer Actions). Creates the BuyerLead, then the
 * downstream record each action type starts:
 *   SITE_VISIT      → SiteVisit REQUESTED (Site Visit Coordination, source HUB_REQUEST)
 *   FINANCING       → FinancingNeedRecord PENDING_SUPPORT_CALL (Financing Need Capture)
 *   BOOKING         → TransactionMilestone INTERESTED (Milestone TR-001)
 *   DOCUMENT_ACCESS → PaidServiceOrder AWAITING_PAYMENT + DocumentAccessRequest PENDING_PAYMENT (Document Access PD-002)
 */
export function submitHubRequest(input: HubInput, actor: Actor): WriteResult {
  const lead = db.create(
    'buyerLead',
    {
      buyerAccountId: input.buyerAccountId,
      name: input.name,
      mobile: input.mobile,
      actionType: input.actionType,
      listingId: input.listingId,
      source: 'APP_PDP',
      budget: input.budget,
      timeline: input.timeline,
      question: input.question,
      consent: input.consent,
      status: 'ROUTED',
      intentLevel: input.actionType === 'BOOKING' ? 'BOOKING_STAGE' : 'INTERESTED',
      routedBrokerId: '',
      adminNote: '',
    },
    actor,
  )
  if (!lead.ok) return lead
  const leadId = lead.record.id
  const now = new Date().toISOString()

  if (input.actionType === 'SITE_VISIT') {
    const slot = new Date(Date.now() + 3 * 86_400_000).toISOString()
    db.create('siteVisit', { listingId: input.listingId, leadId, buyerId: input.buyerAccountId, source: 'HUB_REQUEST', status: 'REQUESTED', requestedSlotAt: slot, locationClear: false, hostAgreed: false, hostParty: '', coordinatorAvailable: false, buyerConfirmed: false, hostConfirmed: false }, actor)
  }
  if (input.actionType === 'FINANCING') {
    db.create('financingNeed', { leadId, listingId: input.listingId, buyerId: input.buyerAccountId, needSignal: 'UNKNOWN', budget: input.budget, ownContribution: null, checklistHave: [], handoffCandidate: false, supportNote: '', status: 'PENDING_SUPPORT_CALL' }, actor)
  }
  if (input.actionType === 'BOOKING') {
    db.create('transactionMilestone', { leadId, listingId: input.listingId, buyerId: input.buyerAccountId, brokerAttributionId: '', stage: 'INTERESTED', stale: false, note: '', nextAction: S.workflows.bookingNextAction, nextActionOwner: S.workflows.bookingNextOwner, dropReason: '', documentGate: 'WARN', disputeGate: 'PASS', visitGate: 'WARN', paymentGate: 'BLOCKED', estimatedNextContact: '', updatedAt: now }, actor)
  }
  if (input.actionType === 'DOCUMENT_ACCESS') {
    if (!input.docId) return fail([S.workflows.pickDocument])
    const pkg = db.all('servicePackage').find((p) => p.serviceType === 'DOCUMENT_PACKAGE' && p.status === 'ACTIVE')
    if (!pkg) return fail([S.workflows.noPackage])
    const order = db.create('paidServiceOrder', { buyerId: input.buyerAccountId, serviceType: 'DOCUMENT_PACKAGE', packageName: pkg.name, listingId: input.listingId, amountInr: pkg.amountInr, status: 'AWAITING_PAYMENT', statusBeforeReview: '', paymentBasis: 'NONE', termsAccepted: false, waiverReason: '' }, actor)
    if (order.ok) db.create('documentAccessRequest', { docId: input.docId, listingId: input.listingId, buyerId: input.buyerAccountId, status: 'PENDING_PAYMENT', paidServiceOrderId: order.record.id, watermarkRef: '', adminReason: '', requestedAt: now, decidedAt: '', expiresAt: '' }, actor)
  }
  return lead
}

/** Report button → complaint ticket (Complaint Management BR-006, source REPORT_BUTTON). */
export function reportListingIssue(listingId: string, accountId: string, complaintType: string, description: string, actor: Actor): WriteResult {
  const next = db.all('complaint').length + 1
  return db.create(
    'complaint',
    {
      ticketNo: `C-${String(next).padStart(6, '0')}`,
      complaintType,
      source: 'REPORT_BUTTON',
      listingId,
      complainantAccountId: accountId,
      priority: 'NORMAL',
      status: 'OPEN',
      ownerId: '',
      description,
      decisionAction: '',
      decisionReason: '',
      communicationComplete: false,
      closureOutcome: '',
      closureReason: '',
      reportCount: 1,
      reopenedCount: 0,
    },
    actor,
  )
}

/** Save / unsave (Share & Save). Guests save against the device session. */
export function toggleSave(listingId: string, buyerId: string, sessionId: string, actor: Actor): void {
  const existing = db.all('savedListing').find((s) => s.listingId === listingId && !s.deletedAt && (buyerId ? s.buyerId === buyerId : s.sessionId === sessionId))
  if (existing) db.update('savedListing', existing.id, { deletedAt: new Date().toISOString() }, actor)
  else db.create('savedListing', { listingId, buyerId, sessionId: buyerId ? '' : sessionId, savedAt: new Date().toISOString(), deletedAt: '' }, actor)
}

/** Broker shares a live listing (Verified Property Marketing Assets). */
export function recordBrokerShare(broker: EntityRecord, listingId: string, channel: string, cardLanguage: string, actor: Actor): WriteResult {
  return db.create('brokerShareEvent', { brokerId: broker.id, listingId, channel, cardLanguage, brokerIsVerifiedAtShare: Boolean(broker.isVerified), refAttached: true, clicks: 0 }, actor)
}

/** Sign-up completion (User Onboarding PD-001, PD-002, PD-018): one account per phone number. */
export function completeSignup(input: { name: string; mobile: string; language: string; intent: string; sellIntent: string }, actor: Actor): WriteResult {
  const journeys = input.intent === 'SELL' ? (input.sellIntent === 'AS_BROKER' ? ['BROKER', 'BUYER'] : ['SELLER', 'BUYER']) : ['BUYER']
  return db.create('account', { name: input.name, mobile: input.mobile, language: input.language, email: '', journeys, signInMethods: ['PHONE_OTP'], sellIntent: input.intent === 'SELL' ? input.sellIntent : '', status: 'ACTIVE', nameLocked: false, termsVersion: 'v1', assistedBy: '', suspendedReason: '' }, actor)
}
