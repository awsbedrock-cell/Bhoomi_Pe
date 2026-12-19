/**
 * Listing — a land listing and its verification lifecycle
 * (Land Listing Submission: Listing + state machine; Evaluate a Property (PDP); Listing Verification Status Tracking).
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Effect, RelatedGuard } from '../lib/rules'

export const LISTING_STATUSES = ['DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'PENDING_INFO', 'HOLD', 'INTERNAL_APPROVED', 'VERIFIED', 'REJECTED', 'PAUSED', 'ARCHIVED'] as const
/** VERIFIED is the only state buyers ever see — there is no separate PUBLISHED state. */
export const BUYER_VISIBLE_STATUSES = ['VERIFIED'] as const
/** Who is submitting (Land Listing Submission FR-001) — recorded immutably once submitted. */
export const SUBMITTER_ROLES = ['OWNER', 'BROKER', 'DEVELOPER', 'REPRESENTATIVE', 'FIELD_OPS'] as const
export const LISTING_SOURCES = ['SELF_SERVE', 'AGENT_ASSISTED', 'INTERNAL_ENTRY'] as const
/** TODO(real): the PRD leaves the property_type enum values open — these are working values. */
export const PROPERTY_TYPES = ['AGRICULTURAL_LAND', 'RESIDENTIAL_PLOT', 'COMMERCIAL_PLOT', 'FARMHOUSE_LAND'] as const
/** TODO(real): the PRD leaves the land_size_unit enum values open — these are the units used in Odisha. */
export const LAND_SIZE_UNITS = ['ACRE', 'DECIMAL', 'GUNTHA', 'SQ_FT'] as const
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
}

export const listingSpec: EntitySpec = {
  appealReason: { label: 'Appeal reason', max: 1000 },
  finalRejection: { label: 'Final — the land is fake, unauthorised or disputed (no appeal)' },
  title: { label: 'Title', required: true, min: 5, max: 120 },
  description: { label: 'Description', max: 2000 },
  sellerId: { label: 'Seller', required: true },
  submitterRole: { label: 'Submitter role', required: true, enum: SUBMITTER_ROLES },
  source: { label: 'Source', required: true, enum: LISTING_SOURCES },
  propertyType: { label: 'Property type', required: true, enum: PROPERTY_TYPES },
  district: { label: 'District', required: true },
  locationText: { label: 'Location', max: 300 },
  geoLat: { label: 'Latitude', type: 'number', min: 6, max: 38 },
  geoLng: { label: 'Longitude', type: 'number', min: 68, max: 98 },
  landSizeValue: { label: 'Land size', required: true, type: 'number', min: 0.01 },
  landSizeUnit: { label: 'Unit', required: true, enum: LAND_SIZE_UNITS },
  askingPriceInr: { label: 'Asking price (INR)', type: 'number', min: 1 },
  landmark: { label: 'Landmark', max: 200 },
  plotRefs: { label: 'Plot / khata numbers', max: 300 },
  decisionReason: { label: 'Decision reason', max: 2000 },
  mapX: { label: 'Map X', type: 'number', min: 0, max: 100 },
  mapY: { label: 'Map Y', type: 'number', min: 0, max: 100 },
}

const OWNER_SIDE = ['SELLER', 'BROKER', 'FIELD_AGENT'] as const

/** A listing goes live only when these other records allow it. */
const GO_LIVE_CHECKS: readonly RelatedGuard[] = [
  { entity: 'seller', foreignKey: 'id', localKey: 'sellerId', where: [{ field: 'kycStatus', op: 'eq', value: 'KYC_APPROVED' }], expect: 'some', message: 'The seller’s KYC must be approved before the listing goes live (Seller Onboarding FR-004)' },
  { entity: 'listingDocument', foreignKey: 'listingId', where: [{ field: 'documentType', op: 'eq', value: 'ROR' }], expect: 'some', message: 'The ROR must be uploaded before the listing goes live (PD-006)' },
  { entity: 'boundaryGeometry', foreignKey: 'listingId', where: [{ field: 'mismatchSeverity', op: 'eq', value: 'MAJOR' }], expect: 'none', message: 'A major boundary mismatch blocks Verified (Verification Decision FR-006)' },
]

/** Same revenue plot number on another listing = possible duplicate, flagged for admin (FR-007). */
const DUPLICATE_EFFECTS: readonly Effect[] = [
  { kind: 'update', entity: 'listing', foreignKey: 'plotRefs', localKey: 'plotRefs', when: [{ field: 'plotRefs', op: 'truthy' }], ifRelated: { entity: 'listing', foreignKey: 'plotRefs', localKey: 'plotRefs', where: [{ field: 'status', op: 'neq', value: 'ARCHIVED' }] }, where: [{ field: 'status', op: 'neq', value: 'ARCHIVED' }], values: { duplicateFlag: { literal: true } } },
]

/** Every decision writes an append-only VerificationDecision (Verification Decision FR-001, FR-002). */
const decision = (d: string): Effect => ({ kind: 'create', entity: 'verificationDecision', values: { listingId: { field: 'id' }, adminId: { field: '_actorId' }, decision: { literal: d }, reason: { field: 'decisionReason' }, secondReviewerId: { field: 'secondReviewerId' }, checklist: { literal: [] }, decidedAt: { now: true } } })
const nextAction = (d: string, action: string, ownerRole: string): Effect => ({ kind: 'create', entity: 'verificationNextAction', values: { listingId: { field: 'id' }, decision: { literal: d }, action: { literal: action }, ownerRole: { literal: ownerRole }, status: { literal: 'OPEN' } } })
const notifySeller = (title: string, body: string): Effect => ({ kind: 'create', entity: 'notification', values: { recipientSellerId: { field: 'sellerId' }, recipientAccountId: { field: 'submittedByUserId' }, title: { literal: title }, body: { template: body }, link: { template: '/seller/listings/{id}' }, read: { literal: false } } })
const DECIDERS = ['ADMIN', 'VERIFICATION_LEAD'] as const

export const listingMeta: EntityMeta = {
  key: 'listing',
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
  ],
  transitions: [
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
    { action: 'verify', label: 'Approve & verify (go live)', from: ['UNDER_REVIEW'], to: 'VERIFIED', actors: DECIDERS, inputs: ['decisionReason', 'secondReviewerId'], guards: [{ field: 'appealBlockedReviewer', op: 'neqField', other: '_actorId', message: 'The admin who rejected this listing cannot decide its appeal (PD-006)' }, { field: 'decisionReason', op: 'minLength', value: 20, message: 'A verification decision needs a reason of at least 20 characters (VerificationDecision.reason)' }, { field: 'declaredDocuments', op: 'includes', value: 'ROR', message: 'Only the ROR is required for a listing to go live — it is missing (PD-006)' }], related: GO_LIVE_CHECKS, set: { appealBlockedReviewer: { literal: '' }, isAppeal: { literal: false }, verifiedAt: { now: true }, statusReasonCategory: { literal: '' } }, effects: [decision('VERIFIED'), notifySeller('Your listing is live', '{title} is now verified and visible to buyers.')], tone: 'primary', prdRef: 'Verification Decision FR-001, FR-006; Seller Onboarding FR-004; BR-002' },
    { action: 'reject', label: 'Reject', from: ['UNDER_REVIEW', 'HOLD'], to: 'REJECTED', actors: DECIDERS, inputs: ['statusReasonCategory', 'decisionReason', 'finalRejection'], guards: [{ field: 'appealBlockedReviewer', op: 'neqField', other: '_actorId', message: 'The admin who rejected this listing cannot decide its appeal (PD-006)' }, { field: 'decisionReason', op: 'minLength', value: 20, message: 'A rejection needs a reason of at least 20 characters' }, { field: 'statusReasonCategory', op: 'truthy', message: 'Pick the reason category the seller will see' }], set: { rejectedAt: { now: true }, rejectedBy: { field: '_actorId' }, appealBlockedReviewer: { literal: '' }, isAppeal: { literal: false } }, effects: [decision('REJECTED'), nextAction('REJECTED', 'Seller may appeal; verification team to answer the appeal', 'VERIFICATION_LEAD'), notifySeller('Listing not approved', '{title}: see the reason in your listing status.')], tone: 'danger', prdRef: 'Land Listing Submission §17; Verification Decision FR-005' },
    { action: 'request_info', label: 'Request more info', from: ['UNDER_REVIEW'], to: 'PENDING_INFO', actors: ['ADMIN', 'VERIFICATION_LEAD', 'VERIFIER'], inputs: ['statusReasonCategory'], guards: [{ field: 'statusReasonCategory', op: 'truthy', message: 'Pick what information is needed' }, { field: 'infoRequestCount', op: 'lt', value: 3, message: 'Three more-info requests have been raised. The Verification Lead now approves, rejects or allows one more (Listing Status PD-007)' }], set: { infoRequestCount: { increment: 'infoRequestCount' } }, effects: [
      decision('PENDING_INFO'),
      nextAction('PENDING_INFO', 'Wait for the seller to send the requested information', 'SELLER'),
      { kind: 'create', entity: 'moreInfoRequest', values: { listingId: { field: 'id' }, status: { literal: 'OPEN' }, category: { field: 'statusReasonCategory' }, sellerDescription: { template: 'The verification team needs more information ({statusReasonCategory}). Please update the listing or upload the document.' }, internalNote: { field: 'decisionReason' }, unlockedFields: { literal: ['locationText', 'plotRefs', 'declaredDocuments'] }, sellerResponse: { literal: '' }, raisedByUserId: { field: '_actorId' }, raisedAt: { now: true }, resolvedAt: { literal: '' } } },
      { kind: 'create', entity: 'notification', when: [{ field: 'infoRequestCount', op: 'gte', value: 3 }], values: { recipientRole: { literal: 'VERIFICATION_LEAD' }, title: { literal: 'Third more-info request on a listing — your decision' }, body: { field: 'title' }, link: { template: '/admin/verification/{id}' }, read: { literal: false } } },
      notifySeller('More information needed', '{title}: the verification team asked for more information.'),
    ], prdRef: 'Land Listing Submission §17; Verification Decision FR-003, FR-005; Listing Status FR-003' },
    { action: 'allow_extra_info', label: 'Allow one more info request', from: ['UNDER_REVIEW'], to: 'PENDING_INFO', actors: ['VERIFICATION_LEAD'], inputs: ['statusReasonCategory'], guards: [{ field: 'statusReasonCategory', op: 'truthy', message: 'Pick what information is needed' }, { field: 'infoRequestCount', op: 'gte', value: 3, message: 'Use the normal request until three have been raised' }, { field: 'infoRequestCount', op: 'lt', value: 4, message: 'Only one extra request is allowed — approve or reject now (PD-007)' }], set: { infoRequestCount: { increment: 'infoRequestCount' } }, effects: [
      decision('PENDING_INFO'),
      { kind: 'create', entity: 'moreInfoRequest', values: { listingId: { field: 'id' }, status: { literal: 'OPEN' }, category: { field: 'statusReasonCategory' }, sellerDescription: { template: 'The verification team needs more information ({statusReasonCategory}). This is the last request before a decision.' }, internalNote: { literal: '' }, unlockedFields: { literal: ['locationText', 'plotRefs', 'declaredDocuments'] }, sellerResponse: { literal: '' }, raisedByUserId: { field: '_actorId' }, raisedAt: { now: true }, resolvedAt: { literal: '' } } },
      notifySeller('More information needed', '{title}: the verification team asked for more information.'),
    ], prdRef: 'Listing Status PD-007' },
    { action: 'provide_info', label: 'Send the requested information', from: ['PENDING_INFO'], to: 'SUBMITTED', actors: OWNER_SIDE, effects: DUPLICATE_EFFECTS, prdRef: 'Land Listing Submission §17' },
    { action: 'hold', label: 'Place on hold (trust / legal risk)', from: ['UNDER_REVIEW', 'VERIFIED'], to: 'HOLD', actors: DECIDERS, inputs: ['decisionReason'], guards: [{ field: 'decisionReason', op: 'minLength', value: 20, message: 'A hold needs a reason of at least 20 characters' }], set: { statusReasonCategory: { literal: 'TRUST_OR_LEGAL_RISK' } }, effects: [decision('HOLD'), nextAction('HOLD', 'Legal / Risk to review the trust or legal risk', 'LEGAL_RISK'), notifySeller('Listing on hold', '{title} has been placed on hold while we check a concern.')], tone: 'danger', prdRef: 'Verification Decision PD-004, FR-005 — removed from buyers at once' },
    { action: 'clear_hold', label: 'Clear risk (back to review)', from: ['HOLD'], to: 'UNDER_REVIEW', actors: ['ADMIN', 'VERIFICATION_LEAD', 'LEGAL_RISK'], prdRef: 'Land Listing Submission §17' },
    { action: 'internal_approve', label: 'Approve for internal use only', from: ['UNDER_REVIEW'], to: 'INTERNAL_APPROVED', actors: DECIDERS, inputs: ['decisionReason'], guards: [{ field: 'decisionReason', op: 'minLength', value: 20, message: 'Give a reason of at least 20 characters' }], effects: [decision('INTERNAL_APPROVED')], prdRef: 'Verification Decision Q-002' },
    { action: 'make_public', label: 'Make public', from: ['INTERNAL_APPROVED'], to: 'VERIFIED', actors: DECIDERS, related: GO_LIVE_CHECKS, set: { verifiedAt: { now: true } }, prdRef: 'Land Listing Submission §17' },
    { action: 'pause', label: 'Pause listing', from: ['VERIFIED'], to: 'PAUSED', actors: ['SELLER'], prdRef: 'State table: PAUSED by the seller' },
    { action: 'resume', label: 'Resume (sends to review)', from: ['PAUSED'], to: 'SUBMITTED', actors: ['SELLER'], prdRef: 'State table: PAUSED' },
  ],
  rules: [
    { kind: 'guard', id: 'lst-high-risk-second-reviewer', when: [{ field: 'status', op: 'eq', value: 'VERIFIED' }, { field: 'highRisk', op: 'truthy' }], require: [{ field: 'secondReviewerId', op: 'truthy' }], message: 'A high-risk listing needs a second reviewer before it is verified (VerificationDecision.second_reviewer_id)', prdRef: 'Verification Decision data model' },
    { kind: 'guard', id: 'lst-price-change-limit', when: [{ field: 'status', op: 'eq', value: 'VERIFIED' }], require: [{ field: 'priceChangesLast30d', op: 'lte', value: 3 }], message: 'Up to three price changes in 30 days stay live; a further change goes to review (Listing Status PD-004)', prdRef: 'Listing Status PD-004' },
    { kind: 'guard', id: 'lst-location', when: [{ field: 'status', op: 'neq', value: 'DRAFT' }], require: [{ field: 'locationText', op: 'anyOf', other: ['locationText', 'geoLat'] }], message: 'At least one of location text or geo pin is required', prdRef: 'Listing data model' },
    { kind: 'compute', id: 'lst-completeness', field: 'completeness', label: 'Still needed for verification', cases: [
      { when: [{ field: 'locationText', op: 'falsy' }, { field: 'geoLat', op: 'falsy' }], value: { literal: 'Location or map pin' } },
      { when: [{ field: 'plotRefs', op: 'falsy' }], value: { literal: 'Plot / khata number' } },
      { when: [{ field: 'declaredDocuments', op: 'excludes', value: 'ROR' }], value: { literal: 'ROR (required to go live)' } },
      { when: [{ field: 'askingPriceInr', op: 'falsy' }], value: { literal: 'Asking price' } },
      { when: [{ field: 'termsAccepted', op: 'falsy' }], value: { literal: 'Listing terms acceptance' } },
    ], otherwise: { literal: 'Complete' }, prdRef: 'Listing Status FR-002 (completeness indicator)' },
    { kind: 'compute', id: 'lst-price-display', field: 'priceDisplay', label: 'Price', cases: [{ when: [{ field: 'priceVisible', op: 'falsy' }], value: { literal: 'Price on Request' } }, { when: [{ field: 'askingPriceInr', op: 'falsy' }], value: { literal: 'Price on Request' } }], otherwise: { format: 'inr', field: 'askingPriceInr' }, prdRef: 'PDP EC-002' },
    { kind: 'compute', id: 'lst-size-display', field: 'sizeDisplay', label: 'Size', cases: [], otherwise: { format: 'number', field: 'landSizeValue', suffixField: 'landSizeUnit' }, prdRef: 'PDP API size_display' },
    { kind: 'compute', id: 'lst-buyer-visible', field: 'buyerVisible', label: 'Visible to buyers', cases: [{ when: [{ field: 'status', op: 'in', value: BUYER_VISIBLE_STATUSES }], value: { literal: true } }], otherwise: { literal: false }, prdRef: 'PDP BR-001' },
    { kind: 'compute', id: 'lst-seller-status', field: 'sellerStatusLabel', label: 'Status (seller view)', cases: [
      { when: [{ field: 'status', op: 'eq', value: 'DRAFT' }], value: { literal: 'Draft' } },
      { when: [{ field: 'status', op: 'in', value: ['SUBMITTED', 'UNDER_REVIEW', 'INTERNAL_APPROVED'] }], value: { literal: 'Under review' } },
      { when: [{ field: 'status', op: 'eq', value: 'PENDING_INFO' }], value: { literal: 'Action needed' } },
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
  { id: 'lst-001', listingId: 'BPE-2026-000001', title: '2.5 acre farmland near Jatni highway', description: 'Flat cultivable land with a borewell, two minutes from the Jatni–Khurda road. Paddy grown last season.', status: 'VERIFIED', sellerId: 'sel-001', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-001', source: 'SELF_SERVE', propertyType: 'AGRICULTURAL_LAND', district: 'geo-khordha', taluka: 'geo-jatni', village: 'Bentapur', locationText: 'Bentapur, Jatni, Khordha', geoLat: 20.17, geoLng: 85.71, landSizeValue: 2.5, landSizeUnit: 'ACRE', askingPriceInr: 4200000, priceVisible: true, roadAccess: true, roadType: 'PAKKA', landmark: 'Bentapur Shiva temple', plotRefs: 'Khata 214, Plot 1187', declaredDocuments: ['ROR', 'ENCUMBRANCE_CERTIFICATE', 'MUTATION_RECORD'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 1, statusReasonCategory: '', decisionReason: 'ROR matches owner KYC; boundary field-checked; no encumbrance found.', secondReviewerId: '', mapX: 48, mapY: 63, submittedAt: '2026-10-22T06:00:00.000Z', verifiedAt: '2026-11-04T09:00:00.000Z', createdAt: '2026-10-21T06:00:00.000Z' },
  { id: 'lst-002', listingId: 'BPE-2026-000002', title: 'Residential plot in Patia, 40 decimal', description: 'Corner plot in a developing residential pocket, 30 ft road on two sides.', status: 'VERIFIED', sellerId: 'sel-001', brokerId: 'brk-001', submitterRole: 'BROKER', submittedByUserId: 'acc-003', source: 'SELF_SERVE', propertyType: 'RESIDENTIAL_PLOT', district: 'geo-khordha', taluka: 'geo-bhubaneswar', village: 'Patia', locationText: 'Patia, Bhubaneswar', geoLat: 20.35, geoLng: 85.82, landSizeValue: 40, landSizeUnit: 'DECIMAL', askingPriceInr: null, priceVisible: false, roadAccess: true, roadType: 'PAKKA', landmark: 'Near KIIT Square', plotRefs: 'Khata 77, Plot 412/2', declaredDocuments: ['ROR', 'TITLE_DEED', 'SURVEY_SKETCH'], duplicateFlag: false, termsAccepted: true, highRisk: true, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 0, statusReasonCategory: '', decisionReason: 'High-value urban plot; title chain checked by second reviewer.', secondReviewerId: 'emp-010', mapX: 59, mapY: 46, submittedAt: '2026-10-28T06:00:00.000Z', verifiedAt: '2026-11-12T09:00:00.000Z', createdAt: '2026-10-27T06:00:00.000Z' },
  { id: 'lst-003', listingId: 'BPE-2026-000003', title: '1 acre mango orchard, Pipili', description: 'Grafted mango orchard, 60 trees, fenced on three sides.', status: 'VERIFIED', sellerId: 'sel-002', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-004', source: 'AGENT_ASSISTED', propertyType: 'AGRICULTURAL_LAND', district: 'geo-puri', taluka: 'geo-pipili', village: 'Pipili', locationText: 'Pipili, Puri', geoLat: 20.11, geoLng: 85.83, landSizeValue: 1, landSizeUnit: 'ACRE', askingPriceInr: 1850000, priceVisible: true, roadAccess: true, roadType: 'KACHA', landmark: 'Pipili applique market', plotRefs: 'Khata 9, Plot 331', declaredDocuments: ['ROR', 'PATTA'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 0, statusReasonCategory: '', decisionReason: 'Representative authority letter verified; ROR in owner name.', secondReviewerId: '', mapX: 62, mapY: 63, submittedAt: '2026-11-12T06:00:00.000Z', verifiedAt: '2026-11-26T09:00:00.000Z', createdAt: '2026-11-11T06:00:00.000Z' },
  { id: 'lst-004', listingId: 'BPE-2026-000004', title: 'Commercial frontage on Cuttack–Banki road', description: 'Road-facing land suitable for a showroom or warehouse.', status: 'VERIFIED', sellerId: 'sel-001', brokerId: 'brk-003', submitterRole: 'BROKER', submittedByUserId: 'acc-003', source: 'SELF_SERVE', propertyType: 'COMMERCIAL_PLOT', district: 'geo-cuttack', taluka: 'geo-banki', village: 'Banki', locationText: 'Banki, Cuttack', geoLat: 20.37, geoLng: 85.53, landSizeValue: 12000, landSizeUnit: 'SQ_FT', askingPriceInr: 9600000, priceVisible: true, roadAccess: true, roadType: 'HIGHWAY', landmark: 'Banki bus stand', plotRefs: 'Khata 501, Plot 88', declaredDocuments: ['ROR', 'ENCUMBRANCE_CERTIFICATE'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 2, statusReasonCategory: '', decisionReason: 'All declared documents reviewed; boundary from survey sketch.', secondReviewerId: '', mapX: 47, mapY: 42, submittedAt: '2026-11-15T06:00:00.000Z', verifiedAt: '2026-12-01T09:00:00.000Z', createdAt: '2026-11-14T06:00:00.000Z' },
  { id: 'lst-005', listingId: 'BPE-2026-000005', title: 'Farmhouse land near Konark', description: 'Quiet coastal land with coconut trees, 4 km from the Sun Temple.', status: 'UNDER_REVIEW', sellerId: 'sel-002', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-004', source: 'AGENT_ASSISTED', propertyType: 'FARMHOUSE_LAND', district: 'geo-puri', taluka: 'geo-konark', village: 'Konark', locationText: 'Konark, Puri', geoLat: 19.89, geoLng: 86.09, landSizeValue: 80, landSizeUnit: 'DECIMAL', askingPriceInr: 3100000, priceVisible: true, roadAccess: true, roadType: 'KACHA', landmark: 'Chandrabhaga beach road', plotRefs: 'Khata 63', declaredDocuments: ['ROR'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 0, statusReasonCategory: '', decisionReason: '', secondReviewerId: '', mapX: 75, mapY: 70, submittedAt: '2026-12-10T06:00:00.000Z', verifiedAt: '', createdAt: '2026-12-09T06:00:00.000Z' },
  { id: 'lst-006', listingId: 'BPE-2026-000006', title: '3 acre paddy land, Athagarh', description: 'Irrigated paddy land beside the canal.', status: 'PENDING_INFO', sellerId: 'sel-001', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-001', source: 'SELF_SERVE', propertyType: 'AGRICULTURAL_LAND', district: 'geo-cuttack', taluka: 'geo-athagarh', village: 'Athagarh', locationText: 'Athagarh, Cuttack', geoLat: null, geoLng: null, landSizeValue: 3, landSizeUnit: 'ACRE', askingPriceInr: 3600000, priceVisible: true, roadAccess: false, roadType: 'NONE', landmark: '', plotRefs: 'Khata 120', declaredDocuments: ['ROR'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 1, priceChangesLast30d: 0, statusReasonCategory: 'DOCUMENT_UNCLEAR', decisionReason: '', secondReviewerId: '', mapX: 50, mapY: 30, submittedAt: '2026-12-05T06:00:00.000Z', verifiedAt: '', createdAt: '2026-12-04T06:00:00.000Z' },
  { id: 'lst-007', listingId: 'BPE-2026-000007', title: 'Plot near Jatni railway station', description: 'Residential plot with clear access road.', status: 'HOLD', sellerId: 'sel-001', brokerId: 'brk-001', submitterRole: 'BROKER', submittedByUserId: 'acc-003', source: 'SELF_SERVE', propertyType: 'RESIDENTIAL_PLOT', district: 'geo-khordha', taluka: 'geo-jatni', village: 'Jatni', locationText: 'Jatni, Khordha', geoLat: 20.16, geoLng: 85.70, landSizeValue: 25, landSizeUnit: 'DECIMAL', askingPriceInr: 1500000, priceVisible: true, roadAccess: true, roadType: 'PAKKA', landmark: 'Jatni railway station', plotRefs: 'Khata 330', declaredDocuments: ['ROR', 'TITLE_DEED'], duplicateFlag: true, termsAccepted: true, highRisk: true, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 0, statusReasonCategory: 'TRUST_OR_LEGAL_RISK', decisionReason: 'Complaint C-000002 alleges a competing family claim on the same khata.', secondReviewerId: '', mapX: 51, mapY: 59, submittedAt: '2026-11-20T06:00:00.000Z', verifiedAt: '', createdAt: '2026-11-19T06:00:00.000Z' },
  { id: 'lst-008', listingId: 'BPE-2026-000008', title: 'Agricultural land, Banki outskirts', description: 'Dry land, suitable for horticulture.', status: 'REJECTED', sellerId: 'sel-001', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-001', source: 'SELF_SERVE', propertyType: 'AGRICULTURAL_LAND', district: 'geo-cuttack', taluka: 'geo-banki', village: 'Banki', locationText: 'Banki outskirts, Cuttack', geoLat: null, geoLng: null, landSizeValue: 1.2, landSizeUnit: 'ACRE', askingPriceInr: 900000, priceVisible: true, roadAccess: false, roadType: 'NONE', landmark: '', plotRefs: '', declaredDocuments: [], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '2026-12-08T10:00:00.000Z', rejectedBy: 'emp-003', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 0, statusReasonCategory: 'OWNERSHIP_QUESTION', decisionReason: 'No ROR supplied and the seller is not the recorded owner.', secondReviewerId: '', mapX: 44, mapY: 44, submittedAt: '2026-11-01T06:00:00.000Z', verifiedAt: '', createdAt: '2026-10-31T06:00:00.000Z' },
  { id: 'lst-009', listingId: '', title: 'Plot behind Pipili school', description: '', status: 'DRAFT', sellerId: 'sel-002', brokerId: '', submitterRole: 'OWNER', submittedByUserId: 'acc-004', source: 'SELF_SERVE', propertyType: 'RESIDENTIAL_PLOT', district: 'geo-puri', taluka: 'geo-pipili', village: '', locationText: '', geoLat: null, geoLng: null, landSizeValue: 10, landSizeUnit: 'DECIMAL', askingPriceInr: null, priceVisible: false, roadAccess: false, roadType: 'NONE', landmark: '', plotRefs: '', declaredDocuments: [], duplicateFlag: false, termsAccepted: false, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 0, statusReasonCategory: '', decisionReason: '', secondReviewerId: '', mapX: 63, mapY: 61, submittedAt: '', verifiedAt: '', createdAt: '2026-12-15T06:00:00.000Z' },
  { id: 'lst-010', listingId: 'BPE-2026-000010', title: 'Investment land near Bhubaneswar ring road', description: 'Land on the proposed ring road alignment.', status: 'SUBMITTED', sellerId: 'sel-001', brokerId: 'brk-003', submitterRole: 'BROKER', submittedByUserId: 'acc-003', source: 'SELF_SERVE', propertyType: 'AGRICULTURAL_LAND', district: 'geo-khordha', taluka: 'geo-bhubaneswar', village: '', locationText: 'Ring road, Bhubaneswar', geoLat: 20.29, geoLng: 85.76, landSizeValue: 1.8, landSizeUnit: 'ACRE', askingPriceInr: 7200000, priceVisible: true, roadAccess: true, roadType: 'PAKKA', landmark: '', plotRefs: 'Khata 902', declaredDocuments: ['ROR', 'KHATA'], duplicateFlag: false, termsAccepted: true, highRisk: false, isAppeal: false, appealCount: 0, appealReason: '', rejectedAt: '', rejectedBy: '', finalRejection: false, appealBlockedReviewer: '', infoRequestCount: 0, priceChangesLast30d: 0, statusReasonCategory: '', decisionReason: '', secondReviewerId: '', mapX: 54, mapY: 52, submittedAt: '2026-12-16T06:00:00.000Z', verifiedAt: '', createdAt: '2026-12-16T05:00:00.000Z' },
]
