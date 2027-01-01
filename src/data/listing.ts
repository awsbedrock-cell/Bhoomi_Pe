/**
 * Listing — a land listing and its verification lifecycle
 * (Land Listing Submission: Listing + state machine; Evaluate a Property (PDP); Listing Verification Status Tracking).
 */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'
import type { Effect, RelatedGuard } from '../lib/rules'

export const LISTING_STATUSES = ['DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'PENDING_INFO', 'HOLD', 'INTERNAL_APPROVED', 'VERIFIED', 'REJECTED', 'PAUSED', 'ARCHIVED'] as const
/** VERIFIED is the only state buyers ever see — there is no separate PUBLISHED state. */
export const BUYER_VISIBLE_STATUSES = ['VERIFIED'] as const
/** Who is submitting (Land Listing Submission FR-001) — recorded immutably once submitted. */
export const SUBMITTER_ROLES = ['OWNER', 'BROKER', 'DEVELOPER', 'REPRESENTATIVE', 'FIELD_OPS'] as const
export const LISTING_SOURCES = ['SELF_SERVE', 'AGENT_ASSISTED', 'INTERNAL_ENTRY'] as const
/** TODO(real): the PRD leaves the property_type enum values open — these are working values. */
export const PROPERTY_TYPES = ['AGRICULTURAL_LAND', 'RESIDENTIAL_PLOT', 'COMMERCIAL_PLOT', 'FARMHOUSE_LAND', 'INDUSTRIAL_LAND', 'MIXED_USE_LAND'] as const
/** TODO(real): the PRD leaves the land_size_unit enum values open — these are the units used in Odisha. */
/** Local land units: decimal (Odisha, Bengal), guntha (Karnataka, Telangana), cent (Tamil Nadu, Andhra, Kerala), acre, sq ft. */
export const LAND_SIZE_UNITS = ['ACRE', 'DECIMAL', 'GUNTHA', 'CENT', 'SQ_FT'] as const
/** Listing language — share cards use it when it is one of the card languages, English otherwise (Marketing Assets PD-009). */
export const LISTING_LANGUAGES = ['EN', 'HI', 'OD', 'KN', 'TE', 'TA'] as const
export const ROAD_TYPES = ['PAKKA', 'KACHA', 'HIGHWAY', 'NONE'] as const
export const TRACKED_DOCUMENT_TYPES = ['ROR', 'ENCUMBRANCE_CERTIFICATE', 'TITLE_DEED', 'SURVEY_SKETCH', 'MUTATION_RECORD', 'KHATA', 'PATTA'] as const
export const SELLER_STATUS_REASONS = ['DOCUMENT_MISSING', 'DOCUMENT_UNCLEAR', 'LOCATION_UNCLEAR', 'OWNERSHIP_QUESTION', 'BOUNDARY_ISSUE', 'PRICE_REVIEW', 'TRUST_OR_LEGAL_RISK', 'OTHER'] as const

export type Listing = {
  id: string
  listingId: string
  title: string
  description: string
  status: (typeof LISTING_STATUSES)[number]
  sellerId: string
  brokerId: string
  submitterRole: (typeof SUBMITTER_ROLES)[number]
  submittedByUserId: string
  source: (typeof LISTING_SOURCES)[number]
  propertyType: (typeof PROPERTY_TYPES)[number]
  district: string
  taluka: string
  village: string
  locationText: string
  geoLat: number | null
  geoLng: number | null
  landSizeValue: number
  landSizeUnit: (typeof LAND_SIZE_UNITS)[number]
  language: (typeof LISTING_LANGUAGES)[number]
  askingPriceInr: number | null
  priceVisible: boolean
  roadAccess: boolean
  roadType: (typeof ROAD_TYPES)[number]
  landmark: string
  plotRefs: string
  declaredDocuments: (typeof TRACKED_DOCUMENT_TYPES)[number][]
  duplicateFlag: boolean
  termsAccepted: boolean
  highRisk: boolean
  isAppeal: boolean
  appealCount: number
  appealReason: string
  rejectedAt: string
  rejectedBy: string
  finalRejection: boolean
  appealBlockedReviewer: string
  infoRequestCount: number
  priceChangesLast30d: number
  statusReasonCategory: (typeof SELLER_STATUS_REASONS)[number] | ''
  decisionReason: string
  secondReviewerId: string
  mapX: number
  mapY: number
  submittedAt: string
  verifiedAt: string
  createdAt: string
  priceMin: number | null
  priceMax: number | null
  mediaAssets: string
  boundaryStatus: string
  boundaryGeo: string
  updatedAt: string
  priceMode: string
  /** The values buyers saw before a change that waits for a decision, as JSON (Listing Status PD-002). */
  /** The owner says somebody disputes this land; it stays off the site until an Admin clears it. */
  nearestTownName: string
  nearestTownKm: number | null
}

export const listingSpec: EntitySpec = {
  appealReason: { label: 'Appeal reason', max: 1000 },
  finalRejection: { label: 'Final — the land is fake, unauthorised or disputed (no appeal)' },
  title: { label: 'Title', required: true, min: 5, max: 120 },
  description: { label: 'Description', max: 2000 },
  sellerId: { label: 'Seller' },
  submitterRole: { label: 'Submitter role', required: true, enum: SUBMITTER_ROLES },
  source: { label: 'Source', required: true, enum: LISTING_SOURCES },
  propertyType: { label: 'Property type', required: true, enum: PROPERTY_TYPES },
  district: { label: 'District', required: true },
  locationText: { label: 'Location', max: 300 },
  geoLat: { label: 'Latitude', type: 'number', min: 6, max: 38 },
  geoLng: { label: 'Longitude', type: 'number', min: 68, max: 98 },
  landSizeValue: { label: 'Land size', required: true, type: 'number', min: 0.01 },
  landSizeUnit: { label: 'Unit', required: true, enum: LAND_SIZE_UNITS },
  language: { label: 'Listing language', enum: LISTING_LANGUAGES },
  askingPriceInr: { label: 'Asking price (INR)', type: 'number', min: 1 },
  landmark: { label: 'Landmark', max: 200 },
  plotRefs: { label: 'Plot / khata numbers', max: 300 },
  decisionReason: { label: 'Decision reason', max: 2000 },
  mapX: { label: 'Map X', type: 'number', min: 0, max: 100 },
  mapY: { label: 'Map Y', type: 'number', min: 0, max: 100 },
  priceMin: { label: "Price min", type: 'number' },
  priceMax: { label: "Price max", type: 'number' },
  mediaAssets: { label: "Media assets" },
  boundaryStatus: { label: "Boundary status" },
  boundaryGeo: { label: "Boundary geo" },
  updatedAt: { label: "Updated at" },
  id: { label: 'Id', required: true },
  listingId: { label: 'Listing' },
  status: { label: 'Status', enum: LISTING_STATUSES },
  brokerId: { label: 'Broker' },
  submittedByUserId: { label: 'Submitted by user' },
  taluka: { label: 'Taluka' },
  village: { label: 'Village' },
  priceVisible: { label: 'Price visible' },
  roadAccess: { label: 'Road access' },
  roadType: { label: 'Road type', enum: ROAD_TYPES },
  declaredDocuments: { label: 'Declared documents' },
  duplicateFlag: { label: 'Duplicate flag' },
  termsAccepted: { label: 'Terms accepted' },
  highRisk: { label: 'High risk' },
  isAppeal: { label: 'Is appeal' },
  appealCount: { label: 'Appeal count', type: 'number' },
  rejectedAt: { label: 'Rejected at', type: 'date' },
  rejectedBy: { label: 'Rejected by' },
  appealBlockedReviewer: { label: 'Appeal blocked reviewer' },
  infoRequestCount: { label: 'Info request count', type: 'number' },
  priceChangesLast30d: { label: 'Price changes last30d', type: 'number' },
  statusReasonCategory: { label: 'Status reason category', enum: SELLER_STATUS_REASONS },
  secondReviewerId: { label: 'Second reviewer' },
  submittedAt: { label: 'Submitted at', type: 'date' },
  verifiedAt: { label: 'Verified at', type: 'date' },
  createdAt: { label: 'Created at', type: 'date' },
  priceMode: { label: 'How the price is shown', enum: ['EXACT', 'RANGE', 'ON_REQUEST'] },
  nearestTownName: { label: 'Nearest town' },
  nearestTownKm: { label: 'Distance to nearest town (km)', type: 'number' },
}

const OWNER_SIDE = ['SELLER', 'BROKER', 'FIELD_AGENT'] as const

/** A listing goes live only when these other records allow it. */
const GO_LIVE_CHECKS: readonly RelatedGuard[] = [
  { entity: 'seller', foreignKey: 'id', localKey: 'sellerId', where: [{ field: 'kycStatus', op: 'eq', value: 'KYC_APPROVED' }], expect: 'some', message: 'The seller’s KYC must be approved before the listing goes live (Seller Onboarding FR-004)' },
  { entity: 'listingDocument', foreignKey: 'listingId', where: [{ field: 'documentType', op: 'eq', value: 'ROR' }], expect: 'some', message: 'The ROR must be uploaded before the listing goes live (PD-006)' },
  { entity: 'boundaryGeometry', foreignKey: 'listingId', where: [{ field: 'mismatchSeverity', op: 'eq', value: 'MAJOR' }], expect: 'none', message: 'A major boundary mismatch blocks Verified (Verification Decision FR-006)' },
  { entity: 'broker', foreignKey: 'id', localKey: 'brokerId', where: [{ field: 'status', op: 'neq', value: 'KYC_APPROVED' }], expect: 'none', message: 'The listing’s broker is not approved yet, so the land cannot go live (Broker Onboarding PD-001)' },
  { entity: 'verificationNextAction', foreignKey: 'listingId', where: [{ field: 'decision', op: 'eq', value: 'DISPUTE' }, { field: 'status', op: 'eq', value: 'OPEN' }], expect: 'none', message: 'The owner told us about a dispute. Legal must close it before the land goes live (Listing Submission EC-003)' },
]

/** Same revenue plot number on another listing = possible duplicate, flagged for admin (FR-007). */
const DUPLICATE_EFFECTS: readonly Effect[] = [
  { kind: 'update', entity: 'listing', foreignKey: 'plotRefs', localKey: 'plotRefs', when: [{ field: 'plotRefs', op: 'truthy' }], ifRelated: { entity: 'listing', foreignKey: 'plotRefs', localKey: 'plotRefs', where: [{ field: 'status', op: 'neq', value: 'ARCHIVED' }] }, where: [{ field: 'status', op: 'neq', value: 'ARCHIVED' }], values: { duplicateFlag: { literal: true } } },
]

/** Every decision writes an append-only VerificationDecision (Verification Decision FR-001, FR-002). */
const decision = (d: string): Effect => ({ kind: 'create', entity: 'verificationDecision', values: { listingId: { field: 'id' }, adminId: { field: '_actorId' }, decision: { literal: d }, reason: { field: 'decisionReason' }, secondReviewerId: { field: 'secondReviewerId' }, checklist: { literal: [] }, decidedAt: { now: true }, reviewChecklistSnapshot: { snapshot: [{ entity: 'listingDocument', foreignKey: 'listingId', fields: ['documentType', 'reviewStatus'] }, { entity: 'boundaryGeometry', foreignKey: 'listingId', fields: ['confidenceLevel', 'mismatchSeverity', 'overlapFlag'] }], own: ['highRisk', 'duplicateFlag'] } }, saveAs: '_decisionId' })
const nextAction = (d: string, action: string, ownerRole: string): Effect => ({ kind: 'create', entity: 'verificationNextAction', values: { listingId: { field: 'id' }, decision: { literal: d }, action: { literal: action }, ownerRole: { literal: ownerRole }, status: { literal: 'OPEN' }, decisionId: { field: '_decisionId' }, dueAt: { daysFromNow: 7 } } })
const notifySeller = (title: string, body: string): Effect => ({ kind: 'create', entity: 'notification', values: { recipientSellerId: { field: 'sellerId' }, recipientAccountId: { field: 'submittedByUserId' }, title: { literal: title }, body: { template: body }, link: { template: '/seller/listings/{id}' }, read: { literal: false } } })
const DECIDERS = ['ADMIN', 'VERIFICATION_LEAD'] as const

export const listingMeta: EntityMeta = {
  key: 'listing',
  table: 'Listing',
  label: 'Listing',
  labelPlural: 'Listings',
  titleField: 'title',
  statusField: 'status',
  spec: listingSpec,
  fields: [
    { key: 'listingId', input: 'readonly', locked: true },
    { key: 'title', input: 'text' },
    { key: 'propertyType', input: 'select', options: PROPERTY_TYPES },
    { key: 'district', input: 'ref', ref: 'geography', refFilter: { type: 'DISTRICT' } },
    { key: 'taluka', input: 'ref', ref: 'geography', refFilter: { type: 'TALUKA' } },
    { key: 'village', input: 'text' },
    { key: 'locationText', input: 'text' },
    { key: 'geoLat', input: 'number' },
    { key: 'geoLng', input: 'number' },
    { key: 'landSizeValue', input: 'number' },
    { key: 'landSizeUnit', input: 'select', options: LAND_SIZE_UNITS },
    { key: 'language', input: 'select', options: LISTING_LANGUAGES },
    { key: 'askingPriceInr', input: 'money' },
    { key: 'priceVisible', input: 'checkbox' },
    { key: 'roadAccess', input: 'checkbox' },
    { key: 'roadType', input: 'select', options: ROAD_TYPES },
    { key: 'landmark', input: 'text' },
    { key: 'plotRefs', input: 'text' },
    { key: 'declaredDocuments', input: 'multiselect', options: TRACKED_DOCUMENT_TYPES },
    { key: 'description', input: 'textarea' },
    { key: 'termsAccepted', input: 'checkbox' },
    { key: 'sellerId', input: 'ref', ref: 'seller', locked: true },
    { key: 'brokerId', input: 'ref', ref: 'broker' },
    { key: 'submitterRole', input: 'select', options: SUBMITTER_ROLES },
    { key: 'source', input: 'select', options: LISTING_SOURCES, locked: true },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'statusReasonCategory', input: 'select', options: SELLER_STATUS_REASONS, locked: true },
    { key: 'duplicateFlag', input: 'checkbox', staffOnly: true, locked: true },
    { key: 'highRisk', input: 'checkbox', staffOnly: true },
    { key: 'decisionReason', input: 'textarea', staffOnly: true, locked: true },
    { key: 'secondReviewerId', input: 'ref', ref: 'employee', staffOnly: true, locked: true },
    { key: 'finalRejection', input: 'checkbox', staffOnly: true, locked: true },
    { key: 'appealReason', input: 'textarea', locked: true },
    { key: 'appealCount', input: 'readonly', staffOnly: true, locked: true },
    { key: 'infoRequestCount', input: 'readonly', staffOnly: true, locked: true },
    { key: 'rejectedBy', input: 'ref', ref: 'employee', staffOnly: true, locked: true },
    { key: 'mapX', input: 'number', staffOnly: true },
    { key: 'mapY', input: 'number', staffOnly: true },
    { key: 'priceMin', input: 'money' },
    { key: 'priceMax', input: 'money' },
    { key: 'mediaAssets', input: 'readonly', locked: true },
    { key: 'boundaryStatus', input: 'text', locked: true },
    { key: 'boundaryGeo', input: 'readonly', locked: true },
    { key: 'updatedAt', input: 'datetime', locked: true },
    { key: 'priceMode', input: 'select', options: ['EXACT', 'RANGE', 'ON_REQUEST'] },
    { key: 'nearestTownName', input: 'text', locked: true },
    { key: 'nearestTownKm', input: 'number', locked: true },
  ],
  transitions: [
    { action: 'mark_high_risk', label: 'Mark as high risk', from: ['SUBMITTED', 'UNDER_REVIEW', 'PENDING_INFO', 'INTERNAL_APPROVED'], to: { field: 'status' }, actors: ['ADMIN', 'VERIFICATION_LEAD', 'VERIFIER'], guards: [{ field: 'highRisk', op: 'falsy', message: 'Already marked as high risk' }], set: { highRisk: { literal: true } }, prdRef: 'Verification Decision A-001' },
    { action: 'clear_high_risk', label: 'Remove the high-risk mark', from: ['SUBMITTED', 'UNDER_REVIEW', 'PENDING_INFO', 'INTERNAL_APPROVED'], to: { field: 'status' }, actors: DECIDERS, guards: [{ field: 'highRisk', op: 'truthy', message: 'This land is not marked as high risk' }], set: { highRisk: { literal: false } }, prdRef: 'Verification Decision A-001' },
    { action: 'submit', label: 'Submit for review', from: ['DRAFT'], to: 'SUBMITTED', actors: OWNER_SIDE, guards: [
      { field: 'propertyType', op: 'truthy', message: 'Choose the property type' },
      { field: 'landSizeValue', op: 'gt', value: 0, message: 'Enter the land size' },
      { field: 'locationText', op: 'anyOf', other: ['locationText', 'geoLat'], message: 'Give a location or drop a pin (at least one is required)' },
      { field: 'termsAccepted', op: 'truthy', message: 'Accept the listing terms before submitting (FR-008)' },
    ], related: [
      { entity: 'listing', foreignKey: 'plotRefs', localKey: 'plotRefs', sameAs: ['submittedByUserId'], excludeSelf: true, where: [{ field: 'status', op: 'neq', value: 'ARCHIVED' }, { field: 'plotRefs', op: 'truthy' }], expect: 'none', message: 'You already have a listing for this plot number. Edit that listing instead — or withdraw it first to list again (Land Listing Submission PD-004)' },
    ], set: { submittedAt: { now: true }, listingId: { template: 'BPE-2026-{id}' } }, tone: 'primary', effects: [
      ...DUPLICATE_EFFECTS,
      { kind: 'create', entity: 'notification', values: { recipientRole: { literal: 'VERIFICATION_LEAD' }, title: { literal: 'New listing in the review queue' }, body: { template: '{title} — {locationText}' }, link: { literal: '/admin/verification' }, read: { literal: false } } },
    ], prdRef: 'Land Listing Submission §17, BR-001, FR-005, FR-006, FR-007' },
    { action: 'delete_draft', label: 'Delete draft', from: ['DRAFT'], to: 'ARCHIVED', actors: ['SELLER'], tone: 'danger', prdRef: 'Land Listing Submission §17' },
    { action: 'withdraw', label: 'Withdraw listing', from: ['SUBMITTED', 'UNDER_REVIEW', 'PENDING_INFO', 'HOLD', 'INTERNAL_APPROVED', 'VERIFIED', 'REJECTED', 'PAUSED'], to: 'ARCHIVED', actors: ['SELLER', 'BROKER'], tone: 'danger', prdRef: 'Land Listing Submission §17 — removed from buyers at once, record kept' },
    { action: 'appeal', label: 'Appeal rejection', from: ['REJECTED'], to: 'UNDER_REVIEW', actors: ['SELLER', 'BROKER'], inputs: ['appealReason'], guards: [
      { field: 'appealReason', op: 'minLength', value: 20, message: 'Explain your appeal in at least 20 characters' },
      { field: 'finalRejection', op: 'falsy', message: 'This rejection is final (the land was found fake, unauthorised or disputed) and cannot be appealed (Listing Status PD-006)' },
      { field: 'appealCount', op: 'lt', value: 2, message: 'A rejection can be appealed at most twice (PD-006)' },
      { field: 'rejectedAt', op: 'notOlderThanDays', value: 30, message: 'Appeals are possible within 30 days of the rejection (PD-006)' },
    ], set: { isAppeal: { literal: true }, appealCount: { increment: 'appealCount' }, appealBlockedReviewer: { field: 'rejectedBy' } }, effects: [
      { kind: 'create', entity: 'notification', values: { recipientRole: { literal: 'VERIFICATION_LEAD' }, title: { literal: 'New listing appeal' }, body: { template: '{title}: {appealReason}' }, link: { literal: '/admin/verification' }, read: { literal: false } } },
    ], prdRef: 'Listing Status PD-006 — own queue, max 2 within 30 days, decided by another admin within 5 working days' },
    { action: 'begin_review', label: 'Begin review', from: ['SUBMITTED'], to: 'UNDER_REVIEW', actors: ['ADMIN', 'VERIFICATION_LEAD', 'VERIFIER'], prdRef: 'Land Listing Submission §17' },
    { action: 'verify', label: 'Approve & verify (go live)', from: ['UNDER_REVIEW'], to: 'VERIFIED', actors: DECIDERS, inputs: ['decisionReason', 'secondReviewerId'], guards: [{ field: 'secondReviewerId', op: 'neqField', other: '_actorId', message: 'The second reviewer must be someone else, not you' }, { field: 'plotRefs', op: 'truthy', message: 'Add the plot number before the land goes live (Seller Listing PD-005)' }, { field: 'appealBlockedReviewer', op: 'neqField', other: '_actorId', message: 'The admin who rejected this listing cannot decide its appeal (PD-006)' }, { field: 'decisionReason', op: 'minLength', value: 20, message: 'A verification decision needs a reason of at least 20 characters (VerificationDecision.reason)' }, { field: 'declaredDocuments', op: 'includes', value: 'ROR', message: 'Only the ROR is required for a listing to go live — it is missing (PD-006)' }], related: GO_LIVE_CHECKS, set: { appealBlockedReviewer: { literal: '' }, isAppeal: { literal: false }, verifiedAt: { now: true }, statusReasonCategory: { literal: '' } }, effects: [decision('VERIFIED'), notifySeller('Your listing is live', '{title} is now verified and visible to buyers.')], tone: 'primary', prdRef: 'Verification Decision FR-001, FR-006; Seller Onboarding FR-004; BR-002' },
    { action: 'reject', label: 'Reject', from: ['UNDER_REVIEW', 'HOLD'], to: 'REJECTED', actors: DECIDERS, inputs: ['statusReasonCategory', 'decisionReason', 'finalRejection'], guards: [{ field: 'appealBlockedReviewer', op: 'neqField', other: '_actorId', message: 'The admin who rejected this listing cannot decide its appeal (PD-006)' }, { field: 'decisionReason', op: 'minLength', value: 20, message: 'A rejection needs a reason of at least 20 characters' }, { field: 'statusReasonCategory', op: 'truthy', message: 'Pick the reason category the seller will see' }], set: { rejectedAt: { now: true }, rejectedBy: { field: '_actorId' }, appealBlockedReviewer: { literal: '' }, isAppeal: { literal: false } }, effects: [decision('REJECTED'), nextAction('REJECTED', 'Seller may appeal; verification team to answer the appeal', 'VERIFICATION_LEAD'), notifySeller('Listing not approved', '{title}: see the reason in your listing status.')], tone: 'danger', prdRef: 'Land Listing Submission §17; Verification Decision FR-005' },
    { action: 'request_info', label: 'Request more info', from: ['UNDER_REVIEW'], to: 'PENDING_INFO', actors: ['ADMIN', 'VERIFICATION_LEAD', 'VERIFIER'], inputs: ['decisionReason', 'statusReasonCategory'], guards: [{ field: 'decisionReason', op: 'minLength', value: 20, message: 'Explain what is needed in at least 20 characters' }, { field: '_items', op: 'minLength', value: 3, message: 'List what the seller must send' }, { field: 'statusReasonCategory', op: 'truthy', message: 'Pick what information is needed' }, { field: 'infoRequestCount', op: 'lt', value: 3, message: 'Three more-info requests have been raised. The Verification Lead now approves, rejects or allows one more (Listing Status PD-007)' }], set: { infoRequestCount: { increment: 'infoRequestCount' } }, effects: [
      decision('PENDING_INFO'),
      nextAction('PENDING_INFO', 'Wait for the seller to send the requested information', 'SELLER'),
      { kind: 'create', entity: 'moreInfoRequest', values: { listingId: { field: 'id' }, status: { literal: 'OPEN' }, category: { field: 'statusReasonCategory' }, sellerDescription: { field: '_items' }, internalNote: { field: 'decisionReason' }, unlockedFields: { literal: ['locationText', 'plotRefs', 'declaredDocuments', 'askingPriceInr', 'description'] }, sellerResponse: { literal: '' }, raisedByUserId: { field: '_actorId' }, raisedAt: { now: true }, resolvedAt: { literal: '' } } },
      { kind: 'create', entity: 'notification', when: [{ field: 'infoRequestCount', op: 'gte', value: 3 }], values: { recipientRole: { literal: 'VERIFICATION_LEAD' }, title: { literal: 'Third more-info request on a listing — your decision' }, body: { field: 'title' }, link: { template: '/admin/verification/{id}' }, read: { literal: false } } },
      notifySeller('More information needed', '{title}: we need: {_items}'),
    ], prdRef: 'Land Listing Submission §17; Verification Decision FR-003, FR-005; Listing Status FR-003', ask: [{ key: '_items', label: 'What the seller must send, one per line', input: 'textarea' }] },
    { action: 'allow_extra_info', label: 'Allow one more info request', from: ['UNDER_REVIEW'], to: 'PENDING_INFO', actors: ['VERIFICATION_LEAD'], inputs: ['decisionReason', 'statusReasonCategory'], guards: [{ field: 'decisionReason', op: 'minLength', value: 20, message: 'Explain what is needed in at least 20 characters' }, { field: '_items', op: 'minLength', value: 3, message: 'List what the seller must send' }, { field: 'statusReasonCategory', op: 'truthy', message: 'Pick what information is needed' }, { field: 'infoRequestCount', op: 'gte', value: 3, message: 'Use the normal request until three have been raised' }, { field: 'infoRequestCount', op: 'lt', value: 4, message: 'Only one extra request is allowed — approve or reject now (PD-007)' }], set: { infoRequestCount: { increment: 'infoRequestCount' } }, effects: [
      decision('PENDING_INFO'),
      { kind: 'create', entity: 'moreInfoRequest', values: { listingId: { field: 'id' }, status: { literal: 'OPEN' }, category: { field: 'statusReasonCategory' }, sellerDescription: { field: '_items' }, internalNote: { field: 'decisionReason' }, unlockedFields: { literal: ['locationText', 'plotRefs', 'declaredDocuments', 'askingPriceInr', 'description'] }, sellerResponse: { literal: '' }, raisedByUserId: { field: '_actorId' }, raisedAt: { now: true }, resolvedAt: { literal: '' } } },
      notifySeller('More information needed', '{title}: we need: {_items}'),
    ], prdRef: 'Listing Status PD-007', ask: [{ key: '_items', label: 'What the seller must send, one per line', input: 'textarea' }] },
    { action: 'provide_info', label: 'Send the requested information', from: ['PENDING_INFO'], to: 'SUBMITTED', actors: OWNER_SIDE, effects: DUPLICATE_EFFECTS, prdRef: 'Land Listing Submission §17' },
    { action: 'hold', label: 'Place on hold (trust / legal risk)', from: ['SUBMITTED', 'UNDER_REVIEW', 'PENDING_INFO', 'INTERNAL_APPROVED', 'VERIFIED', 'PAUSED'], to: 'HOLD', actors: DECIDERS, inputs: ['decisionReason'], guards: [{ field: 'decisionReason', op: 'minLength', value: 20, message: 'A hold needs a reason of at least 20 characters' }], set: { statusReasonCategory: { literal: 'TRUST_OR_LEGAL_RISK' } }, effects: [decision('HOLD'), nextAction('HOLD', 'Legal / Risk to review the trust or legal risk', 'LEGAL_RISK'), notifySeller('Listing on hold', '{title} has been placed on hold while we check a concern.')], tone: 'danger', prdRef: 'Verification Decision PD-004, FR-005 — removed from buyers at once' },
    { action: 'clear_hold', label: 'Clear risk (back to review)', from: ['HOLD'], to: 'UNDER_REVIEW', actors: ['ADMIN', 'VERIFICATION_LEAD', 'LEGAL_RISK'], prdRef: 'Land Listing Submission §17', inputs: ['decisionReason'], guards: [{ field: 'decisionReason', op: 'minLength', value: 20, message: 'Say why the risk is cleared (at least 20 characters)' }], effects: [decision('HOLD_CLEARED'), notifySeller('Your listing is back in review', '{title}: the concern was checked. Review goes on.')] },
    { action: 'internal_approve', label: 'Approve for internal use only', from: ['UNDER_REVIEW'], to: 'INTERNAL_APPROVED', actors: DECIDERS, inputs: ['decisionReason'], guards: [{ field: 'decisionReason', op: 'minLength', value: 20, message: 'Give a reason of at least 20 characters' }], effects: [decision('INTERNAL_APPROVED')], prdRef: 'Verification Decision Q-002' },
    { action: 'make_public', label: 'Make public', from: ['INTERNAL_APPROVED'], to: 'VERIFIED', actors: DECIDERS, related: GO_LIVE_CHECKS, set: { verifiedAt: { now: true } }, prdRef: 'Land Listing Submission §17', inputs: ['decisionReason', 'secondReviewerId'], guards: [{ field: 'secondReviewerId', op: 'neqField', other: '_actorId', message: 'The second reviewer must be someone else, not you' }, { field: 'decisionReason', op: 'minLength', value: 20, message: 'A verification decision needs a reason of at least 20 characters' }, { field: 'plotRefs', op: 'truthy', message: 'Add the plot number before the land goes live' }], effects: [decision('VERIFIED'), notifySeller('Your listing is live', '{title} is now verified and visible to buyers.')] },
    { action: 'pause', label: 'Pause listing', from: ['VERIFIED'], to: 'PAUSED', actors: ['SELLER'], prdRef: 'State table: PAUSED by the seller' },
    { action: 'resume', label: 'Resume (sends to review)', from: ['PAUSED'], to: 'SUBMITTED', actors: ['SELLER'], prdRef: 'State table: PAUSED' },
  ],
  rules: [
    { kind: 'guard', id: 'lst-price-range', when: [{ field: 'priceMode', op: 'eq', value: 'RANGE' }, { field: 'priceMin', op: 'truthy' }, { field: 'priceMax', op: 'truthy' }], require: [{ field: 'priceMax', op: 'gteField', other: 'priceMin' }], message: 'The higher price must not be below the lower one', prdRef: 'Seller Listing PD-003' },
    { kind: 'compute', id: 'lst-completeness', field: 'completeness', label: 'Still needed for verification', cases: [
      { when: [{ field: 'locationText', op: 'falsy' }, { field: 'geoLat', op: 'falsy' }], value: { literal: 'Location or map pin' } },
      { when: [{ field: 'plotRefs', op: 'falsy' }], value: { literal: 'Plot / khata number' } },
      { when: [{ field: 'declaredDocuments', op: 'excludes', value: 'ROR' }], value: { literal: 'ROR (required to go live)' } },
      { when: [{ field: 'askingPriceInr', op: 'falsy' }], value: { literal: 'Asking price' } },
      { when: [{ field: 'termsAccepted', op: 'falsy' }], value: { literal: 'Listing terms acceptance' } },
    ], otherwise: { literal: 'Complete' }, prdRef: 'Listing Status FR-002 (completeness indicator)' },
    { kind: 'compute', id: 'lst-price-display', field: 'priceDisplay', label: 'Price', cases: [{ when: [{ field: 'priceVisible', op: 'falsy' }], value: { literal: 'Price on Request' } }, { when: [{ field: 'priceMode', op: 'eq', value: 'ON_REQUEST' }], value: { literal: 'Price on Request' } }, { when: [{ field: 'priceMode', op: 'eq', value: 'RANGE' }, { field: 'priceMin', op: 'truthy' }, { field: 'priceMax', op: 'truthy' }], value: { template: '₹{priceMin} – ₹{priceMax}' } }, { when: [{ field: 'askingPriceInr', op: 'falsy' }], value: { literal: 'Price on Request' } }], otherwise: { format: 'inr', field: 'askingPriceInr' }, prdRef: 'PDP EC-002' },
    { kind: 'compute', id: 'lst-size-display', field: 'sizeDisplay', label: 'Size', cases: [], otherwise: { format: 'number', field: 'landSizeValue', suffixField: 'landSizeUnit' }, prdRef: 'PDP API size_display' },
    { kind: 'compute', id: 'lst-buyer-visible', field: 'buyerVisible', label: 'Visible to buyers', cases: [{ when: [{ field: 'status', op: 'in', value: BUYER_VISIBLE_STATUSES }], value: { literal: true } }], otherwise: { literal: false }, prdRef: 'PDP BR-001' },
    { kind: 'compute', id: 'lst-seller-status', field: 'sellerStatusLabel', label: 'Status (seller view)', cases: [
      { when: [{ field: 'status', op: 'eq', value: 'DRAFT' }], value: { literal: 'Incomplete' } },
      { when: [{ field: 'status', op: 'eq', value: 'SUBMITTED' }], value: { literal: 'Under review' } },
      { when: [{ field: 'status', op: 'eq', value: 'UNDER_REVIEW' }], value: { literal: 'Being verified' } },
      { when: [{ field: 'status', op: 'eq', value: 'INTERNAL_APPROVED' }], value: { literal: 'Approved, not yet live' } },
      { when: [{ field: 'status', op: 'eq', value: 'PENDING_INFO' }], value: { literal: 'More info needed' } },
      { when: [{ field: 'status', op: 'eq', value: 'HOLD' }], value: { literal: 'On hold' } },
      { when: [{ field: 'status', op: 'eq', value: 'VERIFIED' }], value: { literal: 'Live' } },
      { when: [{ field: 'status', op: 'eq', value: 'REJECTED' }], value: { literal: 'Not approved' } },
      { when: [{ field: 'status', op: 'eq', value: 'PAUSED' }], value: { literal: 'Paused' } },
    ], otherwise: { literal: 'Withdrawn' }, prdRef: 'Listing Status BR-001 (approved seller-facing taxonomy)' },
  ],
  prd: ['seller-listing-submission', 'seller-listing-status', 'buyer-pdp', 'admin-verification-decision'],
  idPrefix: 'lst',
}

export const listings: Listing[] = [
  { id: 'lst-001', listingId: 'BPE-2026-000001', title: '2.5 acre farmland near Jatni highway', description: 'Flat cultivable land with a borewell, two minutes from the Jatni–Khurda road. Paddy grown last season.', status: 'VERIFIED', sellerId: 'sel-001', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-001', source: 'SELF_SERVE', propertyType: 'AGRICULTURAL_LAND', district: 'geo-khordha', taluka: 'geo-jatni', village: 'Bentapur', locationText: 'Bentapur, Jatni, Khordha', geoLat: 20.17, geoLng: 85.71, landSizeValue: 2.5, language: 'OD', landSizeUnit: 'ACRE', askingPriceInr: 4200000, priceVisible: true, roadAccess: true, roadType: 'PAKKA', landmark: 'Bentapur Shiva temple', plotRefs: 'Khata 214, Plot 1187', declaredDocuments: ['ROR', 'ENCUMBRANCE_CERTIFICATE', 'MUTATION_RECORD'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 1, statusReasonCategory: '', decisionReason: 'ROR matches owner KYC; boundary field-checked; no encumbrance found.', secondReviewerId: '', mapX: 69.2, mapY: 35.2, submittedAt: '2026-10-22T06:00:00.000Z', verifiedAt: '2026-11-04T09:00:00.000Z', createdAt: '2026-10-21T06:00:00.000Z', priceMin: 4200000, priceMax: 4200000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-10-21T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Khordha', nearestTownKm: 6 },
  { id: 'lst-002', listingId: 'BPE-2026-000002', title: 'Residential plot in Patia, 40 decimal', description: 'Corner plot in a developing residential pocket, 30 ft road on two sides.', status: 'VERIFIED', sellerId: 'sel-001', brokerId: 'brk-001', submitterRole: 'BROKER', submittedByUserId: 'acc-003', source: 'SELF_SERVE', propertyType: 'RESIDENTIAL_PLOT', district: 'geo-khordha', taluka: 'geo-bhubaneswar', village: 'Patia', locationText: 'Patia, Bhubaneswar', geoLat: 20.35, geoLng: 85.82, landSizeValue: 40, language: 'OD', landSizeUnit: 'DECIMAL', askingPriceInr: null, priceVisible: false, roadAccess: true, roadType: 'PAKKA', landmark: 'Near KIIT Square', plotRefs: 'Khata 77, Plot 412/2', declaredDocuments: ['ROR', 'TITLE_DEED', 'SURVEY_SKETCH'], duplicateFlag: false, termsAccepted: true, highRisk: true, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 0, statusReasonCategory: '', decisionReason: 'High-value urban plot; title chain checked by second reviewer.', secondReviewerId: 'emp-010', mapX: 73.6, mapY: 28.4, submittedAt: '2026-10-28T06:00:00.000Z', verifiedAt: '2026-11-12T09:00:00.000Z', createdAt: '2026-10-27T06:00:00.000Z', priceMin: 4500000, priceMax: 4500000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-10-27T06:00:00.000Z", priceMode: 'ON_REQUEST', nearestTownName: 'Khordha', nearestTownKm: 13 },
  { id: 'lst-003', listingId: 'BPE-2026-000003', title: '1 acre mango orchard, Pipili', description: 'Grafted mango orchard, 60 trees, fenced on three sides.', status: 'VERIFIED', sellerId: 'sel-002', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-004', source: 'AGENT_ASSISTED', propertyType: 'AGRICULTURAL_LAND', district: 'geo-puri', taluka: 'geo-pipili', village: 'Pipili', locationText: 'Pipili, Puri', geoLat: 20.11, geoLng: 85.83, landSizeValue: 1, language: 'OD', landSizeUnit: 'ACRE', askingPriceInr: 1850000, priceVisible: true, roadAccess: true, roadType: 'KACHA', landmark: 'Pipili applique market', plotRefs: 'Khata 9, Plot 331', declaredDocuments: ['ROR', 'PATTA'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 0, statusReasonCategory: '', decisionReason: 'Representative authority letter verified; ROR in owner name.', secondReviewerId: '', mapX: 78.4, mapY: 34.4, submittedAt: '2026-11-12T06:00:00.000Z', verifiedAt: '2026-11-26T09:00:00.000Z', createdAt: '2026-11-11T06:00:00.000Z', priceMin: 1850000, priceMax: 1850000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-11-11T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Puri', nearestTownKm: 11 },
  { id: 'lst-004', listingId: 'BPE-2026-000004', title: 'Commercial frontage on Cuttack–Banki road', description: 'Road-facing land suitable for a showroom or warehouse.', status: 'VERIFIED', sellerId: 'sel-001', brokerId: 'brk-003', submitterRole: 'BROKER', submittedByUserId: 'acc-003', source: 'SELF_SERVE', propertyType: 'COMMERCIAL_PLOT', district: 'geo-cuttack', taluka: 'geo-banki', village: 'Banki', locationText: 'Banki, Cuttack', geoLat: 20.37, geoLng: 85.53, landSizeValue: 12000, language: 'OD', landSizeUnit: 'SQ_FT', askingPriceInr: 9600000, priceVisible: true, roadAccess: true, roadType: 'HIGHWAY', landmark: 'Banki bus stand', plotRefs: 'Khata 501, Plot 88', declaredDocuments: ['ROR', 'ENCUMBRANCE_CERTIFICATE'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 2, statusReasonCategory: '', decisionReason: 'All declared documents reviewed; boundary from survey sketch.', secondReviewerId: '', mapX: 69.6, mapY: 25.6, submittedAt: '2026-11-15T06:00:00.000Z', verifiedAt: '2026-12-01T09:00:00.000Z', createdAt: '2026-11-14T06:00:00.000Z', priceMin: 9600000, priceMax: 9600000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-11-14T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Cuttack', nearestTownKm: 9 },
  { id: 'lst-005', listingId: 'BPE-2026-000005', title: 'Farmhouse land near Konark', description: 'Quiet coastal land with coconut trees, 4 km from the Sun Temple.', status: 'UNDER_REVIEW', sellerId: 'sel-002', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-004', source: 'AGENT_ASSISTED', propertyType: 'FARMHOUSE_LAND', district: 'geo-puri', taluka: 'geo-konark', village: 'Konark', locationText: 'Konark, Puri', geoLat: 19.89, geoLng: 86.09, landSizeValue: 80, language: 'OD', landSizeUnit: 'DECIMAL', askingPriceInr: 3100000, priceVisible: true, roadAccess: true, roadType: 'KACHA', landmark: 'Chandrabhaga beach road', plotRefs: 'Khata 63', declaredDocuments: ['ROR'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 0, statusReasonCategory: '', decisionReason: '', secondReviewerId: '', mapX: 83.6, mapY: 37.2, submittedAt: '2026-12-10T06:00:00.000Z', verifiedAt: '', createdAt: '2026-12-09T06:00:00.000Z', priceMin: 3100000, priceMax: 3100000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-12-09T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Puri', nearestTownKm: 7 },
  { id: 'lst-006', listingId: 'BPE-2026-000006', title: '3 acre paddy land, Athagarh', description: 'Irrigated paddy land beside the canal.', status: 'PENDING_INFO', sellerId: 'sel-001', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-001', source: 'SELF_SERVE', propertyType: 'AGRICULTURAL_LAND', district: 'geo-cuttack', taluka: 'geo-athagarh', village: 'Athagarh', locationText: 'Athagarh, Cuttack', geoLat: null, geoLng: null, landSizeValue: 3, language: 'OD', landSizeUnit: 'ACRE', askingPriceInr: 3600000, priceVisible: true, roadAccess: false, roadType: 'NONE', landmark: '', plotRefs: 'Khata 120', declaredDocuments: ['ROR'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 1, priceChangesLast30d: 0, statusReasonCategory: 'DOCUMENT_UNCLEAR', decisionReason: '', secondReviewerId: '', mapX: 70.8, mapY: 20.8, submittedAt: '2026-12-05T06:00:00.000Z', verifiedAt: '', createdAt: '2026-12-04T06:00:00.000Z', priceMin: 3600000, priceMax: 3600000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-12-04T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Cuttack', nearestTownKm: 14 },
  { id: 'lst-007', listingId: 'BPE-2026-000007', title: 'Plot near Jatni railway station', description: 'Residential plot with clear access road.', status: 'HOLD', sellerId: 'sel-001', brokerId: 'brk-001', submitterRole: 'BROKER', submittedByUserId: 'acc-003', source: 'SELF_SERVE', propertyType: 'RESIDENTIAL_PLOT', district: 'geo-khordha', taluka: 'geo-jatni', village: 'Jatni', locationText: 'Jatni, Khordha', geoLat: 20.16, geoLng: 85.70, landSizeValue: 25, language: 'OD', landSizeUnit: 'DECIMAL', askingPriceInr: 1500000, priceVisible: true, roadAccess: true, roadType: 'PAKKA', landmark: 'Jatni railway station', plotRefs: 'Khata 330', declaredDocuments: ['ROR', 'TITLE_DEED'], duplicateFlag: true, termsAccepted: true, highRisk: true, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 0, statusReasonCategory: 'TRUST_OR_LEGAL_RISK', decisionReason: 'Complaint C-000002 alleges a competing family claim on the same khata.', secondReviewerId: '', mapX: 70.4, mapY: 33.6, submittedAt: '2026-11-20T06:00:00.000Z', verifiedAt: '', createdAt: '2026-11-19T06:00:00.000Z', priceMin: 1500000, priceMax: 1500000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-11-19T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Khordha', nearestTownKm: 12 },
  { id: 'lst-008', listingId: 'BPE-2026-000008', title: 'Agricultural land, Banki outskirts', description: 'Dry land, suitable for horticulture.', status: 'REJECTED', sellerId: 'sel-001', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-001', source: 'SELF_SERVE', propertyType: 'AGRICULTURAL_LAND', district: 'geo-cuttack', taluka: 'geo-banki', village: 'Banki', locationText: 'Banki outskirts, Cuttack', geoLat: null, geoLng: null, landSizeValue: 1.2, language: 'OD', landSizeUnit: 'ACRE', askingPriceInr: 900000, priceVisible: true, roadAccess: false, roadType: 'NONE', landmark: '', plotRefs: '', declaredDocuments: [], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '2026-12-08T10:00:00.000Z', rejectedBy: 'emp-003', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 0, statusReasonCategory: 'OWNERSHIP_QUESTION', decisionReason: 'No ROR supplied and the seller is not the recorded owner.', secondReviewerId: '', mapX: 68.4, mapY: 26.4, submittedAt: '2026-11-01T06:00:00.000Z', verifiedAt: '', createdAt: '2026-10-31T06:00:00.000Z', priceMin: 900000, priceMax: 900000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-10-31T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Cuttack', nearestTownKm: 10 },
  { id: 'lst-009', listingId: '', title: 'Plot behind Pipili school', description: '', status: 'DRAFT', sellerId: 'sel-002', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-004', source: 'SELF_SERVE', propertyType: 'RESIDENTIAL_PLOT', district: 'geo-puri', taluka: 'geo-pipili', village: '', locationText: '', geoLat: null, geoLng: null, landSizeValue: 10, language: 'OD', landSizeUnit: 'DECIMAL', askingPriceInr: null, priceVisible: false, roadAccess: false, roadType: 'NONE', landmark: '', plotRefs: '', declaredDocuments: [], duplicateFlag: false, termsAccepted: false, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 0, statusReasonCategory: '', decisionReason: '', secondReviewerId: '', mapX: 78.8, mapY: 33.6, submittedAt: '', verifiedAt: '', createdAt: '2026-12-15T06:00:00.000Z', priceMin: 900000, priceMax: 900000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-12-15T06:00:00.000Z", priceMode: 'ON_REQUEST', nearestTownName: 'Puri', nearestTownKm: 8 },
  { id: 'lst-010', listingId: 'BPE-2026-000010', title: 'Investment land near Bhubaneswar ring road', description: 'Land on the proposed ring road alignment.', status: 'SUBMITTED', sellerId: 'sel-001', brokerId: 'brk-003', submitterRole: 'BROKER', submittedByUserId: 'acc-003', source: 'SELF_SERVE', propertyType: 'AGRICULTURAL_LAND', district: 'geo-khordha', taluka: 'geo-bhubaneswar', village: '', locationText: 'Ring road, Bhubaneswar', geoLat: 20.29, geoLng: 85.76, landSizeValue: 1.8, language: 'OD', landSizeUnit: 'ACRE', askingPriceInr: 7200000, priceVisible: true, roadAccess: true, roadType: 'PAKKA', landmark: '', plotRefs: 'Khata 902', declaredDocuments: ['ROR', 'KHATA'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 0, statusReasonCategory: '', decisionReason: '', secondReviewerId: '', mapX: 71.6, mapY: 30.8, submittedAt: '2026-12-16T06:00:00.000Z', verifiedAt: '', createdAt: '2026-12-16T05:00:00.000Z', priceMin: 7200000, priceMax: 7200000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-12-16T05:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Khordha', nearestTownKm: 6 },
  { id: 'lst-011', listingId: 'BPE-2026-000011', title: '16 guntha farmland, Hullahalli', description: 'Red soil land with mango and coconut trees along the edge.', status: 'VERIFIED', sellerId: 'sel-005', brokerId: 'brk-005', submitterRole: 'BROKER', submittedByUserId: 'acc-010', source: 'SELF_SERVE', propertyType: 'AGRICULTURAL_LAND', district: 'geo-mysuru', taluka: 'geo-nanjangud', village: 'Hullahalli', locationText: 'Hullahalli, Nanjangud, Mysuru, Karnataka 571314', geoLat: 12.0627, geoLng: 76.6756, landSizeValue: 16, language: 'KN', landSizeUnit: 'GUNTHA', askingPriceInr: 4060000, priceVisible: true, roadAccess: true, roadType: 'PAKKA', landmark: 'Kabini canal bridge', plotRefs: 'Sy. No. 100/1', declaredDocuments: ['ROR'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 0, statusReasonCategory: '', decisionReason: 'Land record matches owner KYC; boundary checked; no encumbrance found.', secondReviewerId: '', mapX: 20.1, mapY: 73.5, submittedAt: '2026-10-19T06:00:00.000Z', verifiedAt: '2026-10-28T06:00:00.000Z', createdAt: '2026-10-18T06:00:00.000Z', priceMin: 4060000, priceMax: 4060000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-10-18T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Mysuru', nearestTownKm: 13 },
  { id: 'lst-012', listingId: 'BPE-2026-000012', title: '3.8 acre farmland, Bilikere', description: 'Red soil land with mango and coconut trees along the edge.', status: 'VERIFIED', sellerId: 'sel-005', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-010', source: 'AGENT_ASSISTED', propertyType: 'AGRICULTURAL_LAND', district: 'geo-mysuru', taluka: 'geo-hunsur', village: 'Bilikere', locationText: 'Bilikere, Hunsur, Mysuru, Karnataka 571103', geoLat: 12.3048, geoLng: 76.3525, landSizeValue: 3.8, language: 'KN', landSizeUnit: 'ACRE', askingPriceInr: 6040000, priceVisible: true, roadAccess: true, roadType: 'PAKKA', landmark: 'Bilikere grama panchayat', plotRefs: 'Sy. No. 113/2', declaredDocuments: ['ROR', 'ENCUMBRANCE_CERTIFICATE'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 1, statusReasonCategory: '', decisionReason: 'Land record matches owner KYC; boundary checked; no encumbrance found.', secondReviewerId: '', mapX: 20.4, mapY: 73.4, submittedAt: '2026-10-21T06:00:00.000Z', verifiedAt: '2026-10-30T06:00:00.000Z', createdAt: '2026-10-20T06:00:00.000Z', priceMin: 6040000, priceMax: 6040000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-10-20T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Mysuru', nearestTownKm: 11 },
  { id: 'lst-013', listingId: 'BPE-2026-000013', title: '19 guntha residential plot, Nittur', description: 'Corner plot in a growing residential layout, 30 ft road.', status: 'VERIFIED', sellerId: 'sel-006', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-011', source: 'SELF_SERVE', propertyType: 'RESIDENTIAL_PLOT', district: 'geo-tumakuru', taluka: 'geo-gubbi', village: 'Nittur', locationText: 'Nittur, Gubbi, Tumakuru, Karnataka 572223', geoLat: 13.3128, geoLng: 76.9276, landSizeValue: 19, language: 'KN', landSizeUnit: 'GUNTHA', askingPriceInr: 4750000, priceVisible: true, roadAccess: true, roadType: 'HIGHWAY', landmark: 'Nittur railway halt', plotRefs: 'Sy. No. 126/3', declaredDocuments: ['ROR', 'ENCUMBRANCE_CERTIFICATE', 'MUTATION_RECORD'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 2, statusReasonCategory: '', decisionReason: 'Land record matches owner KYC; boundary checked; no encumbrance found.', secondReviewerId: '', mapX: 25.1, mapY: 62.4, submittedAt: '2026-10-23T06:00:00.000Z', verifiedAt: '2026-11-01T06:00:00.000Z', createdAt: '2026-10-22T06:00:00.000Z', priceMin: 4750000, priceMax: 4750000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-10-22T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Tumakuru', nearestTownKm: 9 },
  { id: 'lst-014', listingId: 'BPE-2026-000014', title: '59 cent farmhouse land, Kaza', description: 'Quiet land with coconut and mango trees, good for a weekend farmhouse.', status: 'VERIFIED', sellerId: 'sel-006', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-011', source: 'SELF_SERVE', propertyType: 'FARMHOUSE_LAND', district: 'geo-guntur', taluka: 'geo-mangalagiri', village: 'Kaza', locationText: 'Kaza, Mangalagiri, Guntur, Andhra Pradesh 522503', geoLat: 16.4424, geoLng: 80.5377, landSizeValue: 59, language: 'TE', landSizeUnit: 'CENT', askingPriceInr: 7630000, priceVisible: false, roadAccess: true, roadType: 'PAKKA', landmark: 'Kaza toll plaza', plotRefs: 'Sy. No. 139/4', declaredDocuments: ['ROR', 'TITLE_DEED', 'SURVEY_SKETCH'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 0, statusReasonCategory: '', decisionReason: 'Land record matches owner KYC; boundary checked; no encumbrance found.', secondReviewerId: '', mapX: 50.6, mapY: 58.5, submittedAt: '2026-10-25T06:00:00.000Z', verifiedAt: '2026-11-03T06:00:00.000Z', createdAt: '2026-10-24T06:00:00.000Z', priceMin: 7630000, priceMax: 7630000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-10-24T06:00:00.000Z", priceMode: 'ON_REQUEST', nearestTownName: 'Guntur', nearestTownKm: 7 },
  { id: 'lst-015', listingId: 'BPE-2026-000015', title: '2.3 acre farmland, Kolakaluru', description: 'Irrigated land with a canal on one side; two crops a year.', status: 'VERIFIED', sellerId: 'sel-006', brokerId: 'brk-004', submitterRole: 'BROKER', submittedByUserId: 'acc-011', source: 'SELF_SERVE', propertyType: 'AGRICULTURAL_LAND', district: 'geo-guntur', taluka: 'geo-tenali', village: 'Kolakaluru', locationText: 'Kolakaluru, Tenali, Guntur, Andhra Pradesh 522301', geoLat: 16.2838, geoLng: 80.6101, landSizeValue: 2.3, language: 'TE', landSizeUnit: 'ACRE', askingPriceInr: 4890000, priceVisible: true, roadAccess: true, roadType: 'PAKKA', landmark: 'Kolakaluru lock on the canal', plotRefs: 'Sy. No. 152/1', declaredDocuments: ['ROR', 'ENCUMBRANCE_CERTIFICATE', 'KHATA', 'PATTA'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 1, statusReasonCategory: '', decisionReason: 'Land record matches owner KYC; boundary checked; no encumbrance found.', secondReviewerId: '', mapX: 49.4, mapY: 58.6, submittedAt: '2026-10-27T06:00:00.000Z', verifiedAt: '2026-11-05T06:00:00.000Z', createdAt: '2026-10-26T06:00:00.000Z', priceMin: 4890000, priceMax: 4890000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-10-26T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Guntur', nearestTownKm: 14 },
  { id: 'lst-016', listingId: 'BPE-2026-000016', title: '3,703 sq ft commercial frontage, Kothur', description: 'Frontage on the state highway with heavy daily traffic.', status: 'VERIFIED', sellerId: 'sel-007', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-012', source: 'AGENT_ASSISTED', propertyType: 'COMMERCIAL_PLOT', district: 'geo-rangareddy', taluka: 'geo-shadnagar', village: 'Kothur', locationText: 'Kothur, Shadnagar, Rangareddy, Telangana 509228', geoLat: 17.1559, geoLng: 78.308, landSizeValue: 3703, language: 'TE', landSizeUnit: 'SQ_FT', askingPriceInr: 12400000, priceVisible: true, roadAccess: false, roadType: 'KACHA', landmark: 'Kothur industrial area gate', plotRefs: 'Sy. No. 165/2', declaredDocuments: ['ROR'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 2, statusReasonCategory: '', decisionReason: 'Land record matches owner KYC; boundary checked; no encumbrance found.', secondReviewerId: '', mapX: 40.0, mapY: 44.6, submittedAt: '2026-10-29T06:00:00.000Z', verifiedAt: '2026-11-07T06:00:00.000Z', createdAt: '2026-10-28T06:00:00.000Z', priceMin: 12400000, priceMax: 12400000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-10-28T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Rangareddy', nearestTownKm: 12 },
  { id: 'lst-017', listingId: 'BPE-2026-000017', title: '1 acre farmland, Mudimyal', description: 'Red soil land with mango and coconut trees along the edge.', status: 'VERIFIED', sellerId: 'sel-007', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-012', source: 'SELF_SERVE', propertyType: 'AGRICULTURAL_LAND', district: 'geo-rangareddy', taluka: 'geo-chevella', village: 'Mudimyal', locationText: 'Mudimyal, Chevella, Rangareddy, Telangana 501503', geoLat: 17.3328, geoLng: 78.1239, landSizeValue: 1.0, language: 'TE', landSizeUnit: 'ACRE', askingPriceInr: 2310000, priceVisible: true, roadAccess: true, roadType: 'PAKKA', landmark: 'Mudimyal village tank', plotRefs: 'Sy. No. 178/3', declaredDocuments: ['ROR', 'ENCUMBRANCE_CERTIFICATE'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 0, statusReasonCategory: '', decisionReason: 'Land record matches owner KYC; boundary checked; no encumbrance found.', secondReviewerId: '', mapX: 40.2, mapY: 44.0, submittedAt: '2026-10-31T06:00:00.000Z', verifiedAt: '2026-11-09T06:00:00.000Z', createdAt: '2026-10-30T06:00:00.000Z', priceMin: 2310000, priceMax: 2310000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-10-30T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Rangareddy', nearestTownKm: 10 },
  { id: 'lst-018', listingId: 'BPE-2026-000018', title: '27 cent farmland, Kinathukadavu', description: 'Flat cultivable land, borewell and power connection on site.', status: 'VERIFIED', sellerId: 'sel-008', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-013', source: 'SELF_SERVE', propertyType: 'AGRICULTURAL_LAND', district: 'geo-coimbatore', taluka: 'geo-pollachi', village: 'Kinathukadavu', locationText: 'Kinathukadavu, Pollachi, Coimbatore, Tamil Nadu 642109', geoLat: 10.8036, geoLng: 77.0341, landSizeValue: 27, language: 'TA', landSizeUnit: 'CENT', askingPriceInr: 1400000, priceVisible: true, roadAccess: true, roadType: 'PAKKA', landmark: 'Kinathukadavu bus stand', plotRefs: 'S.F. No. 191/4', declaredDocuments: ['ROR', 'ENCUMBRANCE_CERTIFICATE', 'MUTATION_RECORD'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 1, statusReasonCategory: '', decisionReason: 'Land record matches owner KYC; boundary checked; no encumbrance found.', secondReviewerId: '', mapX: 28.2, mapY: 89.5, submittedAt: '2026-11-02T06:00:00.000Z', verifiedAt: '2026-11-11T06:00:00.000Z', createdAt: '2026-11-01T06:00:00.000Z', priceMin: 1400000, priceMax: 1400000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-11-01T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Coimbatore', nearestTownKm: 8 },
  { id: 'lst-019', listingId: 'BPE-2026-000019', title: '15 cent residential plot, Karamadai', description: 'Plot in an approved layout with drainage and street lights.', status: 'VERIFIED', sellerId: 'sel-008', brokerId: 'brk-006', submitterRole: 'BROKER', submittedByUserId: 'acc-013', source: 'SELF_SERVE', propertyType: 'RESIDENTIAL_PLOT', district: 'geo-coimbatore', taluka: 'geo-mettupalayam', village: 'Karamadai', locationText: 'Karamadai, Mettupalayam, Coimbatore, Tamil Nadu 641104', geoLat: 11.2331, geoLng: 76.9741, landSizeValue: 15, language: 'TA', landSizeUnit: 'CENT', askingPriceInr: 980000, priceVisible: true, roadAccess: true, roadType: 'PAKKA', landmark: 'Karamadai Ranganathar temple', plotRefs: 'S.F. No. 204/1', declaredDocuments: ['ROR', 'TITLE_DEED', 'SURVEY_SKETCH'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 2, statusReasonCategory: '', decisionReason: 'Land record matches owner KYC; boundary checked; no encumbrance found.', secondReviewerId: '', mapX: 28.1, mapY: 87.2, submittedAt: '2026-11-04T06:00:00.000Z', verifiedAt: '2026-11-13T06:00:00.000Z', createdAt: '2026-11-03T06:00:00.000Z', priceMin: 980000, priceMax: 980000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-11-03T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Coimbatore', nearestTownKm: 6 },
  { id: 'lst-020', listingId: 'BPE-2026-000020', title: '28 decimal farmhouse land, Jatni', description: 'Quiet land with coconut and mango trees, good for a weekend farmhouse.', status: 'VERIFIED', sellerId: 'sel-004', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-009', source: 'AGENT_ASSISTED', propertyType: 'FARMHOUSE_LAND', district: 'geo-khordha', taluka: 'geo-jatni', village: 'Jatni', locationText: 'Jatni, Jatni, Khordha, Odisha 752050', geoLat: 20.1719, geoLng: 85.6884, landSizeValue: 28, language: 'OD', landSizeUnit: 'DECIMAL', askingPriceInr: 6540000, priceVisible: true, roadAccess: true, roadType: 'HIGHWAY', landmark: 'Jatni railway station', plotRefs: 'Khata 217, Plot 1333', declaredDocuments: ['ROR', 'ENCUMBRANCE_CERTIFICATE', 'KHATA', 'PATTA'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 0, statusReasonCategory: '', decisionReason: 'Land record matches owner KYC; boundary checked; no encumbrance found.', secondReviewerId: '', mapX: 74.1, mapY: 29.9, submittedAt: '2026-11-06T06:00:00.000Z', verifiedAt: '2026-11-15T06:00:00.000Z', createdAt: '2026-11-05T06:00:00.000Z', priceMin: 6540000, priceMax: 6540000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-11-05T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Khordha', nearestTownKm: 13 },
  { id: 'lst-021', listingId: 'BPE-2026-000021', title: '5.7 acre farmland, Athagarh', description: 'Flat cultivable land, borewell and power connection on site.', status: 'VERIFIED', sellerId: 'sel-009', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-014', source: 'SELF_SERVE', propertyType: 'AGRICULTURAL_LAND', district: 'geo-cuttack', taluka: 'geo-athagarh', village: 'Athagarh', locationText: 'Athagarh, Athagarh, Cuttack, Odisha 754029', geoLat: 20.5338, geoLng: 85.6232, landSizeValue: 5.7, language: 'OD', landSizeUnit: 'ACRE', askingPriceInr: 11840000, priceVisible: false, roadAccess: true, roadType: 'KACHA', landmark: 'Athagarh bus stand', plotRefs: 'Khata 230, Plot 1370', declaredDocuments: ['ROR'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 1, statusReasonCategory: '', decisionReason: 'Land record matches owner KYC; boundary checked; no encumbrance found.', secondReviewerId: '', mapX: 75.0, mapY: 25.3, submittedAt: '2026-11-08T06:00:00.000Z', verifiedAt: '2026-11-17T06:00:00.000Z', createdAt: '2026-11-07T06:00:00.000Z', priceMin: 11840000, priceMax: 11840000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-11-07T06:00:00.000Z", priceMode: 'ON_REQUEST', nearestTownName: 'Cuttack', nearestTownKm: 11 },
  { id: 'lst-022', listingId: 'BPE-2026-000022', title: '8,199 sq ft commercial frontage, Satyabadi', description: 'Road-facing land suited to a showroom or warehouse.', status: 'VERIFIED', sellerId: 'sel-009', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-014', source: 'SELF_SERVE', propertyType: 'COMMERCIAL_PLOT', district: 'geo-puri', taluka: 'geo-pipili', village: 'Satyabadi', locationText: 'Satyabadi, Pipili, Puri, Odisha 752014', geoLat: 19.9482, geoLng: 85.8049, landSizeValue: 8199, language: 'OD', landSizeUnit: 'SQ_FT', askingPriceInr: 12200000, priceVisible: true, roadAccess: false, roadType: 'KACHA', landmark: 'Sakhigopal temple', plotRefs: 'Khata 243, Plot 1407', declaredDocuments: ['ROR', 'ENCUMBRANCE_CERTIFICATE'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 2, statusReasonCategory: '', decisionReason: 'Land record matches owner KYC; boundary checked; no encumbrance found.', secondReviewerId: '', mapX: 79.8, mapY: 40.1, submittedAt: '2026-11-10T06:00:00.000Z', verifiedAt: '2026-11-19T06:00:00.000Z', createdAt: '2026-11-09T06:00:00.000Z', priceMin: 12200000, priceMax: 12200000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-11-09T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Puri', nearestTownKm: 9 },
  { id: 'lst-023', listingId: 'BPE-2026-000023', title: '31 guntha farmland, Hullahalli', description: 'Irrigated land with a canal on one side; two crops a year.', status: 'VERIFIED', sellerId: 'sel-005', brokerId: 'brk-005', submitterRole: 'BROKER', submittedByUserId: 'acc-010', source: 'SELF_SERVE', propertyType: 'AGRICULTURAL_LAND', district: 'geo-mysuru', taluka: 'geo-nanjangud', village: 'Hullahalli', locationText: 'Hullahalli, Nanjangud, Mysuru, Karnataka 571314', geoLat: 12.0548, geoLng: 76.6761, landSizeValue: 31, language: 'KN', landSizeUnit: 'GUNTHA', askingPriceInr: 5390000, priceVisible: true, roadAccess: true, roadType: 'PAKKA', landmark: 'Kabini canal bridge', plotRefs: 'Sy. No. 256/1', declaredDocuments: ['ROR', 'ENCUMBRANCE_CERTIFICATE', 'MUTATION_RECORD'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 0, statusReasonCategory: '', decisionReason: 'Land record matches owner KYC; boundary checked; no encumbrance found.', secondReviewerId: '', mapX: 19.5, mapY: 73.8, submittedAt: '2026-11-12T06:00:00.000Z', verifiedAt: '2026-11-21T06:00:00.000Z', createdAt: '2026-11-11T06:00:00.000Z', priceMin: 5390000, priceMax: 5390000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-11-11T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Mysuru', nearestTownKm: 7 },
  { id: 'lst-024', listingId: 'BPE-2026-000024', title: '4.3 acre farmland, Bilikere', description: 'Flat cultivable land, borewell and power connection on site.', status: 'VERIFIED', sellerId: 'sel-005', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-010', source: 'AGENT_ASSISTED', propertyType: 'AGRICULTURAL_LAND', district: 'geo-mysuru', taluka: 'geo-hunsur', village: 'Bilikere', locationText: 'Bilikere, Hunsur, Mysuru, Karnataka 571103', geoLat: 12.3245, geoLng: 76.3602, landSizeValue: 4.3, language: 'KN', landSizeUnit: 'ACRE', askingPriceInr: 10990000, priceVisible: true, roadAccess: true, roadType: 'KACHA', landmark: 'Bilikere grama panchayat', plotRefs: 'Sy. No. 269/2', declaredDocuments: ['ROR', 'TITLE_DEED', 'SURVEY_SKETCH'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 1, statusReasonCategory: '', decisionReason: 'Land record matches owner KYC; boundary checked; no encumbrance found.', secondReviewerId: '', mapX: 18.4, mapY: 72.1, submittedAt: '2026-11-14T06:00:00.000Z', verifiedAt: '2026-11-23T06:00:00.000Z', createdAt: '2026-11-13T06:00:00.000Z', priceMin: 10990000, priceMax: 10990000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-11-13T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Mysuru', nearestTownKm: 14 },
  { id: 'lst-025', listingId: 'BPE-2026-000025', title: '37 guntha residential plot, Nittur', description: 'Plot in an approved layout with drainage and street lights.', status: 'VERIFIED', sellerId: 'sel-006', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-011', source: 'SELF_SERVE', propertyType: 'RESIDENTIAL_PLOT', district: 'geo-tumakuru', taluka: 'geo-gubbi', village: 'Nittur', locationText: 'Nittur, Gubbi, Tumakuru, Karnataka 572223', geoLat: 13.3099, geoLng: 76.9333, landSizeValue: 37, language: 'KN', landSizeUnit: 'GUNTHA', askingPriceInr: 4050000, priceVisible: true, roadAccess: true, roadType: 'HIGHWAY', landmark: 'Nittur railway halt', plotRefs: 'Sy. No. 282/3', declaredDocuments: ['ROR', 'ENCUMBRANCE_CERTIFICATE', 'KHATA', 'PATTA'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 2, statusReasonCategory: '', decisionReason: 'Land record matches owner KYC; boundary checked; no encumbrance found.', secondReviewerId: '', mapX: 25.1, mapY: 62.8, submittedAt: '2026-11-16T06:00:00.000Z', verifiedAt: '2026-11-25T06:00:00.000Z', createdAt: '2026-11-15T06:00:00.000Z', priceMin: 4050000, priceMax: 4050000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-11-15T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Tumakuru', nearestTownKm: 12 },
  { id: 'lst-026', listingId: 'BPE-2026-000026', title: '37 cent farmhouse land, Kaza', description: 'Quiet land with coconut and mango trees, good for a weekend farmhouse.', status: 'VERIFIED', sellerId: 'sel-006', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-011', source: 'SELF_SERVE', propertyType: 'FARMHOUSE_LAND', district: 'geo-guntur', taluka: 'geo-mangalagiri', village: 'Kaza', locationText: 'Kaza, Mangalagiri, Guntur, Andhra Pradesh 522503', geoLat: 16.4427, geoLng: 80.5412, landSizeValue: 37, language: 'TE', landSizeUnit: 'CENT', askingPriceInr: 5180000, priceVisible: true, roadAccess: true, roadType: 'PAKKA', landmark: 'Kaza toll plaza', plotRefs: 'Sy. No. 295/4', declaredDocuments: ['ROR'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 0, statusReasonCategory: '', decisionReason: 'Land record matches owner KYC; boundary checked; no encumbrance found.', secondReviewerId: '', mapX: 50.6, mapY: 56.3, submittedAt: '2026-11-18T06:00:00.000Z', verifiedAt: '2026-11-27T06:00:00.000Z', createdAt: '2026-11-17T06:00:00.000Z', priceMin: 5180000, priceMax: 5180000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-11-17T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Guntur', nearestTownKm: 10 },
  { id: 'lst-027', listingId: 'BPE-2026-000027', title: '2.4 acre farmland, Kolakaluru', description: 'Irrigated land with a canal on one side; two crops a year.', status: 'VERIFIED', sellerId: 'sel-006', brokerId: 'brk-004', submitterRole: 'BROKER', submittedByUserId: 'acc-011', source: 'SELF_SERVE', propertyType: 'AGRICULTURAL_LAND', district: 'geo-guntur', taluka: 'geo-tenali', village: 'Kolakaluru', locationText: 'Kolakaluru, Tenali, Guntur, Andhra Pradesh 522301', geoLat: 16.2722, geoLng: 80.6151, landSizeValue: 2.4, language: 'TE', landSizeUnit: 'ACRE', askingPriceInr: 3610000, priceVisible: true, roadAccess: true, roadType: 'KACHA', landmark: 'Kolakaluru lock on the canal', plotRefs: 'Sy. No. 308/1', declaredDocuments: ['ROR', 'ENCUMBRANCE_CERTIFICATE'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 1, statusReasonCategory: '', decisionReason: 'Land record matches owner KYC; boundary checked; no encumbrance found.', secondReviewerId: '', mapX: 47.7, mapY: 57.7, submittedAt: '2026-11-20T06:00:00.000Z', verifiedAt: '2026-11-29T06:00:00.000Z', createdAt: '2026-11-19T06:00:00.000Z', priceMin: 3610000, priceMax: 3610000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-11-19T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Guntur', nearestTownKm: 8 },
  { id: 'lst-028', listingId: 'BPE-2026-000028', title: '6,503 sq ft commercial frontage, Kothur', description: 'Road-facing land suited to a showroom or warehouse.', status: 'VERIFIED', sellerId: 'sel-007', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-012', source: 'AGENT_ASSISTED', propertyType: 'COMMERCIAL_PLOT', district: 'geo-rangareddy', taluka: 'geo-shadnagar', village: 'Kothur', locationText: 'Kothur, Shadnagar, Rangareddy, Telangana 509228', geoLat: 17.1571, geoLng: 78.3114, landSizeValue: 6503, language: 'TE', landSizeUnit: 'SQ_FT', askingPriceInr: 21100000, priceVisible: false, roadAccess: false, roadType: 'KACHA', landmark: 'Kothur industrial area gate', plotRefs: 'Sy. No. 321/2', declaredDocuments: ['ROR', 'ENCUMBRANCE_CERTIFICATE', 'MUTATION_RECORD'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 2, statusReasonCategory: '', decisionReason: 'Land record matches owner KYC; boundary checked; no encumbrance found.', secondReviewerId: '', mapX: 40.1, mapY: 46.3, submittedAt: '2026-11-22T06:00:00.000Z', verifiedAt: '2026-12-01T06:00:00.000Z', createdAt: '2026-11-21T06:00:00.000Z', priceMin: 21100000, priceMax: 21100000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-11-21T06:00:00.000Z", priceMode: 'ON_REQUEST', nearestTownName: 'Rangareddy', nearestTownKm: 6 },
  { id: 'lst-029', listingId: 'BPE-2026-000029', title: '1.6 acre farmland, Mudimyal', description: 'Irrigated land with a canal on one side; two crops a year.', status: 'UNDER_REVIEW', sellerId: 'sel-007', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-012', source: 'SELF_SERVE', propertyType: 'AGRICULTURAL_LAND', district: 'geo-rangareddy', taluka: 'geo-chevella', village: 'Mudimyal', locationText: 'Mudimyal, Chevella, Rangareddy, Telangana 501503', geoLat: 17.3177, geoLng: 78.1322, landSizeValue: 1.6, language: 'TE', landSizeUnit: 'ACRE', askingPriceInr: 2470000, priceVisible: true, roadAccess: true, roadType: 'KACHA', landmark: 'Mudimyal village tank', plotRefs: 'Sy. No. 334/3', declaredDocuments: ['ROR', 'TITLE_DEED', 'SURVEY_SKETCH'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: true, appealCount: 1, appealReason: 'The ROR was uploaded in the wrong orientation; a clear scan is now attached.', rejectedAt: '2026-12-12T06:00:00.000Z', rejectedBy: 'emp-003', finalRejection: false, appealBlockedReviewer: 'emp-003', infoRequestCount: 0, priceChangesLast30d: 0, statusReasonCategory: '', decisionReason: '', secondReviewerId: '', mapX: 36.8, mapY: 44.0, submittedAt: '2026-11-24T06:00:00.000Z', verifiedAt: '', createdAt: '2026-11-23T06:00:00.000Z', priceMin: 2470000, priceMax: 2470000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-11-23T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Rangareddy', nearestTownKm: 13 },
  { id: 'lst-030', listingId: 'BPE-2026-000030', title: '71 cent farmland, Kinathukadavu', description: 'Flat cultivable land, borewell and power connection on site.', status: 'SUBMITTED', sellerId: 'sel-008', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-013', source: 'SELF_SERVE', propertyType: 'AGRICULTURAL_LAND', district: 'geo-coimbatore', taluka: 'geo-pollachi', village: 'Kinathukadavu', locationText: 'Kinathukadavu, Pollachi, Coimbatore, Tamil Nadu 642109', geoLat: 10.8133, geoLng: 77.0323, landSizeValue: 71, language: 'TA', landSizeUnit: 'CENT', askingPriceInr: 2280000, priceVisible: true, roadAccess: true, roadType: 'PAKKA', landmark: 'Kinathukadavu bus stand', plotRefs: 'S.F. No. 347/4', declaredDocuments: ['ROR', 'ENCUMBRANCE_CERTIFICATE', 'KHATA', 'PATTA'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 1, statusReasonCategory: '', decisionReason: '', secondReviewerId: '', mapX: 24.5, mapY: 88.0, submittedAt: '2026-11-26T06:00:00.000Z', verifiedAt: '', createdAt: '2026-11-25T06:00:00.000Z', priceMin: 2280000, priceMax: 2280000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-11-25T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Coimbatore', nearestTownKm: 11 },
  { id: 'lst-031', listingId: 'BPE-2026-000031', title: '64 cent residential plot, Karamadai', description: 'Corner plot in a growing residential layout, 30 ft road.', status: 'PENDING_INFO', sellerId: 'sel-008', brokerId: 'brk-006', submitterRole: 'BROKER', submittedByUserId: 'acc-013', source: 'SELF_SERVE', propertyType: 'RESIDENTIAL_PLOT', district: 'geo-coimbatore', taluka: 'geo-mettupalayam', village: 'Karamadai', locationText: 'Karamadai, Mettupalayam, Coimbatore, Tamil Nadu 641104', geoLat: 11.2227, geoLng: 76.9516, landSizeValue: 64, language: 'TA', landSizeUnit: 'CENT', askingPriceInr: 12660000, priceVisible: true, roadAccess: true, roadType: 'KACHA', landmark: 'Karamadai Ranganathar temple', plotRefs: 'S.F. No. 360/1', declaredDocuments: ['ROR'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 1, priceChangesLast30d: 2, statusReasonCategory: '', decisionReason: '', secondReviewerId: '', mapX: 25.5, mapY: 85.6, submittedAt: '2026-11-28T06:00:00.000Z', verifiedAt: '', createdAt: '2026-11-27T06:00:00.000Z', priceMin: 12660000, priceMax: 12660000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-11-27T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Coimbatore', nearestTownKm: 9 },
  { id: 'lst-032', listingId: 'BPE-2026-000032', title: '58 decimal farmhouse land, Jatni', description: 'Quiet land with coconut and mango trees, good for a weekend farmhouse.', status: 'PAUSED', sellerId: 'sel-004', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-009', source: 'AGENT_ASSISTED', propertyType: 'FARMHOUSE_LAND', district: 'geo-khordha', taluka: 'geo-jatni', village: 'Jatni', locationText: 'Jatni, Jatni, Khordha, Odisha 752050', geoLat: 20.1725, geoLng: 85.6918, landSizeValue: 58, language: 'OD', landSizeUnit: 'DECIMAL', askingPriceInr: 8050000, priceVisible: true, roadAccess: true, roadType: 'PAKKA', landmark: 'Jatni railway station', plotRefs: 'Khata 373, Plot 1777', declaredDocuments: ['ROR', 'ENCUMBRANCE_CERTIFICATE'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 0, statusReasonCategory: '', decisionReason: 'Land record matches owner KYC; boundary checked; no encumbrance found.', secondReviewerId: '', mapX: 72.4, mapY: 32.2, submittedAt: '2026-11-30T06:00:00.000Z', verifiedAt: '2026-12-09T06:00:00.000Z', createdAt: '2026-11-29T06:00:00.000Z', priceMin: 8050000, priceMax: 8050000, mediaAssets: "[]", boundaryStatus: "OTHER", boundaryGeo: "", updatedAt: "2026-11-29T06:00:00.000Z", priceMode: 'EXACT', nearestTownName: 'Khordha', nearestTownKm: 7 },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in listingMeta.rules. */
export const listingRules: BusinessRule[] = [
  {
    id: 'lst-high-risk-second-reviewer',
    type: 'guard',
    entity: 'listing',
    description: 'Verification Decision data model',
    priority: 100,
    when: { any: [{ not: { all: [{ field: 'status', op: 'eq', value: 'VERIFIED' }, { field: 'highRisk', op: 'truthy' }] } }, { field: 'secondReviewerId', op: 'notEmpty' }] },
    field: 'secondReviewerId',
    message: 'A high-risk listing needs a second reviewer before it is verified (VerificationDecision.second_reviewer_id)',
    tests: [
      { input: { status: 'VERIFIED', highRisk: true, secondReviewerId: '' }, expectErrors: ['secondReviewerId'] },
      { input: { status: 'VERIFIED', highRisk: true, secondReviewerId: 'x' } },
    ],
  },
  {
    id: 'lst-has-a-seller-or-broker',
    type: 'guard',
    entity: 'listing',
    description: 'Land Listing Submission: an owner, their representative or a broker lists the land',
    priority: 100,
    when: { any: [{ field: 'sellerId', op: 'notEmpty' }, { field: 'brokerId', op: 'notEmpty' }] },
    field: 'sellerId',
    message: 'A listing needs its seller or its broker',
    tests: [
      { input: { sellerId: '', brokerId: '' }, expectErrors: ['sellerId'] },
      { input: { sellerId: '', brokerId: 'brk-001' } },
    ],
  },
  {
    id: 'lst-price-change-limit',
    type: 'guard',
    entity: 'listing',
    description: 'Listing Status PD-004',
    priority: 100,
    when: { any: [{ not: { field: 'status', op: 'eq', value: 'VERIFIED' } }, { field: 'priceChangesLast30d', op: 'lte', value: 3 }] },
    field: 'priceChangesLast30d',
    message: 'Up to three price changes in 30 days stay live; a further change goes to review (Listing Status PD-004)',
    tests: [
      { input: { status: 'VERIFIED', priceChangesLast30d: 4 }, expectErrors: ['priceChangesLast30d'] },
      { input: { status: 'VERIFIED', priceChangesLast30d: 3 } },
    ],
  },
  {
    id: 'lst-location',
    type: 'guard',
    entity: 'listing',
    description: 'Listing data model',
    priority: 100,
    when: { any: [{ not: { field: 'status', op: 'neq', value: 'DRAFT' } }, { any: [{ field: 'locationText', op: 'notEmpty' }, { field: 'geoLat', op: 'notEmpty' }] }] },
    field: 'locationText',
    message: 'At least one of location text or geo pin is required',
    tests: [
      { input: { status: 'DRAFT_OTHER', locationText: '', geoLat: '' }, expectErrors: ['locationText'] },
      { input: { status: 'DRAFT_OTHER', locationText: 'x' } },
    ],
  },
]

export const entity: Entity<Listing> = {
  name: 'listing',
  rows: listings,
  spec: listingSpec,
  rules: listingRules,
  relations: [
    { field: 'district', to: 'geography' },
    { field: 'taluka', to: 'geography' },
    { field: 'sellerId', to: 'seller' },
    { field: 'brokerId', to: 'broker' },
    { field: 'secondReviewerId', to: 'employee' },
    { field: 'rejectedBy', to: 'employee' },
    { field: 'submittedByUserId', to: 'account' },
  ],
}
