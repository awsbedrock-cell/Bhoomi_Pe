/**
 * store/workflows.ts — cross-entity events from the PRDs (what the backend does on Pub/Sub today).
 * Each workflow is a named sequence of store writes, so every write still passes the entity's
 * spec + rules + audit. Screens call these instead of chaining writes themselves.
 */
import { db, type Actor, type WriteResult } from './store'
import type { EntityRecord } from '../lib/entity'
import { S } from '../strings/en'
import { BLOCKED_CLAIMS } from '../data/brokerShareEvent'
import { APPEAL_LIMIT, APPEAL_WINDOW_DAYS } from '../data/attributionDispute'
import { fill } from '../lib/format'
import { brand } from '../config/brand'
import { TERMS_VERSION } from '../data/account'
import { COMPLETION_BANDS } from '../data/completionItem'
import { HOLDING_REASONS, REPORT_REASONS, REPORT_TO_TYPE, REPORTS_PER_DAY } from '../data/complaint'
import { DUPLICATE_WINDOW_HOURS, SPAM_LIMIT_PER_HOUR } from '../data/buyerLead'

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
  /** Site visit: the one date and time the buyer picked (Site Visit PD-005). */
  visitSlotAt?: string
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
/**
 * Who gets a lead (Lead Routing PD-002…PD-006): the listing's own broker first; otherwise verified brokers covering
 * the pincode, then the district, scored with the admin weights; a broker with no history starts neutral. One broker at a time.
 */
/** Why a broker was chosen, in words support can read out (Lead Routing BR-004, US-004). */
export function routingWhy(listing: EntityRecord, b: EntityRecord): string {
  if (listing.brokerId === b.id) return S.workflows.whyOwnBroker
  return fill(S.workflows.whyArea, { closure: String(b.closureRatePercent || routingSettings().neutral.closurePercent), hours: String(b.responseTimeHours || routingSettings().neutral.responseHours), rating: String(b.rating || routingSettings().neutral.rating), new: b.closureRatePercent ? '' : S.workflows.whyNeutral })
}

export function pickBroker(listing: EntityRecord, exclude: readonly string[]): EntityRecord | undefined {
  const eligible = (b: EntityRecord) => b.isVerified && b.status === 'KYC_APPROVED' && !exclude.includes(b.id)
  const own = listing.brokerId ? db.get('broker', String(listing.brokerId)) : undefined
  if (own && eligible(own)) return own
  const pin = String(listing.locationText ?? '').match(/\b\d{6}\b/)?.[0] ?? ''
  const covers = (b: EntityRecord) => {
    const pins = String(b.pincodes ?? '').split(/[,\s]+/).filter(Boolean)
    return b.operatingDistrict === listing.district && (pins.length === 0 || !pin || pins.includes(pin))
  }
  const score = (b: EntityRecord) => {
    const resp = Number(b.responseTimeHours) || routingSettings().neutral.responseHours
    const close = Number(b.closureRatePercent) || routingSettings().neutral.closurePercent
    const rate = Number(b.rating) || routingSettings().neutral.rating
    return routingSettings().weights.response * (1 / resp) * 10 + routingSettings().weights.closure * (close / 10) + routingSettings().weights.rating * rate
  }
  return db.all('broker').filter((b) => eligible(b) && covers(b)).sort((x, y) => score(y) - score(x))[0]
}

/** Support or admin overrides routing with a recorded reason (Lead Routing BR-004, US-004). */
export function overrideRouting(lead: EntityRecord, brokerId: string, reason: string, actor: Actor): WriteResult {
  if (reason.trim().length < 10) return fail([S.workflows.overrideReason])
  const b = db.get('broker', brokerId)
  if (!b || !b.isVerified) return fail([S.workflows.overrideVerified])
  const tried = (lead.triedBrokerIds as string[] | undefined) ?? []
  const res = db.update('buyerLead', lead.id, { routedBrokerId: b.id, triedBrokerIds: [...tried, b.id], routingReason: fill(S.workflows.whyOverride, { who: actor.label, reason: reason.trim() }), brokerRespondBy: respondBy(new Date()).toISOString(), brokerRespondedAt: '' }, actor)
  if (res.ok) db.notify({ recipientBrokerId: b.id, title: S.workflows.leadRoutedTitle, body: String(lead.name), link: '/broker' })
  return res
}

/** Broker marks a routed lead as contacted (Lead Routing PD-005). */
export function markLeadContacted(lead: EntityRecord, actor: Actor): WriteResult {
  return db.update('buyerLead', lead.id, { brokerRespondedAt: new Date().toISOString() }, actor)
}

/**
 * A routed lead whose broker missed the 2 working hours moves to the next broker; if there is none it stays and
 * support is told (Lead Routing PD-007).
 */
export function moveMissedLead(lead: EntityRecord, actor: Actor): WriteResult {
  const listing = db.get('listing', String(lead.listingId))
  const tried = (lead.triedBrokerIds as string[] | undefined) ?? []
  const next = listing ? pickBroker(listing, tried) : undefined
  if (!next) {
    db.notify({ recipientRole: 'SUPPORT', title: S.workflows.noNextBrokerTitle, body: fill(S.workflows.noNextBrokerBody, { lead: String(lead.name) }), link: '/admin/crm' })
    return db.update('buyerLead', lead.id, { adminNote: S.workflows.noNextBrokerNote }, actor)
  }
  const res = db.update('buyerLead', lead.id, { routedBrokerId: next.id, triedBrokerIds: [...tried, next.id], routingReason: `${S.workflows.whyMoved} ${routingWhy(listing as EntityRecord, next)}`, brokerRespondBy: respondBy(new Date()).toISOString(), brokerRespondedAt: '' }, actor)
  if (res.ok) db.notify({ recipientBrokerId: next.id, title: S.workflows.leadRoutedTitle, body: fill(S.workflows.leadRoutedBody, { action: String(lead.actionType), listing: String(listing?.title ?? '') }), link: '/broker' })
  return res
}

export function submitHubRequest(input: HubInput, actor: Actor): WriteResult {
  const now = Date.now()
  const mobile = input.mobile.replace(/\D/g, '').slice(-10)
  const leads = db.all('buyerLead')
  const listing = db.get('listing', input.listingId)

  // Document requests: BhoomiPe's sharing rule decides, and only one active request per document (Document Control FR-003, Document Access BR-004).
  if (input.actionType === 'DOCUMENT_ACCESS') {
    const doc = db.get('listingDocument', input.docId)
    if (!doc) return fail([S.workflows.pickDocument])
    const rule = db.all('documentSharingRule').find((r) => r.documentType === doc.documentType)
    if (!rule || !rule.shareable || doc.accessControl === 'PLATFORM_RESTRICTED') return fail([fill(S.workflows.docRestricted, { brand: brand.name })])
    const active = db.all('documentAccessRequest').some((r) => r.docId === doc.id && r.buyerId === input.buyerAccountId && ['PENDING_PAYMENT', 'UNDER_REVIEW', 'APPROVED'].includes(String(r.status)))
    if (active) return fail([S.workflows.docAlreadyRequested])
  }

  // Duplicate: same mobile + listing + request type within the window updates the existing lead (Request Hub PD-002, FR-001).
  const dup = leads.find((l) => l.mobile === mobile && l.listingId === input.listingId && l.actionType === input.actionType && now - Date.parse(String(l.createdAt)) < DUPLICATE_WINDOW_HOURS * 3_600_000)
  if (dup) return db.update('buyerLead', dup.id, { repeatCount: Number(dup.repeatCount ?? 0) + 1, question: input.question || dup.question }, actor)

  // Spam: more than the limit in an hour is flagged; the buyer still sees success (FR-005).
  const lastHour = leads.filter((l) => l.mobile === mobile && now - Date.parse(String(l.createdAt)) < 3_600_000).length
  const spam = lastHour >= SPAM_LIMIT_PER_HOUR
  // Outside the Phase 1 service area (FR-006).
  const districts = new Set(db.all('geography').filter((g) => g.type === 'DISTRICT').map((g) => g.id))
  const outOfArea = Boolean(listing && !districts.has(String(listing.district)))
  // Site visit only on a live listing, for the one date and time the buyer picked (Site Visit PD-005).
  if (input.actionType === 'SITE_VISIT') {
    if (listing?.status !== 'VERIFIED') return fail([S.workflows.visitNotLive])
    const slot = Date.parse(String(input.visitSlotAt ?? ''))
    if (Number.isNaN(slot) || slot <= now) return fail([S.workflows.visitSlotNeeded])
  }
  const broker = listing ? pickBroker(listing, []) : undefined

  const lead = db.create(
    'buyerLead',
    {
      buyerAccountId: input.buyerAccountId,
      name: input.name,
      mobile,
      actionType: input.actionType,
      listingId: input.listingId,
      source: 'APP_PDP',
      budget: input.budget,
      timeline: input.timeline,
      question: input.question,
      consent: input.consent,
      status: spam ? 'SPAM_SUSPECTED' : 'ROUTED',
      intentLevel: input.actionType === 'BOOKING' ? 'BOOKING_STAGE' : 'INTERESTED',
      routedBrokerId: spam ? '' : String(broker?.id ?? ''),
      triedBrokerIds: broker && !spam ? [broker.id] : [],
      routingReason: broker && listing && !spam ? routingWhy(listing, broker) : spam ? S.workflows.whySpam : S.workflows.whyNone,
      brokerRespondBy: broker && !spam ? respondBy(new Date(now)).toISOString() : '',
      brokerRespondedAt: '',
      visitSlotAt: input.actionType === 'SITE_VISIT' ? new Date(String(input.visitSlotAt)).toISOString() : '',
      outOfArea,
      repeatCount: 0,
      adminNote: '',
    },
    actor,
  )
  if (!lead.ok) return lead
  const leadId = lead.record.id
  const nowIso = new Date(now).toISOString()
  db.track('lead_submitted', { entityId: leadId, action: input.actionType }, actor.role)
  if (spam) {
    db.notify({ recipientRole: 'SUPPORT', title: S.workflows.spamTitle, body: fill(S.workflows.spamBody, { mobile: mobile.slice(-4) }), link: '/admin/crm' })
    return lead
  }
  if (broker) db.notify({ recipientBrokerId: broker.id, title: S.workflows.leadRoutedTitle, body: fill(S.workflows.leadRoutedBody, { action: input.actionType, listing: String(listing?.title ?? '') }), link: '/broker/deals' })
  if (outOfArea) db.notify({ recipientRole: 'SUPPORT', title: S.workflows.outOfAreaTitle, body: String(listing?.locationText ?? ''), link: '/admin/crm' })

  if (input.actionType === 'SITE_VISIT') {
    const slot = new Date(String(input.visitSlotAt)).toISOString()
    db.create('siteVisit', { listingId: input.listingId, leadId, buyerId: input.buyerAccountId, source: 'HUB_REQUEST', status: 'REQUESTED', requestedSlotAt: slot, locationClear: false, hostAgreed: false, hostParty: '', coordinatorAvailable: false, buyerConfirmed: false, hostConfirmed: false, mismatchFlag: false, complaintFlag: false }, actor)
    db.notify({ recipientRole: 'SUPPORT', title: S.workflows.visitTitle, body: String(listing?.title ?? ''), link: '/admin/site-visits' })
  }
  if (input.actionType === 'FINANCING') {
    db.create('financingNeed', { leadId, listingId: input.listingId, buyerId: input.buyerAccountId, needSignal: 'UNKNOWN', budget: input.budget, ownContribution: null, checklistHave: [], handoffCandidate: false, supportNote: '', status: 'PENDING_SUPPORT_CALL' }, actor)
  }
  if (input.actionType === 'BOOKING') {
    db.create('transactionMilestone', { leadId, listingId: input.listingId, buyerId: input.buyerAccountId, brokerAttributionId: '', stage: 'INTERESTED', stale: false, note: '', nextAction: S.workflows.bookingNextAction, nextActionOwner: S.workflows.bookingNextOwner, dropReason: '', blockers: [], documentGate: 'WARN', disputeGate: 'PASS', visitGate: 'WARN', paymentGate: 'BLOCKED', estimatedNextContact: '', agreedPriceInr: null, agreedOn: '', agreedPriceRecordedBy: '', priceDisputed: false, priceDisputeNote: '', ownerKycStatus: 'NOT_CAPTURED', ownerKycRef: '', updatedAt: nowIso }, actor)
  }
  if (input.actionType === 'DOCUMENT_ACCESS') {
    const pkg = db.all('servicePackage').find((p) => p.serviceType === 'DOCUMENT_PACKAGE' && p.status === 'ACTIVE')
    if (!pkg) return fail([S.workflows.noPackage])
    const order = db.create('paidServiceOrder', { buyerId: input.buyerAccountId, serviceType: 'DOCUMENT_PACKAGE', packageName: pkg.name, listingId: input.listingId, amountInr: pkg.amountInr, inclusionsSnapshot: pkg.inclusions, status: 'AWAITING_PAYMENT', statusBeforeReview: '', paymentBasis: 'NONE', termsAccepted: false, waiverReason: '' }, actor)
    if (order.ok) db.create('documentAccessRequest', { docId: input.docId, listingId: input.listingId, buyerId: input.buyerAccountId, status: 'PENDING_PAYMENT', paidServiceOrderId: order.record.id, watermarkRef: '', adminReason: '', requestedAt: nowIso, decidedAt: '', expiresAt: '' }, actor)
  }
  return lead
}

/** Report button → complaint ticket (Complaint Management BR-006, source REPORT_BUTTON). */
export function reportListingIssue(listingId: string, accountId: string, reason: string, description: string, actor: Actor): WriteResult {
  if (!accountId) return fail([S.workflows.reportSignIn])
  const today = db.all('complaint').filter((c) => c.complainantAccountId === accountId && c.source === 'REPORT_BUTTON' && Date.now() - Date.parse(String(c.createdAt)) < 86_400_000).length
  if (today >= REPORTS_PER_DAY) return fail([fill(S.workflows.reportLimit, { n: REPORTS_PER_DAY })])
  const r = (REPORT_REASONS as readonly string[]).includes(reason) ? (reason as (typeof REPORT_REASONS)[number]) : 'OTHER'
  const next = db.all('complaint').length + 1
  const res = db.create(
    'complaint',
    {
      ticketNo: `C-${String(next).padStart(6, '0')}`,
      complaintType: REPORT_TO_TYPE[r],
      reportReason: r,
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
  // Fraud or mismatch: hold the listing for admin review (Complaints PD-008, PD-002).
  const listing = db.get('listing', listingId)
  if (res.ok && (HOLDING_REASONS as readonly string[]).includes(r) && listing?.status === 'VERIFIED') {
    db.update('listing', listingId, { status: 'HOLD', statusReasonCategory: 'TRUST_OR_LEGAL_RISK' }, { role: 'SYSTEM', label: 'Report button', id: '' })
    db.notify({ recipientRole: 'VERIFICATION_LEAD', title: S.workflows.reportHoldTitle, body: String(listing.title), link: `/admin/verification/${listingId}` })
  }
  return res
}

/** Save / unsave (Share & Save). Guests save against the device session. */
export function toggleSave(listingId: string, buyerId: string, sessionId: string, actor: Actor): WriteResult {
  const existing = db.all('savedListing').find((s) => s.listingId === listingId && !s.deletedAt && (buyerId ? s.buyerId === buyerId : s.sessionId === sessionId))
  const res = existing
    ? db.update('savedListing', existing.id, { deletedAt: new Date().toISOString() }, actor)
    : db.create('savedListing', { listingId, buyerId, sessionId: buyerId ? '' : sessionId, savedAt: new Date().toISOString(), deletedAt: '' }, actor)
  db.track(res.ok ? (existing ? 'listing_unsaved' : 'listing_saved') : 'save_failed', { entityId: listingId }, actor.role)
  return res
}

/** Broker shares a live listing (Verified Property Marketing Assets). */
/** A buyer opened a broker-shared link: count a click on that broker's latest share of the listing (Marketing Assets US-002). */
export function recordShareClick(brokerId: string, listingId: string): void {
  const ev = db.all('brokerShareEvent').filter((e) => e.brokerId === brokerId && e.listingId === listingId).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))[0]
  if (ev) db.update('brokerShareEvent', ev.id, { clicks: Number(ev.clicks ?? 0) + 1 }, { role: 'GUEST', label: 'Shared link', id: '' })
  db.track('share_link_opened', { entityId: listingId, brokerId }, 'GUEST')
}

/** Which blocked claims a broker's message makes, if any (Marketing Assets PD-010). */
export function messageClaims(message: string): string[] {
  const m = message.toLowerCase()
  return BLOCKED_CLAIMS.filter((c) => m.includes(c))
}

export function recordBrokerShare(broker: EntityRecord, listingId: string, channel: string, cardLanguage: string, actor: Actor, contact: { name: string; mobile: string } = { name: '', mobile: '' }, personalMessage = ''): WriteResult {
  const boundary = db.all('boundaryGeometry').some((b) => b.listingId === listingId && b.displayApproved)
  const claims = messageClaims(personalMessage)
  const messageStatus = !personalMessage.trim() ? 'NONE' : claims.length ? 'HELD_FOR_REVIEW' : 'SENT'
  const res = db.create('brokerShareEvent', { brokerId: broker.id, listingId, channel, cardLanguage, brokerIsVerifiedAtShare: Boolean(broker.isVerified), refAttached: Boolean(broker.isVerified), clicks: 0, contactName: contact.name, contactMobile: contact.mobile.replace(/\D/g, '').slice(-10), includesBoundary: boundary, personalMessage: personalMessage.trim(), messageStatus, heldReason: claims.length ? fill(S.workflows.claimHeld, { claims: claims.join(', ') }) : '' }, actor)
  if (res.ok && claims.length) db.notify({ recipientRole: 'BROKER_OPS', title: S.workflows.claimHeldTitle, body: personalMessage.slice(0, 120), link: '/admin/brokers' })
  return res
}

/** Has this broker already sent this listing to this contact? (Verified Property Marketing Assets FR-004) */
export function sharedBefore(brokerId: string, listingId: string, mobile: string): boolean {
  const m = mobile.replace(/\D/g, '').slice(-10)
  return Boolean(m) && db.all('brokerShareEvent').some((e) => e.brokerId === brokerId && e.listingId === listingId && e.contactMobile === m)
}

/** Sign-up completion (User Onboarding PD-001, PD-002, PD-018): one account per phone number. */
export function completeSignup(input: { name: string; mobile: string; language: string; intent: string; sellIntent: string }, actor: Actor): WriteResult {
  const journeys = input.intent === 'SELL' ? (input.sellIntent === 'AS_BROKER' ? ['BROKER', 'BUYER'] : ['SELLER', 'BUYER']) : ['BUYER']
  return db.create('account', { name: input.name, mobile: input.mobile, language: input.language, email: '', journeys, signInMethods: ['PHONE_OTP'], recoveryReason: '', sellIntent: input.intent === 'SELL' ? input.sellIntent : '', status: 'ACTIVE', nameLocked: false, termsVersion: TERMS_VERSION, deletionRequestedAt: '', assistedBy: '', suspendedReason: '' }, actor)
}

/** Broker claim with duplicate detection and buyer-lead forwarding (Source Attribution FR-001, FR-002, FR-003). */
export function submitClaim(broker: EntityRecord, data: Record<string, unknown>, actor: Actor): WriteResult {
  const id = String(data.propertyIdentifier ?? '').trim().toLowerCase()
  const buyerMobile = String(data.buyerMobile ?? '').replace(/\D/g, '').slice(-10)
  const same = (c: EntityRecord) =>
    c.type === data.type && ((id && String(c.propertyIdentifier).trim().toLowerCase() === id) || (buyerMobile && c.buyerMobile === buyerMobile) || (data.listingId && c.listingId === data.listingId && c.type === 'LAND_SOURCE'))
  const existing = db.all('attributionClaim').filter((c) => c.status !== 'REJECTED' && same(c))
  if (existing.some((c) => c.brokerId === broker.id)) return fail([S.workflows.claimDuplicateOwn])
  const other = existing.find((c) => c.brokerId !== broker.id)
  const res = db.create('attributionClaim', { ...data, buyerMobile: buyerMobile || data.buyerMobile, brokerId: broker.id, status: 'SUBMITTED', isPayoutEligible: Boolean(broker.isVerified), duplicateOfClaimId: other?.id ?? '', adminReason: '', submittedAt: new Date().toISOString() }, actor)
  if (!res.ok) return res
  if (other) {
    db.create('attributionDispute', { claimIds: [other.id, res.record.id], listingId: String(data.listingId || other.listingId || ''), status: 'OPEN', triggerType: 'AUTO', createdByAdminId: '', outcome: '', winningClaimId: '', decisionReason: '', resolvedAt: '' }, actor)
    db.notify({ recipientRole: 'BROKER_OPS', title: S.workflows.claimDisputeTitle, body: String(data.propertyIdentifier || data.buyerName || ''), link: '/admin/brokers' })
  }
  if (data.type === 'BUYER_LEAD') {
    db.create('buyerLead', { buyerAccountId: '', name: String(data.buyerName ?? ''), mobile: buyerMobile, actionType: 'CALLBACK', listingId: String(data.listingId ?? ''), source: 'BROKER_CLAIM', budget: null, timeline: '', question: String(data.sourceDescription ?? ''), consent: true, status: 'ROUTED', intentLevel: 'INTERESTED', routedBrokerId: broker.id, outOfArea: false, repeatCount: 0, adminNote: fill(S.workflows.claimLeadNote, { claim: res.record.id }) }, actor)
  }
  return res
}

/** Assisted sign-up by a field agent or admin: an invitation, no account until the person confirms by OTP (User Onboarding FR-006, PD-015). */
export function assistedSignup(input: { name: string; mobile: string; journey: 'SELLER' | 'BROKER'; district: string; address: string; agentId: string }, actor: Actor): WriteResult {
  const mobile = input.mobile.replace(/\D/g, '').slice(-10)
  const missing = [!input.district ? S.workflows.assistedDistrict : '', input.journey === 'SELLER' && !input.address.trim() ? S.workflows.assistedAddress : ''].filter(Boolean)
  if (missing.length) return fail(missing)
  if (db.all('account').some((a) => a.mobile === mobile && a.status !== 'DELETED')) return fail([S.workflows.accountExists])
  const acc = db.create('account', { name: input.name, mobile, language: 'OD', email: '', journeys: [input.journey, 'BUYER'], signInMethods: ['PHONE_OTP'], sellIntent: input.journey === 'BROKER' ? 'AS_BROKER' : 'OWN_LAND', status: 'INVITATION_PENDING', nameLocked: false, termsVersion: '', deletionRequestedAt: '', assistedBy: input.agentId, suspendedReason: '', recoveryReason: '' }, actor)
  if (!acc.ok) return acc
  if (input.journey === 'SELLER') {
    const sel = db.create('seller', { accountId: acc.record.id, role: 'OWNER', kycStatus: 'OWNER_CONFIRMATION_PENDING', assistedOnboarding: true, agentId: input.agentId, district: input.district, address: input.address, aadhaarMaskedReference: '', rejectionCount: 0, reapplyAllowedAt: '', sellerReasonCategory: '', internalReason: '' }, actor)
    if (!sel.ok) return sel
  } else {
    const brk = db.create('broker', { accountId: acc.record.id, name: input.name, mobileNumber: mobile, status: 'KYC_PENDING', previousStatus: '', isVerified: false, isPayoutEligible: false, languages: ['OD'], operatingDistrict: input.district, pincodes: '', responseTimeHours: 0, closureRatePercent: 0, rating: 0, rejectionCount: 0, reapplyAllowedAt: '', internalReason: '' }, actor)
    if (!brk.ok) return brk
  }
  return acc
}

/** External field agent access request from the public sign-up link (User Onboarding FR-008, PD-014). */
export function requestFieldAgentAccess(input: { name: string; mobile: string; company: string; area: string; idProof: string }, actor: Actor): WriteResult {
  return db.create('employee', { name: input.name, companyEmail: '', employeeType: 'EXTERNAL_FIELD_AGENT', mobile: input.mobile, role: 'FIELD_AGENT', status: 'PENDING_APPROVAL', teamLeadId: '', createdBy: 'SELF_REQUEST', approvedBy: '', linkedAccountId: '', company: input.company, area: input.area, idProof: input.idProof, deactivationReason: '' }, actor)
}

/**
 * Broker profile creation (self-registration or admin-created) with duplicate detection:
 * same mobile is blocked (PD-003); same name in the same district puts the new profile on hold for Broker Ops (PD-005).
 */
export function registerBroker(data: Record<string, unknown>, actor: Actor): WriteResult {
  const mobile = String(data.mobileNumber ?? '').replace(/\D/g, '').slice(-10)
  const name = String(data.name ?? '').trim().toLowerCase()
  // Same mobile is a hard block: one number, one account (Broker Onboarding PD-003).
  if (mobile && db.all('broker').some((b) => b.mobileNumber === mobile)) return fail([S.workflows.brokerMobileTaken])
  // Same name in the same district is a possible duplicate: held for Broker Ops (PD-005).
  const dup = db.all('broker').find((b) => b.status !== 'KYC_REJECTED' && name && String(b.name).trim().toLowerCase() === name && b.operatingDistrict === data.operatingDistrict)
  const res = db.create('broker', { ...data, ...(dup ? { previousStatus: data.status, status: 'DUPLICATE_REVIEW', internalReason: fill(S.workflows.brokerDuplicate, { id: dup.id }) } : {}) }, actor)
  if (res.ok && dup) db.notify({ recipientRole: 'BROKER_OPS', title: S.workflows.brokerDuplicateTitle, body: String(data.name ?? ''), link: '/admin/kyc' })
  return res
}

/**
 * A broker appeals a dispute decision on one of their claims: at most twice, within 30 days of the decision.
 * The case goes to Leadership or an admin who did not decide it (Dispute Resolution PD-005, BR-002).
 */
export function appealDispute(dispute: EntityRecord, brokerId: string, reason: string, actor: Actor): WriteResult {
  const fail = (m: string): WriteResult => ({ ok: false, fieldErrors: {}, errors: [m] })
  if (!['RESOLVED', 'REJECTED'].includes(String(dispute.status))) return fail(S.workflows.appealNotDecided)
  if (Number(dispute.appealCount ?? 0) >= APPEAL_LIMIT) return fail(S.workflows.appealLimit)
  const decided = Date.parse(String(dispute.resolvedAt))
  if (!Number.isNaN(decided) && Date.now() - decided > APPEAL_WINDOW_DAYS * 86_400_000) return fail(S.workflows.appealWindow)
  if (reason.trim().length < 20) return fail(S.workflows.appealReason)
  const res = db.update('attributionDispute', dispute.id, { status: 'APPEALED', previousStatus: dispute.status, appealCount: Number(dispute.appealCount ?? 0) + 1, appealReason: reason.trim(), appealedByBrokerId: brokerId }, actor)
  if (res.ok) db.notify({ recipientRole: 'LEADERSHIP', title: S.workflows.appealTitle, body: reason.trim().slice(0, 140), link: '/admin/brokers' })
  return res
}

/**
 * The listing's broker or owner records the price agreed offline (Milestone PD-006). Every recording is logged
 * with who entered it; the buyer on the deal can see it and dispute it.
 */
export function recordAgreedPrice(m: EntityRecord, priceInr: number, agreedOn: string, recordedBy: string, actor: Actor): WriteResult {
  if (!['NEGOTIATION', 'BOOKING_INITIATED'].includes(String(m.stage))) return fail([S.workflows.priceStage])
  if (!(priceInr > 0)) return fail([S.workflows.priceNeeded])
  if (!agreedOn) return fail([S.workflows.priceDateNeeded])
  const res = db.update('transactionMilestone', m.id, { agreedPriceInr: priceInr, agreedOn, agreedPriceRecordedBy: recordedBy, priceDisputed: false, priceDisputeNote: '', updatedAt: new Date().toISOString() }, actor)
  if (res.ok && m.buyerId) db.notify({ recipientAccountId: String(m.buyerId), title: S.workflows.priceRecordedTitle, body: S.workflows.priceRecordedBody, link: '/buyer/bookings' })
  return res
}

/** The buyer disputes the recorded price; support checks it before the deal moves on (Milestone PD-006). */
export function disputeAgreedPrice(m: EntityRecord, note: string, actor: Actor): WriteResult {
  if (note.trim().length < 10) return fail([S.workflows.priceDisputeNote])
  const res = db.update('transactionMilestone', m.id, { priceDisputed: true, priceDisputeNote: note.trim(), updatedAt: new Date().toISOString() }, actor)
  if (res.ok) db.notify({ recipientRole: 'SUPPORT', title: S.workflows.priceDisputedTitle, body: note.trim().slice(0, 140), link: '/admin/bookings' })
  return res
}

/** Routing parameters as Admin set them (Lead Routing PD-003, PD-005, PD-006). */
export function routingSettings() {
  const r = db.all('routingSetting')[0] ?? {}
  const n = (k: string, d: number) => (typeof r[k] === 'number' ? Number(r[k]) : d)
  return {
    responseHours: n('responseHours', 2),
    dayStartHour: n('dayStartHour', 8),
    dayEndHour: n('dayEndHour', 21),
    weights: { response: n('weightResponse', 0.4), closure: n('weightClosure', 0.4), rating: n('weightRating', 0.2) },
    neutral: { responseHours: n('neutralResponseHours', 4), closurePercent: n('neutralClosurePercent', 20), rating: n('neutralRating', 3) },
  }
}

/** When a lead routed at `from` must be answered, counting only working hours (Lead Routing PD-005). */
export function respondBy(from: Date): Date {
  const cfg = routingSettings()
  const d = new Date(from)
  let left = cfg.responseHours * 60
  const startOfDay = () => d.setHours(cfg.dayStartHour, 0, 0, 0)
  if (d.getHours() >= cfg.dayEndHour) {
    d.setDate(d.getDate() + 1)
    startOfDay()
  } else if (d.getHours() < cfg.dayStartHour) startOfDay()
  while (left > 0) {
    const end = new Date(d)
    end.setHours(cfg.dayEndHour, 0, 0, 0)
    const avail = (end.getTime() - d.getTime()) / 60000
    if (left <= avail) return new Date(d.getTime() + left * 60000)
    left -= avail
    d.setDate(d.getDate() + 1)
    startOfDay()
  }
  return d
}

/** A listing's completion score from the Admin-set items (Land Listing Submission PD-006, PD-007; Property Page PD-005). */
export function completionScore(listing: EntityRecord, uploadedTypes: readonly string[] = []): { percent: number; missing: { label: string; points: number }[]; band: string } {
  const items = db.all('completionItem').filter((i) => i.active)
  const docs = new Set([...((listing.declaredDocuments as string[] | undefined) ?? []), ...uploadedTypes])
  const has = (key: string) => (key === 'location' ? Boolean(listing.locationText || listing.geoLat) : key === 'plotRefs' ? Boolean(listing.plotRefs) : key === 'price' ? Boolean(listing.askingPriceInr) : docs.has(key))
  const total = items.reduce((a, i) => a + Number(i.points), 0) || 1
  const got = items.filter((i) => has(String(i.key))).reduce((a, i) => a + Number(i.points), 0)
  const percent = Math.round((got / total) * 100)
  const missing = items.filter((i) => !has(String(i.key))).map((i) => ({ label: String(i.label), points: Number(i.points) })).sort((a, b) => b.points - a.points)
  const band = COMPLETION_BANDS.find((b) => percent >= b.min)?.label ?? ''
  return { percent, missing, band }
}

/** Fewer similar live listings nearby than this and the peer comparison is hidden (Seller Demand PD-004). */
export const MIN_PEERS = 2
export type PeerBand = 'ABOVE' | 'SIMILAR' | 'BELOW'

/**
 * How a listing's 7-day demand compares with similar live land nearby (same district, same land type).
 * Only the band is returned — never another listing's numbers or owner (Seller Demand PD-004).
 */
export function peerBands(snapshot: EntityRecord): Record<'visits' | 'shortlists' | 'interest', PeerBand> | null {
  const listing = db.get('listing', String(snapshot.listingId))
  if (!listing) return null
  const peers = db
    .all('listing')
    .filter((l) => l.id !== listing.id && l.status === 'VERIFIED' && l.district === listing.district && l.propertyType === listing.propertyType)
    .map((l) => db.all('demandSnapshot').find((d) => d.listingId === l.id))
    .filter((d): d is EntityRecord => Boolean(d))
  if (peers.length < MIN_PEERS) return null
  const band = (field: string): PeerBand => {
    const vals = peers.map((p) => Number(p[field] ?? 0)).sort((a, b) => a - b)
    const median = vals[Math.floor(vals.length / 2)] || 0
    const mine = Number(snapshot[field] ?? 0)
    return mine > median * 1.2 ? 'ABOVE' : mine < median * 0.8 ? 'BELOW' : 'SIMILAR'
  }
  return { visits: band('visitCount7d'), shortlists: band('shortlistCount7d'), interest: band('qualifiedLeadCount7d') }
}

/**
 * A person asks for their account to be deleted. A seller or broker with live listings or open deals must close them
 * first (User Onboarding PD-020).
 */
export function requestDeletion(accountId: string, actor: Actor): WriteResult {
  const sellerIds = db.all('seller').filter((x) => x.accountId === accountId).map((x) => x.id)
  const brokerIds = db.all('broker').filter((x) => x.accountId === accountId).map((x) => x.id)
  const live = db.all('listing').some((l) => (sellerIds.includes(String(l.sellerId)) || brokerIds.includes(String(l.brokerId))) && ['VERIFIED', 'SUBMITTED', 'UNDER_REVIEW', 'PENDING_INFO', 'HOLD'].includes(String(l.status)))
  const openDeals = db.all('transactionMilestone').some((m) => m.buyerId === accountId && !['CLOSED', 'DROPPED'].includes(String(m.stage))) || db.all('deal').some((d) => brokerIds.includes(String(d.brokerId)) && !['CLOSED', 'LOST'].includes(String(d.status)))
  if (live || openDeals) return fail([S.workflows.deleteBlocked])
  const res = db.update('account', accountId, { deletionRequestedAt: new Date().toISOString() }, actor)
  if (res.ok) db.notify({ recipientRole: 'LEGAL_RISK', title: S.workflows.deleteTitle, body: String(res.record.name), link: '/admin/access' })
  return res
}

/** Accept the current terms version (asked at the next sign-in after a change, PD-025). */
export function acceptTerms(accountId: string, actor: Actor): WriteResult {
  return db.update('account', accountId, { termsVersion: TERMS_VERSION }, actor)
}

/** Guest saves move to the profile on sign-in (Share & Save FR-001, User Onboarding FR-004). */
export function promoteGuestSaves(sessionId: string, accountId: string, actor: Actor): number {
  const saves = db.all('savedListing').filter((s) => s.sessionId === sessionId && !s.buyerId && !s.deletedAt)
  for (const s of saves) {
    const already = db.all('savedListing').some((x) => x.buyerId === accountId && x.listingId === s.listingId && !x.deletedAt)
    if (already) db.update('savedListing', s.id, { deletedAt: new Date().toISOString() }, actor)
    else db.update('savedListing', s.id, { buyerId: accountId, sessionId: '' }, actor)
  }
  if (saves.length) db.track('guest_saves_promoted', { entityId: accountId, count: saves.length }, actor.role)
  return saves.length
}

/** Owner asks for monitoring; area check first (Remote Monitoring FR-001, FR-002). */
export function requestMonitoring(listingId: string, accountId: string, actor: Actor): WriteResult {
  const listing = db.get('listing', listingId)
  const plan = db.all('servicePackage').find((p) => p.serviceType === 'MONITORING_PLAN' && p.status === 'ACTIVE')
  if (!listing || !plan) return fail([S.workflows.noPackage])
  if (db.all('monitoringSubscription').some((m) => m.listingId === listingId && m.status !== 'ENDED')) return fail([S.workflows.monitoringExists])
  const districts = new Set(db.all('geography').filter((g) => g.type === 'DISTRICT').map((g) => g.id))
  const serviceable = districts.has(String(listing.district))
  if (!serviceable) db.create('interestLead', { mobile: String(db.get('account', accountId)?.mobile ?? ''), locationQuery: String(listing.locationText || 'monitoring'), sessionId: '' }, actor)
  return db.create('monitoringSubscription', { listingId, ownerUserId: accountId, source: 'OWNER_REQUEST', planName: plan.name, visitFrequency: 'QUARTERLY', status: serviceable ? 'PENDING_SETUP' : 'NOT_SERVICEABLE', ownershipStatus: 'NOT_CHECKED', serviceable, limited: false, limitationNote: '', opsOwnerId: '', paidServiceOrderId: '', startDate: '', endedReason: '' }, actor)
}

/** One active recheck per property at a time (Monitoring Reports FR-002). */
export function requestRecheck(subscription: EntityRecord, actor: Actor): WriteResult {
  const open = db.all('monitoringFieldTask').some((t) => t.subscriptionId === subscription.id && t.kind === 'RECHECK' && ['SCHEDULED', 'ASSIGNED'].includes(String(t.status)))
  if (open) return fail([S.workflows.recheckOpen])
  const res = db.create('monitoringFieldTask', { subscriptionId: subscription.id, listingId: subscription.listingId, kind: 'RECHECK', dueDate: new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10), assignedTo: '', status: 'SCHEDULED', requestedByOwner: true }, actor)
  if (res.ok) db.notify({ recipientRole: 'FIELD_AGENT', title: S.workflows.recheckTitle, body: String(db.get('listing', String(subscription.listingId))?.title ?? ''), link: '/admin/monitoring' })
  return res
}

/** Verifier asks for a field check (Boundary Validation FR-004, FR-006). */
export function requestFieldCheck(listingId: string, reason: string, note: string, actor: Actor): WriteResult {
  const res = db.create('fieldCheckTask', { listingId, reason, status: 'OPEN', assignedTo: '', outcome: '', note }, actor)
  if (res.ok) db.notify({ recipientRole: 'FIELD_AGENT', title: S.workflows.fieldCheckTitle, body: String(db.get('listing', listingId)?.title ?? ''), link: '/admin/boundary' })
  return res
}

/**
 * Seller edits after submission (Listing Status FR-005, PD-004): price edits on a live listing stay live
 * (up to three in 30 days); any other edit, or a fourth price change, goes back to review.
 */
export function saveListingEdit(listing: EntityRecord, patch: Record<string, unknown>, actor: Actor): WriteResult {
  const priceKeys = ['askingPriceInr', 'priceVisible']
  const changed = Object.keys(patch).filter((k) => JSON.stringify(patch[k]) !== JSON.stringify(listing[k]))
  if (listing.status !== 'VERIFIED' || !changed.length) return db.update('listing', listing.id, patch, actor)
  const onlyPrice = changed.every((k) => priceKeys.includes(k))
  const count = Number(listing.priceChangesLast30d ?? 0) + (changed.some((k) => priceKeys.includes(k)) ? 1 : 0)
  const toReview = !onlyPrice || count > 3
  return db.update('listing', listing.id, { ...patch, priceChangesLast30d: Math.min(count, 3), ...(toReview ? { status: 'SUBMITTED', submittedAt: new Date().toISOString() } : {}) }, actor)
}

/** Notify-me for an under-review document (Document Access FR-005). */
export function notifyMeForDocument(docId: string, listingId: string, accountId: string, sessionId: string, actor: Actor): WriteResult {
  const exists = db.all('notifySubscription').some((n) => n.docId === docId && n.status === 'ACTIVE' && (accountId ? n.accountId === accountId : n.sessionId === sessionId))
  if (exists) return fail([S.workflows.notifyExists])
  return db.create('notifySubscription', { docId, listingId, accountId, sessionId: accountId ? '' : sessionId, status: 'ACTIVE' }, actor)
}

/** Owner / agent adds a geo-tagged photo; it waits for media review (Land Listing Submission FR-003). */
export function addListingPhoto(listingId: string, dataUrl: string, caption: string, planX: number, planY: number, actor: Actor): WriteResult {
  const listing = db.get('listing', listingId)
  return db.create('mediaAsset', { listingId, mediaType: 'PHOTO', view: 'SURROUNDINGS', caption, src: dataUrl.startsWith('data:') ? `upload-${Date.now()}.jpg` : dataUrl, thumbSrc: dataUrl, planX, planY, capturedAt: new Date().toISOString(), geoLat: listing?.geoLat ?? null, geoLng: listing?.geoLng ?? null, credit: S.workflows.ownerPhotoCredit, reviewStatus: 'PENDING', rejectReason: '', uploadedAt: new Date().toISOString() }, actor)
}

/** Verified listings matching a buyer requirement; other accepted districts are used when the preferred one has none (CRM FR-003, FR-007). */
export function matchListings(req: EntityRecord): EntityRecord[] {
  const purpose: Record<string, string[]> = { AGRICULTURAL: ['AGRICULTURAL_LAND', 'FARMHOUSE_LAND'], RESIDENTIAL: ['RESIDENTIAL_PLOT'], COMMERCIAL: ['COMMERCIAL_PLOT'], INVESTMENT: ['AGRICULTURAL_LAND', 'RESIDENTIAL_PLOT', 'COMMERCIAL_PLOT', 'FARMHOUSE_LAND'] }
  const fits = (l: EntityRecord) =>
    l.status === 'VERIFIED' &&
    (!req.landPurpose || (purpose[String(req.landPurpose)] ?? []).includes(String(l.propertyType))) &&
    (!req.budgetMax || !l.askingPriceInr || Number(l.askingPriceInr) <= Number(req.budgetMax) * 1.1)
  const live = db.all('listing').filter(fits)
  const preferred = live.filter((l) => !req.preferredDistrict || l.district === req.preferredDistrict)
  if (preferred.length) return preferred
  const others = (req.additionalDistricts as string[] | undefined) ?? []
  return live.filter((l) => others.includes(String(l.district)))
}

/** Sign-up step 4: the account is created only now — after the OTP and after name + terms (User Onboarding PD-001, PD-018). */
export function createAccountFromSignup(input: { name: string; mobile: string; language: string; inviteId?: string }, actor: Actor): WriteResult {
  const invite = input.inviteId ? db.get('invite', input.inviteId) : undefined
  const res = db.create('account', { name: input.name, mobile: input.mobile, language: input.language, email: '', journeys: ['BUYER'], signInMethods: ['PHONE_OTP'], recoveryReason: '', sellIntent: '', status: 'ACTIVE', nameLocked: false, termsVersion: TERMS_VERSION, deletionRequestedAt: '', assistedBy: invite ? String(invite.helperEmployeeId) : '', suspendedReason: '' }, actor)
  if (res.ok && invite) db.update('invite', invite.id, { status: 'ACCEPTED', acceptedAccountId: res.record.id }, actor)
  return res
}

/** Sign-up steps 5–6: buy or sell, and whose land it is — opens the seller or broker journey (PD-002). */
export function setSignupIntent(accountId: string, intent: string, sellIntent: string, actor: Actor): WriteResult {
  const acc = db.get('account', accountId)
  if (!acc) return { ok: false, fieldErrors: {}, errors: ['Account not found'] }
  const journeys = new Set<string>(acc.journeys as string[])
  if (intent === 'SELL' && sellIntent) journeys.add(sellIntent === 'AS_BROKER' ? 'BROKER' : 'SELLER')
  return db.update('account', accountId, { journeys: [...journeys], sellIntent: intent === 'SELL' ? sellIntent : acc.sellIntent }, actor)
}

/** Assisted sign-up is an invitation: the helper is recorded and cannot be changed later. */
export function sendInvite(input: { name: string; mobile: string; journey: string; channel: string }, actor: Actor): WriteResult {
  if (db.all('account').some((a) => a.mobile === input.mobile && a.status !== 'DELETED')) return { ok: false, fieldErrors: { mobile: 'This number already has an account.' }, errors: [] }
  return db.create('invite', { ...input, status: 'SENT', helperEmployeeId: actor.id ?? '', acceptedAccountId: '', expiresAt: '' }, actor)
}

/** Add a journey to the same account; progress elsewhere is kept (PD-002). */
export function addJourney(accountId: string, journey: string, actor: Actor): WriteResult {
  const acc = db.get('account', accountId)
  if (!acc) return { ok: false, fieldErrors: {}, errors: ['Account not found'] }
  const js = acc.journeys as string[]
  if (js.includes(journey)) return { ok: false, fieldErrors: {}, errors: ['You already have this journey.'] }
  return db.update('account', accountId, { journeys: [...js, journey] }, actor)
}

/** Change phone: new number verified by code, refused if it has an account, old number told (PD-026). */
export function changePhone(accountId: string, mobile: string, actor: Actor): WriteResult {
  if (db.all('account').some((a) => a.id !== accountId && a.mobile === mobile && a.status !== 'DELETED')) return { ok: false, fieldErrors: { mobile: 'This number already has an account. One account per number.' }, errors: [] }
  const res = db.update('account', accountId, { mobile, phoneChangedAt: new Date().toISOString() }, actor)
  if (res.ok) db.notify({ recipientAccountId: accountId, title: 'Phone number changed', body: `Your number was changed to •••••• ${mobile.slice(-4)}. If this was not you, call support.` })
  return res
}

/** Delete account: blocked while listings are live; deal, KYC and payment records are kept by law (PD-027). */
export function deleteAccount(accountId: string, actor: Actor): WriteResult {
  const sellerIds = db.all('seller').filter((s) => s.accountId === accountId).map((s) => s.id)
  const live = db.all('listing').filter((l) => sellerIds.includes(String(l.sellerId)) && l.status === 'VERIFIED')
  if (live.length) return { ok: false, fieldErrors: {}, errors: [`LIVE_LISTINGS:${live.length}`] }
  return db.update('account', accountId, { status: 'DELETED', deletionRequestedAt: new Date().toISOString(), mobile: '', name: 'Deleted user', email: '' }, actor)
}

/** Lost number: a recovery request for support to verify identity again and move the account (PD-029). */
export function requestRecovery(input: { name: string; oldMobile: string; newMobile: string; reason: string }, actor: Actor): WriteResult {
  const acc = db.all('account').find((a) => a.mobile === input.oldMobile && a.status !== 'DELETED')
  if (!acc) return { ok: false, fieldErrors: { oldMobile: 'No account uses this number.' }, errors: [] }
  const res = db.update('account', acc.id, { recoveryReason: `${input.reason} — new number ${input.newMobile}`, recoveryRequestedAt: new Date().toISOString(), recoveryNewMobile: input.newMobile }, actor)
  if (res.ok) db.notify({ recipientRole: 'SUPPORT', title: 'Account recovery requested', body: `${input.name} asked to move their account to a new number.`, link: '/admin/recoveries' })
  return res
}
