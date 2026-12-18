/**
 * store/workflows.ts — cross-entity events from the PRDs (what the backend does on Pub/Sub today).
 * Each workflow is a named sequence of store writes, so every write still passes the entity's
 * spec + rules + audit. Screens call these instead of chaining writes themselves.
 */
import { db, type Actor, type WriteResult } from './store'
import type { EntityRecord } from '../lib/entity'
import { S } from '../strings/en'
import { fill } from '../lib/format'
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
  const now = Date.now()
  const mobile = input.mobile.replace(/\D/g, '').slice(-10)
  const leads = db.all('buyerLead')
  const listing = db.get('listing', input.listingId)

  // Document requests: BhoomiPe's sharing rule decides, and only one active request per document (Document Control FR-003, Document Access BR-004).
  if (input.actionType === 'DOCUMENT_ACCESS') {
    const doc = db.get('listingDocument', input.docId)
    if (!doc) return fail([S.workflows.pickDocument])
    const rule = db.all('documentSharingRule').find((r) => r.documentType === doc.documentType)
    if (!rule || !rule.shareable || doc.accessControl === 'PLATFORM_RESTRICTED') return fail([S.workflows.docRestricted])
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
  // Broker routing: verified brokers covering the district, best closure rate first (Lead Routing FR-002, FR-003).
  const broker = listing
    ? db.all('broker').filter((b) => b.isVerified && b.operatingDistrict === listing.district).sort((x, y) => Number(y.closureRatePercent) - Number(x.closureRatePercent) || Number(x.responseTimeHours) - Number(y.responseTimeHours))[0]
    : undefined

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
    const slot = new Date(now + 3 * 86_400_000).toISOString()
    db.create('siteVisit', { listingId: input.listingId, leadId, buyerId: input.buyerAccountId, source: 'HUB_REQUEST', status: 'REQUESTED', requestedSlotAt: slot, locationClear: false, hostAgreed: false, hostParty: '', coordinatorAvailable: false, buyerConfirmed: false, hostConfirmed: false, mismatchFlag: false, complaintFlag: false }, actor)
    db.notify({ recipientRole: 'SUPPORT', title: S.workflows.visitTitle, body: String(listing?.title ?? ''), link: '/admin/site-visits' })
  }
  if (input.actionType === 'FINANCING') {
    db.create('financingNeed', { leadId, listingId: input.listingId, buyerId: input.buyerAccountId, needSignal: 'UNKNOWN', budget: input.budget, ownContribution: null, checklistHave: [], handoffCandidate: false, supportNote: '', status: 'PENDING_SUPPORT_CALL' }, actor)
  }
  if (input.actionType === 'BOOKING') {
    db.create('transactionMilestone', { leadId, listingId: input.listingId, buyerId: input.buyerAccountId, brokerAttributionId: '', stage: 'INTERESTED', stale: false, note: '', nextAction: S.workflows.bookingNextAction, nextActionOwner: S.workflows.bookingNextOwner, dropReason: '', blockers: [], documentGate: 'WARN', disputeGate: 'PASS', visitGate: 'WARN', paymentGate: 'BLOCKED', estimatedNextContact: '', updatedAt: nowIso }, actor)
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
export function toggleSave(listingId: string, buyerId: string, sessionId: string, actor: Actor): WriteResult {
  const existing = db.all('savedListing').find((s) => s.listingId === listingId && !s.deletedAt && (buyerId ? s.buyerId === buyerId : s.sessionId === sessionId))
  const res = existing
    ? db.update('savedListing', existing.id, { deletedAt: new Date().toISOString() }, actor)
    : db.create('savedListing', { listingId, buyerId, sessionId: buyerId ? '' : sessionId, savedAt: new Date().toISOString(), deletedAt: '' }, actor)
  db.track(res.ok ? (existing ? 'listing_unsaved' : 'listing_saved') : 'save_failed', { entityId: listingId }, actor.role)
  return res
}

/** Broker shares a live listing (Verified Property Marketing Assets). */
export function recordBrokerShare(broker: EntityRecord, listingId: string, channel: string, cardLanguage: string, actor: Actor, contact: { name: string; mobile: string } = { name: '', mobile: '' }): WriteResult {
  const boundary = db.all('boundaryGeometry').some((b) => b.listingId === listingId && b.displayApproved)
  return db.create('brokerShareEvent', { brokerId: broker.id, listingId, channel, cardLanguage, brokerIsVerifiedAtShare: Boolean(broker.isVerified), refAttached: Boolean(broker.isVerified), clicks: 0, contactName: contact.name, contactMobile: contact.mobile.replace(/\D/g, '').slice(-10), includesBoundary: boundary }, actor)
}

/** Has this broker already sent this listing to this contact? (Verified Property Marketing Assets FR-004) */
export function sharedBefore(brokerId: string, listingId: string, mobile: string): boolean {
  const m = mobile.replace(/\D/g, '').slice(-10)
  return Boolean(m) && db.all('brokerShareEvent').some((e) => e.brokerId === brokerId && e.listingId === listingId && e.contactMobile === m)
}

/** Sign-up completion (User Onboarding PD-001, PD-002, PD-018): one account per phone number. */
export function completeSignup(input: { name: string; mobile: string; language: string; intent: string; sellIntent: string }, actor: Actor): WriteResult {
  const journeys = input.intent === 'SELL' ? (input.sellIntent === 'AS_BROKER' ? ['BROKER', 'BUYER'] : ['SELLER', 'BUYER']) : ['BUYER']
  return db.create('account', { name: input.name, mobile: input.mobile, language: input.language, email: '', journeys, signInMethods: ['PHONE_OTP'], recoveryReason: '', sellIntent: input.intent === 'SELL' ? input.sellIntent : '', status: 'ACTIVE', nameLocked: false, termsVersion: 'v1', assistedBy: '', suspendedReason: '' }, actor)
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
  const acc = db.create('account', { name: input.name, mobile, language: 'OD', email: '', journeys: [input.journey, 'BUYER'], signInMethods: ['PHONE_OTP'], sellIntent: input.journey === 'BROKER' ? 'AS_BROKER' : 'OWN_LAND', status: 'INVITATION_PENDING', nameLocked: false, termsVersion: '', assistedBy: input.agentId, suspendedReason: '', recoveryReason: '' }, actor)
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
 * same mobile, or same name in the same district, puts the new profile on hold for Broker Ops (Broker Onboarding FR-005, FR-006).
 */
export function registerBroker(data: Record<string, unknown>, actor: Actor): WriteResult {
  const mobile = String(data.mobileNumber ?? '').replace(/\D/g, '').slice(-10)
  const name = String(data.name ?? '').trim().toLowerCase()
  const dup = db.all('broker').find((b) => b.status !== 'KYC_REJECTED' && ((mobile && b.mobileNumber === mobile) || (name && String(b.name).trim().toLowerCase() === name && b.operatingDistrict === data.operatingDistrict)))
  const res = db.create('broker', { ...data, ...(dup ? { previousStatus: data.status, status: 'DUPLICATE_REVIEW', internalReason: fill(S.workflows.brokerDuplicate, { id: dup.id }) } : {}) }, actor)
  if (res.ok && dup) db.notify({ recipientRole: 'BROKER_OPS', title: S.workflows.brokerDuplicateTitle, body: String(data.name ?? ''), link: '/admin/kyc' })
  return res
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
