/**
 * store/workflows.ts — cross-entity events from the PRDs (what the backend does on Pub/Sub today).
 * Each workflow is a named sequence of store writes, so every write still passes the entity's
 * spec + rules + audit. Screens call these instead of chaining writes themselves.
 */
import { db, derived, type Actor, type WriteResult } from './store'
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
import { nowIso, nowMs } from '../lib/clock'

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
  /** Where the request came from; staff record calls and WhatsApp messages by hand. */
  source?: string
  adminNote?: string
  sessionId?: string
  /** The number was proved with a code (signed-in people, and guests who confirm). */
  mobileConfirmed?: boolean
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
    const places = [b.operatingDistrict, ...((Array.isArray(b.operatingDistricts) ? b.operatingDistricts : []) as string[])]
    return places.includes(String(listing.district)) && (pins.length === 0 || !pin || pins.includes(pin))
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
  if (['BLOCKED', 'CLOSED'].includes(String(lead.status))) return fail(['This lead is blocked or closed. It cannot go to a broker.'])
  if (reason.trim().length < 10) return fail([S.workflows.overrideReason])
  const b = db.get('broker', brokerId)
  if (!b || !b.isVerified) return fail([S.workflows.overrideVerified])
  const tried = (lead.triedBrokerIds as string[] | undefined) ?? []
  const res = db.update('buyerLead', lead.id, { routedBrokerId: b.id, triedBrokerIds: [...tried, b.id], routingReason: fill(S.workflows.whyOverride, { who: actor.label, reason: reason.trim() }), brokerRespondBy: respondBy(new Date(nowMs())).toISOString(), brokerRespondedAt: '' }, actor)
  if (res.ok) db.notify({ recipientBrokerId: b.id, title: S.workflows.leadRoutedTitle, body: String(lead.name), link: '/broker' })
  return res
}

/** Broker marks a routed lead as contacted (Lead Routing PD-005). */
export function markLeadContacted(lead: EntityRecord, actor: Actor): WriteResult {
  return db.update('buyerLead', lead.id, { brokerRespondedAt: nowIso() }, actor)
}

/**
 * A routed lead whose broker missed the 2 working hours moves to the next broker; if there is none it stays and
 * support is told (Lead Routing PD-007).
 */
export function moveMissedLead(lead: EntityRecord, actor: Actor): WriteResult {
  if (['BLOCKED', 'CLOSED'].includes(String(lead.status))) return fail(['This lead is blocked or closed. It cannot go to a broker.'])
  const listing = db.get('listing', String(lead.listingId))
  const tried = (lead.triedBrokerIds as string[] | undefined) ?? []
  const next = listing ? pickBroker(listing, tried) : undefined
  if (!next) {
    db.notify({ recipientRole: 'SUPPORT', title: S.workflows.noNextBrokerTitle, body: fill(S.workflows.noNextBrokerBody, { lead: String(lead.name) }), link: '/admin/crm' })
    const kept = db.update('buyerLead', lead.id, { adminNote: S.workflows.noNextBrokerNote }, actor)
    return kept
  }
  const res = db.update('buyerLead', lead.id, { routedBrokerId: next.id, triedBrokerIds: [...tried, next.id], routingReason: `${S.workflows.whyMoved} ${routingWhy(listing as EntityRecord, next)}`, brokerRespondBy: respondBy(new Date(nowMs())).toISOString(), brokerRespondedAt: '' }, actor)
  if (res.ok) db.notify({ recipientBrokerId: next.id, title: S.workflows.leadRoutedTitle, body: fill(S.workflows.leadRoutedBody, { action: String(lead.actionType), listing: String(listing?.title ?? '') }), link: '/broker' })
  return res
}

/** Access to a paper ends on its date, also when nobody has changed the status yet (Document Access EC-008). */
export const accessEnded = (r: EntityRecord): boolean => r.status === 'EXPIRED' || (r.status === 'APPROVED' && Boolean(r.expiresAt) && Date.parse(String(r.expiresAt)) < nowMs())

const startOfTomorrow = (): number => { const d = new Date(nowMs()); d.setHours(24, 0, 0, 0); return d.getTime() }

/** The accepted broker claim behind a deal: the buyer's own claim first, then the land's (Milestone PD-003). */
export const attributionFor = (listingId: string, mobile: string): string => {
  const valid = db.all('attributionClaim').filter((c) => c.status === 'VALID')
  return (valid.find((c) => c.buyerMobile === mobile) ?? valid.find((c) => c.listingId === listingId && c.type === 'LAND_SOURCE'))?.id ?? ''
}

export function submitHubRequest(input: HubInput, actor: Actor): WriteResult {
  const now = nowMs()
  const mobile = input.mobile.replace(/\D/g, '').slice(-10)
  const leads = db.all('buyerLead')
  const listing = db.get('listing', input.listingId)

  // Document requests: BhoomiPe's sharing rule decides, and only one active request per document (Document Control FR-003, Document Access BR-004).
  if (input.actionType === 'DOCUMENT_ACCESS') {
    const doc = db.get('listingDocument', input.docId)
    if (!doc) return fail([S.workflows.pickDocument])
    const rule = db.all('documentSharingRule').find((r) => r.documentType === doc.documentType)
    if (!rule || !rule.shareable || doc.accessControl === 'PLATFORM_RESTRICTED') return fail([fill(S.workflows.docRestricted, { brand: brand.name })])
    if (doc.reviewStatus !== 'APPROVED') return fail([fill(S.workflows.docRestricted, { brand: brand.name })])
    const active = db.all('documentAccessRequest').some((r) => r.docId === doc.id && r.buyerId === input.buyerAccountId && ['PENDING_PAYMENT', 'UNDER_REVIEW', 'APPROVED'].includes(String(r.status)) && !accessEnded(r))
    if (active) return fail([S.workflows.docAlreadyRequested])
  }

  // Duplicate: same mobile + listing + request type within the window updates the existing lead (Request Hub PD-002, FR-001).
  // Papers are checked above; after a refusal the buyer may ask again at once.
  const dup = input.actionType === 'DOCUMENT_ACCESS' ? undefined : leads.find((l) => l.mobile === mobile && l.listingId === input.listingId && l.actionType === input.actionType && now - Date.parse(String(l.createdAt)) < DUPLICATE_WINDOW_HOURS * 3_600_000)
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
    const days = Number(db.all('appSetting')[0]?.visitWindowDays ?? 14)
    if (Number.isNaN(slot) || slot < startOfTomorrow() || slot > startOfTomorrow() + days * 86_400_000) return fail([fill(S.workflows.visitWindow, { days })])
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
      source: input.source ?? 'APP_PDP',
      sessionId: input.sessionId ?? '',
      mobileConfirmed: input.mobileConfirmed ?? Boolean(input.buyerAccountId),
      budget: input.budget,
      timeline: input.timeline,
      question: input.question,
      consent: input.consent,
      status: spam ? 'SPAM_SUSPECTED' : broker || !listing ? 'ROUTED' : 'ROUTING_FAILED',
      intentLevel: input.actionType === 'BOOKING' ? 'BOOKING_STAGE' : 'INTERESTED',
      routedBrokerId: spam ? '' : String(broker?.id ?? ''),
      triedBrokerIds: broker && !spam ? [broker.id] : [],
      routingReason: broker && listing && !spam ? routingWhy(listing, broker) : spam ? S.workflows.whySpam : S.workflows.whyNone,
      brokerRespondBy: broker && !spam ? respondBy(new Date(now)).toISOString() : '',
      brokerRespondedAt: '',
      visitSlotAt: input.actionType === 'SITE_VISIT' ? new Date(String(input.visitSlotAt)).toISOString() : '',
      outOfArea,
      repeatCount: 0,
      adminNote: input.adminNote ?? '',
    },
    actor,
  )
  if (!lead.ok) return lead
  const leadId = lead.record.id
  const at = new Date(now).toISOString()
  db.track('lead_submitted', { entityId: leadId, action: input.actionType }, actor.role)
  if (spam) {
    db.notify({ recipientRole: 'SUPPORT', title: S.workflows.spamTitle, body: fill(S.workflows.spamBody, { mobile: mobile.slice(-4) }), link: '/admin/crm' })
    return lead
  }
  const claim = broker && listing?.brokerId === broker.id ? db.all('attributionClaim').find((c) => c.brokerId === broker.id && c.listingId === listing.id && c.status === 'VALID') : undefined
  if (claim && !db.all('deal').some((d) => d.brokerId === broker?.id && d.listingId === input.listingId)) db.create('deal', { attributionClaimId: claim.id, brokerId: claim.brokerId, listingId: input.listingId, stage: 'LEAD', previousStage: '', status: 'ACTIVE', commissionStatus: 'PENDING_RULE', blockerCategory: '', internalNotes: '', updatedAt: at, lastUpdatedByAdminId: '' }, actor)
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
    db.create('transactionMilestone', { leadId, listingId: input.listingId, buyerId: input.buyerAccountId, brokerAttributionId: attributionFor(input.listingId, mobile), stage: 'INTERESTED', stale: false, note: '', nextAction: S.workflows.bookingNextAction, nextActionOwner: S.workflows.bookingNextOwner, dropReason: '', blockers: [], documentGate: 'WARN', disputeGate: 'PASS', visitGate: 'WARN', paymentGate: 'BLOCKED', estimatedNextContact: '', agreedPriceInr: null, agreedOn: '', agreedPriceRecordedBy: '', priceDisputed: false, priceDisputeNote: '', ownerKycStatus: 'NOT_CAPTURED', ownerKycRef: '', updatedAt: at }, actor)
  }
  if (input.actionType === 'DOCUMENT_ACCESS') {
    const pkg = db.all('servicePackage').find((p) => p.serviceType === 'DOCUMENT_PACKAGE' && p.status === 'ACTIVE')
    if (!pkg) return fail([S.workflows.noPackage])
    const order = db.create('paidServiceOrder', { buyerId: input.buyerAccountId, serviceType: 'DOCUMENT_PACKAGE', packageName: pkg.name, listingId: input.listingId, amountInr: pkg.amountInr, inclusionsSnapshot: pkg.inclusions, status: 'AWAITING_PAYMENT', statusBeforeReview: '', paymentBasis: 'NONE', termsAccepted: false, waiverReason: '' }, actor)
    if (!order.ok) return order
    for (const docId of sharedPapers(input.listingId, input.buyerAccountId)) db.create('documentAccessRequest', { docId, listingId: input.listingId, buyerId: input.buyerAccountId, status: 'PENDING_PAYMENT', paidServiceOrderId: order.record.id, watermarkRef: '', adminReason: '', requestedAt: at, decidedAt: '', expiresAt: '' }, actor)
  }
  return lead
}

/** The papers of a land that a buyer may read and has not asked for yet; one fee covers all of them. */
export const sharedPapers = (listingId: string, buyerId: string): string[] => db.all('listingDocument').filter((d) => d.listingId === listingId && d.reviewStatus === 'APPROVED' && d.accessControl !== 'PLATFORM_RESTRICTED' && db.all('documentSharingRule').find((r) => r.documentType === d.documentType && r.status !== 'DRAFT' || r.documentType === d.documentType)?.shareable && !db.all('documentAccessRequest').some((r) => r.docId === d.id && r.buyerId === buyerId && ['PENDING_PAYMENT', 'UNDER_REVIEW', 'APPROVED'].includes(String(r.status)) && !accessEnded(r))).map((d) => d.id)

/** Report button → complaint ticket (Complaint Management BR-006, source REPORT_BUTTON). */
export function reportListingIssue(listingId: string, accountId: string, reason: string, description: string, actor: Actor, sessionId = ''): WriteResult {
  const who = (c: EntityRecord) => (accountId ? c.complainantAccountId === accountId : Boolean(sessionId) && c.shareRef === sessionId)
  const recent = db.all('complaint').filter((c) => who(c) && c.source === 'REPORT_BUTTON' && nowMs() - Date.parse(String(c.createdAt)) < 86_400_000)
  const r = (REPORT_REASONS as readonly string[]).includes(reason) ? (reason as (typeof REPORT_REASONS)[number]) : 'OTHER'
  // The same person, land and reason within a day is one ticket (Complaints EC-001).
  const same = recent.find((c) => c.listingId === listingId && c.reportReason === r)
  if (same) return db.update('complaint', same.id, { reportCount: Number(same.reportCount ?? 1) + 1 }, actor)
  if (recent.length >= REPORTS_PER_DAY) return fail([fill(S.workflows.reportLimit, { n: REPORTS_PER_DAY })])
  const serious = (HOLDING_REASONS as readonly string[]).includes(r)
  const res = db.create(
    'complaint',
    {
      ticketNo: `C-${String(db.all('complaint').length + 1).padStart(6, '0')}`,
      complaintType: REPORT_TO_TYPE[r],
      reportReason: r,
      source: 'REPORT_BUTTON',
      listingId,
      complainantAccountId: accountId,
      shareRef: accountId ? '' : sessionId,
      priority: serious ? 'CRITICAL' : 'NORMAL',
      status: 'OPEN',
      ownerId: '',
      description: description.trim().length >= 10 ? description : fill(S.workflows.reportNoDetails, { reason: r.toLowerCase().replace(/_/g, ' '), details: description.trim() }).trim(),
      decisionAction: '',
      decisionReason: '',
      communicationComplete: false,
      closureOutcome: '',
      closureReason: '',
      reportCount: 1,
      reopenedCount: 0,
      holdReviewPending: serious,
    },
    actor,
  )
  if (res.ok) db.create('reportIntake', { userId: accountId || sessionId, listingId, typeId: db.all('complaintType').find((x) => x.id === REPORT_TO_TYPE[r])?.id ?? '', complaintId: res.record.id, clientRequestId: `rep-${res.record.id}`, reportDay: nowIso().slice(0, 10) }, actor)
  // One report never takes land down: an Admin decides on the hold (Complaints TR-019).
  if (res.ok && serious) db.notify({ recipientRole: 'ADMIN', title: S.workflows.reportHoldTitle, body: String(db.get('listing', listingId)?.title ?? ''), link: `/admin/complaints/${res.record.id}` })
  return res
}

/** Save / unsave (Share & Save). Guests save against the device session. */
export function toggleSave(listingId: string, buyerId: string, sessionId: string, actor: Actor): WriteResult {
  const existing = db.all('savedListing').find((s) => s.listingId === listingId && !s.deletedAt && (buyerId ? s.buyerId === buyerId : s.sessionId === sessionId))
  const res = existing
    ? db.update('savedListing', existing.id, { deletedAt: nowIso() }, actor)
    : db.create('savedListing', { listingId, buyerId, sessionId: buyerId ? '' : sessionId, savedAt: nowIso(), deletedAt: '' }, actor)
  db.track(res.ok ? (existing ? 'listing_unsaved' : 'listing_saved') : 'save_failed', { entityId: listingId }, actor.role)
  return res
}

/** Broker shares a live listing (Verified Property Marketing Assets). */
/** A buyer opened a broker-shared link: count a click on that broker's latest share of the listing (Marketing Assets US-002). */
export function recordShareClick(shareId: string): void {
  const ev = db.get('brokerShareEvent', shareId)
  if (ev) db.update('brokerShareEvent', ev.id, { clicks: Number(ev.clicks ?? 0) + 1 }, { role: 'GUEST', label: 'Shared link', id: '' })
  db.track('share_link_opened', { entityId: String(ev?.listingId ?? ''), brokerId: String(ev?.brokerId ?? '') }, 'GUEST')
}

/** Which blocked claims a broker's message makes, if any (Marketing Assets PD-010). */
export function messageClaims(message: string): string[] {
  const m = message.toLowerCase()
  return BLOCKED_CLAIMS.filter((c) => m.includes(c))
}

export function recordBrokerShare(broker: EntityRecord, listingId: string, channel: string, cardLanguage: string, actor: Actor, contact: { name: string; mobile: string } = { name: '', mobile: '' }, personalMessage = ''): WriteResult {
  const text = personalMessage.trim()
  // A text a person has approved for this broker and plot may be sent again without a new check.
  const approved = db.all('brokerShareEvent').some((e) => e.brokerId === broker.id && e.listingId === listingId && e.messageStatus === 'APPROVED' && e.personalMessage === text)
  const claims = approved ? [] : messageClaims(personalMessage)
  const messageStatus = !text ? 'NONE' : claims.length ? 'HELD_FOR_REVIEW' : 'SENT'
  const listing = db.get('listing', listingId)
  const res = db.create('brokerShareEvent', { brokerId: broker.id, listingId, channel, cardLanguage, brokerIsVerifiedAtShare: Boolean(broker.isVerified), refAttached: Boolean(broker.isVerified), clicks: 0, contactName: contact.name, contactMobile: contact.mobile.replace(/\D/g, '').slice(-10), includesBoundary: false, personalMessage: personalMessage.trim(), messageStatus, heldReason: claims.length ? fill(S.workflows.claimHeld, { claims: claims.join(', ') }) : '', payloadSnapshot: { title: String(listing?.title ?? ''), place: String(listing?.locationText ?? ''), price: String(listing ? derived('listing', listing).priceDisplay ?? '' : ''), size: String(listing ? derived('listing', listing).sizeDisplay ?? '' : ''), listingId: String(listing?.listingId ?? ''), message: claims.length ? '' : text } }, actor)
  if (res.ok && claims.length) db.notify({ recipientRole: 'BROKER_OPS', title: S.workflows.claimHeldTitle, body: personalMessage.slice(0, 120), link: '/admin/brokers' })
  return res
}

/** Has this broker already sent this listing to this contact? (Verified Property Marketing Assets FR-004) */
export function sharedBefore(brokerId: string, listingId: string, mobile: string): EntityRecord | undefined {
  const m = mobile.replace(/\D/g, '').slice(-10)
  return m ? db.all('brokerShareEvent').filter((e) => e.brokerId === brokerId && e.listingId === listingId && e.contactMobile === m).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))[0] : undefined
}

/** Sign-up completion (User Onboarding PD-001, PD-002, PD-018): one account per phone number. */
export function completeSignup(input: { name: string; mobile: string; language: string; intent: string; sellIntent: string }, actor: Actor): WriteResult {
  const journeys = input.intent === 'SELL' ? (input.sellIntent === 'AS_BROKER' ? ['BROKER', 'BUYER'] : ['SELLER', 'BUYER']) : ['BUYER']
  return db.create('account', { name: input.name, mobile: input.mobile, language: input.language, email: '', journeys, signInMethods: ['PHONE_OTP'], recoveryReason: '', sellIntent: input.intent === 'SELL' ? input.sellIntent : '', status: 'ACTIVE', nameLocked: false, termsVersion: TERMS_VERSION, deletionRequestedAt: '', assistedBy: '', suspendedReason: '' }, actor)
}

/** Broker claim with duplicate detection and buyer-lead forwarding (Source Attribution FR-001, FR-002, FR-003). */
export function submitClaim(broker: EntityRecord, data: Record<string, unknown>, actor: Actor): WriteResult {
  const limit = Number(db.all('appSetting')[0]?.brokerClaimsPerDay ?? 10)
  const today = db.all('attributionClaim').filter((c) => c.brokerId === broker.id && nowMs() - Date.parse(String(c.submittedAt)) < 86_400_000).length
  if (today >= limit) return fail([fill(S.workflows.claimLimit, { n: limit })])
  const id = String(data.propertyIdentifier ?? '').trim().toLowerCase()
  const buyerMobile = String(data.buyerMobile ?? '').replace(/\D/g, '').slice(-10)
  const same = (c: EntityRecord) =>
    c.type === data.type && ((id && String(c.propertyIdentifier).trim().toLowerCase() === id) || (buyerMobile && c.buyerMobile === buyerMobile) || (data.listingId && c.listingId === data.listingId && c.type === 'LAND_SOURCE'))
  const existing = db.all('attributionClaim').filter((c) => c.status !== 'REJECTED' && same(c))
  if (existing.some((c) => c.brokerId === broker.id)) return fail([S.workflows.claimDuplicateOwn])
  const other = existing.find((c) => c.brokerId !== broker.id)
  const res = db.create('attributionClaim', { ...data, buyerMobile: buyerMobile || data.buyerMobile, brokerId: broker.id, status: 'SUBMITTED', isPayoutEligible: Boolean(broker.isVerified), duplicateOfClaimId: other?.id ?? '', adminReason: '', submittedAt: nowIso() }, actor)
  if (!res.ok) return res
  if (other) {
    db.create('attributionDispute', { claimIds: [other.id, res.record.id], listingId: String(data.listingId || other.listingId || ''), status: 'OPEN', triggerType: 'AUTO', createdByAdminId: '', outcome: '', winningClaimId: '', decisionReason: '', resolvedAt: '' }, actor)
    db.notify({ recipientRole: 'BROKER_OPS', title: S.workflows.claimDisputeTitle, body: String(data.propertyIdentifier || data.buyerName || ''), link: '/admin/brokers' })
  }
  if (data.type === 'BUYER_LEAD' && !other) {
    db.create('buyerLead', { buyerAccountId: '', name: String(data.buyerName ?? ''), mobile: buyerMobile, actionType: 'CALLBACK', listingId: String(data.listingId ?? ''), source: 'BROKER_CLAIM', budget: null, timeline: '', question: String(data.sourceDescription ?? ''), consent: true, status: broker.isVerified ? 'ROUTED' : 'ROUTING_FAILED', intentLevel: 'INTERESTED', routedBrokerId: broker.isVerified ? broker.id : '', routingReason: broker.isVerified ? S.workflows.whyOwnBroker : S.workflows.whyNone, outOfArea: false, repeatCount: 0, adminNote: fill(S.workflows.claimLeadNote, { claim: res.record.id }) }, actor)
    if (!broker.isVerified) db.notify({ recipientRole: 'SUPPORT', title: 'A buyer needs a broker', body: String(data.buyerName ?? ''), link: '/admin/crm' })
  }
  return res
}

/** Assisted sign-up by a field agent or admin: an invitation, no account until the person confirms by OTP (User Onboarding FR-006, PD-015). */
export function assistedSignup(input: { name: string; mobile: string; journey: 'SELLER' | 'BROKER'; channel?: string }, actor: Actor): WriteResult {
  return sendInvite({ name: input.name, mobile: input.mobile.replace(/\D/g, '').slice(-10), journey: input.journey, channel: input.channel ?? 'SMS' }, actor)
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
  const res = db.create('broker', { ...data, ...(dup ? { previousStatus: data.status, status: 'DUPLICATE_REVIEW', dueAt: new Date(nowMs() + 2 * 86_400_000).toISOString(), internalReason: [String(data.internalReason ?? ''), fill(S.workflows.brokerDuplicate, { id: dup.id })].filter(Boolean).join(' ') } : {}) }, actor)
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
  if (!Number.isNaN(decided) && nowMs() - decided > APPEAL_WINDOW_DAYS * 86_400_000) return fail(S.workflows.appealWindow)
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
  const res = db.update('transactionMilestone', m.id, { agreedPriceInr: priceInr, agreedOn, agreedPriceRecordedBy: recordedBy, priceDisputed: false, priceDisputeNote: '', updatedAt: nowIso() }, actor)
  if (res.ok && m.buyerId) db.notify({ recipientAccountId: String(m.buyerId), title: S.workflows.priceRecordedTitle, body: S.workflows.priceRecordedBody, link: '/buyer/deals' })
  return res
}

/** The buyer disputes the recorded price; support checks it before the deal moves on (Milestone PD-006). */
export function disputeAgreedPrice(m: EntityRecord, note: string, actor: Actor): WriteResult {
  if (note.trim().length < 10) return fail([S.workflows.priceDisputeNote])
  const res = db.update('transactionMilestone', m.id, { priceDisputed: true, priceDisputeNote: note.trim(), updatedAt: nowIso() }, actor)
  if (res.ok) db.notify({ recipientRole: 'SUPPORT', title: S.workflows.priceDisputedTitle, body: note.trim().slice(0, 140), link: '/admin/deals' })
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
export const MIN_PEERS = 5
export type PeerBand = 'ABOVE' | 'SIMILAR' | 'BELOW'

/**
 * How a listing's demand of the last 30 days compares with similar live land nearby (same district, same land type).
 * Only the band is returned — never another listing's numbers or owner (Seller Demand PD-004).
 */
export function peerBands(snapshot: EntityRecord): { scope: 'TALUKA' | 'DISTRICT'; shortlists: PeerBand; visits: PeerBand; interest: PeerBand } | null {
  const listing = db.get('listing', String(snapshot.listingId))
  if (!listing) return null
  const near = (field: 'taluka' | 'district') =>
    db
      .all('listing')
      .filter((l) => l.id !== listing.id && l.status === 'VERIFIED' && l[field] === listing[field] && l.propertyType === listing.propertyType)
      .map((l) => db.all('demandSnapshot').find((d) => d.listingId === l.id))
      .filter((d): d is EntityRecord => Boolean(d))
  const block = near('taluka')
  const scope = block.length >= MIN_PEERS ? 'TALUKA' : 'DISTRICT'
  const peers = scope === 'TALUKA' ? block : near('district')
  if (peers.length < MIN_PEERS) return null
  const band = (count: (d: EntityRecord) => number): PeerBand => {
    const vals = peers.map(count).sort((a, b) => a - b)
    const median = vals[Math.floor(vals.length / 2)] || 0
    const mine = count(snapshot)
    return mine > median * 1.2 ? 'ABOVE' : mine < median * 0.8 ? 'BELOW' : 'SIMILAR'
  }
  // Thirty days, counted from what happened, not from the weekly numbers.
  const late = (at: unknown) => nowMs() - Date.parse(String(at)) < 30 * 86_400_000
  const of = (rows: EntityRecord[], at: string) => (d: EntityRecord) => rows.filter((r) => r.listingId === d.listingId && late(r[at])).length
  const saves = of(db.all('savedListing').filter((x) => !x.deletedAt), 'savedAt')
  const asks = of(db.all('buyerLead').filter((l) => l.mobileConfirmed && !['BLOCKED', 'SPAM_SUSPECTED'].includes(String(l.status))), 'createdAt')
  const looks = of(db.all('listingImpressionEvent'), 'createdAt')
  return { scope, visits: band((d) => looks(d) + Number(d.visitCount7d ?? 0)), shortlists: band((d) => Math.max(saves(d), Number(d.shortlistCount7d ?? 0))), interest: band((d) => Math.max(asks(d), interest7d(d) + Number(d.interestCountPrev7d ?? 0))) }
}
/** Interest is one count for the owner: serious enquiries and visit requests together (Seller Demand PD-003). */
export const interest7d = (d: EntityRecord): number => Number(d.qualifiedLeadCount7d ?? 0) + Number(d.visitRequestCount7d ?? 0)

/**
 * A person asks for their account to be deleted. A seller or broker with live listings or open deals must close them
 * first (User Onboarding PD-020).
 */
export function openDealings(accountId: string): string {
  const sellerIds = db.all('seller').filter((x) => x.accountId === accountId).map((x) => x.id)
  const brokerIds = db.all('broker').filter((x) => x.accountId === accountId).map((x) => x.id)
  const live = db.all('listing').some((l) => (sellerIds.includes(String(l.sellerId)) || brokerIds.includes(String(l.brokerId))) && ['VERIFIED', 'SUBMITTED', 'UNDER_REVIEW', 'PENDING_INFO', 'HOLD'].includes(String(l.status)))
  const openDeals = db.all('transactionMilestone').some((m) => m.buyerId === accountId && !['CLOSED', 'DROPPED'].includes(String(m.stage))) || db.all('deal').some((d) => brokerIds.includes(String(d.brokerId)) && !['CLOSED', 'LOST'].includes(String(d.status)))
  return live || openDeals ? S.workflows.deleteBlocked : ''
}
export function requestDeletion(accountId: string, actor: Actor): WriteResult {
  const open = openDealings(accountId)
  if (open) return fail([open])
  const res = db.update('account', accountId, { deletionRequestedAt: nowIso() }, actor)
  if (res.ok) db.notify({ recipientRole: 'LEGAL_RISK', title: S.workflows.deleteTitle, body: String(res.record.name), link: `/admin/accounts/${accountId}` })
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
    if (already) db.update('savedListing', s.id, { deletedAt: nowIso() }, actor)
    else db.update('savedListing', s.id, { buyerId: accountId, sessionId: '' }, actor)
  }
  if (saves.length) db.track('guest_saves_promoted', { entityId: accountId, count: saves.length }, actor.role)
  return saves.length
}

/** Owner asks for monitoring; area check first (Remote Monitoring FR-001, FR-002). */
export function requestMonitoring(listingId: string, accountId: string, actor: Actor, planId = '', scopeAccepted = true): WriteResult {
  const listing = db.get('listing', listingId)
  const plan = db.get('monitoringPlan', planId) ?? db.all('monitoringPlan').find((p) => p.status === 'APPROVED')
  const pack = db.all('servicePackage').find((p) => p.serviceType === 'MONITORING_PLAN' && p.status === 'ACTIVE')
  if (!listing || !plan || plan.status !== 'APPROVED') return fail([S.workflows.noPackage])
  if (!scopeAccepted) return fail([S.workflows.scopeNeeded])
  if (db.all('monitoringSubscription').some((m) => m.listingId === listingId && !['ENDED', 'NOT_SERVICEABLE'].includes(String(m.status)))) return fail([S.workflows.monitoringExists])
  const serviceable = monitoringServed(listing)
  if (!serviceable) {
    db.create('monitoringInterest', { userId: accountId, listingId, districtId: listing.district, talukaId: listing.taluka }, actor)
    return fail([S.workflows.monitoringNotServed])
  }
  const order = pack ? db.create('paidServiceOrder', { buyerId: accountId, serviceType: 'MONITORING_PLAN', packageName: plan.name, packageId: pack.id, listingId, amountInr: pack.amountInr, inclusionsSnapshot: plan.scopeAndLimitations, status: Number(pack.amountInr) ? 'AWAITING_PAYMENT' : 'READY_TO_DELIVER', statusBeforeReview: '', paymentBasis: Number(pack.amountInr) ? 'NONE' : 'WAIVED', termsAccepted: false, waiverReason: Number(pack.amountInr) ? '' : 'This plan is free of charge.' }, actor) : undefined
  if (order && !order.ok) return order
  const days = Number(plan.visitIntervalDays ?? 90)
  return db.create('monitoringSubscription', { listingId, ownerUserId: accountId, requestedBy: accountId, source: 'OWNER_REQUEST', planId: plan.id, planName: plan.name, visitFrequency: days <= 31 ? 'MONTHLY' : days <= 100 ? 'QUARTERLY' : 'HALF_YEARLY', status: 'PENDING_SETUP', ownershipStatus: 'NOT_CHECKED', serviceable: true, limited: false, limitationNote: '', opsOwnerId: '', paidServiceOrderId: order?.ok ? order.record.id : '', startDate: '', endedReason: '', scopeAckVersion: `${String(plan.planKey)}-v${String(plan.version)}`, scopeAckAt: nowIso() }, actor)
}
/** A row for the taluka decides before the one for its district (Monitoring TR-004). */
export function monitoringServed(listing: EntityRecord): boolean {
  const areas = db.all('monitoringServiceArea')
  const row = areas.find((a) => a.talukaId && a.talukaId === listing.taluka) ?? areas.find((a) => !a.talukaId && a.districtId === listing.district)
  return Boolean(row?.serviceable)
}

/** One active recheck per property at a time (Monitoring Reports FR-002). */
export function requestRecheck(subscription: EntityRecord, actor: Actor): WriteResult {
  const open = db.all('monitoringFieldTask').some((t) => t.subscriptionId === subscription.id && t.kind === 'RECHECK' && ['SCHEDULED', 'ASSIGNED'].includes(String(t.status)))
  if (open) return fail([S.workflows.recheckOpen])
  const res = db.create('monitoringFieldTask', { subscriptionId: subscription.id, listingId: subscription.listingId, kind: 'RECHECK', dueDate: new Date(nowMs() + 7 * 86_400_000).toISOString().slice(0, 10), assignedTo: '', status: 'SCHEDULED', requestedByOwner: true }, actor)
  if (res.ok) db.notify({ recipientRole: 'FIELD_AGENT', title: S.workflows.recheckTitle, body: String(db.get('listing', String(subscription.listingId))?.title ?? ''), link: '/field/tasks' })
  return res
}

/** Verifier asks for a field check (Boundary Validation FR-004, FR-006). */
export function requestFieldCheck(listingId: string, reason: string, note: string, actor: Actor): WriteResult {
  const res = db.create('fieldCheckTask', { listingId, reason, status: 'OPEN', assignedTo: '', outcome: '', note }, actor)
  if (res.ok) db.notify({ recipientRole: 'FIELD_AGENT', title: S.workflows.fieldCheckTitle, body: String(db.get('listing', listingId)?.title ?? ''), link: '/field/checks' })
  return res
}

/**
 * Seller edits after submission (Listing Status FR-005, PD-004): price edits on a live listing stay live
 * (up to three in 30 days); any other edit, or a fourth price change, goes back to review.
 */
export function saveListingEdit(listing: EntityRecord, patch: Record<string, unknown>, actor: Actor): WriteResult {
  const priceKeys = ['askingPriceInr', 'priceVisible', 'priceMode', 'priceMin', 'priceMax']
  const changed = Object.keys(patch).filter((k) => JSON.stringify(patch[k]) !== JSON.stringify(listing[k]))
  if (listing.status !== 'VERIFIED' || !changed.length) {
    // A second change before the decision: what buyers saw of these fields is kept too.
    const before = changed.length ? valuesBefore(listing) : undefined
    const more = before ? changed.filter((k) => !(k in before)) : []
    const saved = db.update('listing', listing.id, patch, actor)
    if (saved.ok && before && more.length) keepBefore(listing, { ...before, ...Object.fromEntries(more.map((k) => [k, listing[k] ?? null])) }, actor)
    return saved
  }
  const onlyPrice = changed.every((k) => priceKeys.includes(k))
  const count = Number(listing.priceChangesLast30d ?? 0) + (changed.some((k) => priceKeys.includes(k)) ? 1 : 0) // one save is one price change
  const toReview = !onlyPrice || count > 3
  // What buyers saw until now is kept until the change is decided, so a refused change can be put back (Listing Status PD-002).
  const res = db.update('listing', listing.id, { ...patch, priceChangesLast30d: Math.min(count, 3), ...(toReview ? { status: 'SUBMITTED', submittedAt: nowIso() } : {}) }, actor)
  if (res.ok && toReview) keepBefore(listing, Object.fromEntries(changed.map((k) => [k, listing[k] ?? null])), actor)
  return res
}
const keepBefore = (listing: EntityRecord, values: Record<string, unknown>, actor: Actor) => db.create('auditLog', { actorId: actor.id ?? '', actorLabel: actor.label, actorRole: actor.role, action: 'listing.edit', targetType: 'listing', targetId: listing.id, fromState: 'VERIFIED', toState: 'SUBMITTED', result: 'ALLOWED', detail: JSON.stringify(values), createdAt: nowIso() }, actor)

/** What buyers saw before a change that nobody has decided yet; undefined when there is none. */
export function valuesBefore(listing: EntityRecord): Record<string, unknown> | undefined {
  if (!['SUBMITTED', 'UNDER_REVIEW', 'HOLD', 'PENDING_INFO'].includes(String(listing.status))) return undefined
  const edit = db.all('auditLog').filter((a) => a.action === 'listing.edit' && a.targetId === listing.id).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))[0]
  const live = edit && !db.all('verificationDecision').some((d) => d.listingId === listing.id && ['VERIFIED', 'REJECTED'].includes(String(d.decision)) && String(d.decidedAt) > String(edit.createdAt))
  return live ? (JSON.parse(String(edit.detail)) as Record<string, unknown>) : undefined
}

/** The change is refused and the version buyers saw before goes live again (Listing Status PD-002). */
export function refuseListingEdit(listing: EntityRecord, reason: string, actor: Actor): WriteResult {
  const before = valuesBefore(listing)
  if (!before) return fail([S.workflows.noEarlierVersion])
  if (reason.trim().length < 20) return fail([S.workflows.editReason])
  const res = db.update('listing', listing.id, { ...before, status: 'VERIFIED', decisionReason: reason.trim() }, actor)
  if (res.ok) {
    db.create('verificationDecision', { listingId: listing.id, adminId: actor.id ?? '', decision: 'REJECTED', reason: reason.trim(), secondReviewerId: '', checklist: [], decidedAt: nowIso(), reviewChecklistSnapshot: JSON.stringify({ change: Object.keys(before) }) }, actor)
    db.notify({ recipientSellerId: String(listing.sellerId ?? ''), title: S.workflows.editRefusedTitle, body: String(listing.title), link: `/seller/listings/${listing.id}` })
  }
  return res
}

/** Were the photos taken on the land? 500 metres is a placeholder. TODO(real): the tolerance Operations sets (Remote Monitoring TR-009). */
export function photoPlace(photos: readonly { geoLat: number | null; geoLng: number | null }[], listing: EntityRecord | undefined): 'WITHIN_TOLERANCE' | 'OUTSIDE_TOLERANCE' | 'UNKNOWN' {
  const lat = Number(listing?.geoLat)
  const lng = Number(listing?.geoLng)
  const placed = photos.filter((p) => p.geoLat != null && p.geoLng != null)
  if (!placed.length || !lat || !lng) return 'UNKNOWN'
  const metres = (p: { geoLat: number | null; geoLng: number | null }) => Math.hypot((Number(p.geoLat) - lat) * 111_320, (Number(p.geoLng) - lng) * 111_320 * Math.cos((lat * Math.PI) / 180))
  return placed.every((p) => metres(p) <= 500) ? 'WITHIN_TOLERANCE' : 'OUTSIDE_TOLERANCE'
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
  return db.create('mediaAsset', { listingId, mediaType: 'PHOTO', view: 'SURROUNDINGS', caption, src: /^(data|blob|file|content):/.test(dataUrl) ? `upload-${nowMs()}.jpg` : dataUrl, thumbSrc: dataUrl, planX, planY, capturedAt: nowIso(), geoLat: listing?.geoLat ?? null, geoLng: listing?.geoLng ?? null, credit: S.workflows.ownerPhotoCredit, reviewStatus: 'PENDING', rejectReason: '', uploadedAt: nowIso() }, actor)
}

/** Verified listings matching a buyer requirement; other accepted districts are used when the preferred one has none (CRM FR-003, FR-007). */
export function matchListings(req: EntityRecord): EntityRecord[] {
  if (!req.landPurpose && !req.budgetMax && !req.preferredDistrict && !((req.additionalDistricts as string[] | undefined) ?? []).length) return [] // nothing is known yet, so nothing fits
  const purpose: Record<string, string[]> = { AGRICULTURAL: ['AGRICULTURAL_LAND', 'FARMHOUSE_LAND'], RESIDENTIAL: ['RESIDENTIAL_PLOT'], COMMERCIAL: ['COMMERCIAL_PLOT', 'INDUSTRIAL_LAND', 'MIXED_USE_LAND'], INVESTMENT: ['AGRICULTURAL_LAND', 'RESIDENTIAL_PLOT', 'COMMERCIAL_PLOT', 'FARMHOUSE_LAND', 'INDUSTRIAL_LAND', 'MIXED_USE_LAND'] }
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
  const res = db.update('account', accountId, { mobile, phoneChangedAt: nowIso() }, actor)
  if (res.ok) db.notify({ recipientAccountId: accountId, title: 'Phone number changed', body: `Your number was changed to •••••• ${mobile.slice(-4)}. If this was not you, call support.` })
  return res
}

/** Delete account: blocked while listings are live; deal, KYC and payment records are kept by law (PD-027). */
export function deleteAccount(accountId: string, actor: Actor): WriteResult {
  const open = openDealings(accountId)
  if (open) return fail([open])
  return db.update('account', accountId, { status: 'DELETED', deletionRequestedAt: nowIso(), mobile: '', name: 'Deleted user', email: '' }, actor)
}

/** Lost number: a recovery request for support to verify identity again and move the account (PD-029). */
export function requestRecovery(input: { name: string; oldMobile: string; newMobile: string; reason: string }, actor: Actor): WriteResult {
  const acc = db.all('account').find((a) => a.mobile === input.oldMobile && a.status !== 'DELETED')
  if (!acc) return { ok: false, fieldErrors: { oldMobile: 'No account uses this number.' }, errors: [] }
  const res = db.update('account', acc.id, { recoveryReason: `${input.reason} — new number ${input.newMobile}`, recoveryRequestedAt: nowIso(), recoveryNewMobile: input.newMobile }, actor)
  if (res.ok) db.notify({ recipientRole: 'SUPPORT', title: 'Account recovery requested', body: `${input.name} asked to move their account to a new number.`, link: '/admin/recoveries' })
  return res
}
