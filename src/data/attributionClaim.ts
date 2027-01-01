/** AttributionClaim — timestamped, immutable broker claim on a land source or buyer lead (Broker Source & Commission Attribution). */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const CLAIM_TYPES = ['LAND_SOURCE', 'BUYER_LEAD'] as const
export const CLAIM_STATUSES = ['SUBMITTED', 'DUPLICATE_REVIEW', 'VALID', 'DISPUTED', 'REJECTED'] as const

export type AttributionClaim = {
  id: string
  brokerId: string
  type: (typeof CLAIM_TYPES)[number]
  status: (typeof CLAIM_STATUSES)[number]
  propertyIdentifier: string
  ownerMobile: string
  buyerName: string
  buyerMobile: string
  listingId: string
  sourceDescription: string
  isPayoutEligible: boolean
  duplicateOfClaimId: string
  adminReason: string
  submittedAt: string
}

export const attributionClaimSpec: EntitySpec = {
  brokerId: { label: 'Broker', required: true },
  type: { label: 'Claim type', required: true, enum: CLAIM_TYPES },
  propertyIdentifier: { label: 'Property identifier (khata / plot / listing ID)', max: 120 },
  ownerMobile: { label: 'Owner mobile', type: 'phone' },
  buyerName: { label: 'Buyer name', max: 100 },
  buyerMobile: { label: 'Buyer mobile', type: 'phone' },
  sourceDescription: { label: 'How you sourced it', required: true, min: 10, max: 1000 },
  adminReason: { label: 'Admin reason', max: 1000 },
  id: { label: 'Id', required: true },
  status: { label: 'Status', enum: CLAIM_STATUSES },
  listingId: { label: 'Listing' },
  isPayoutEligible: { label: 'Is payout eligible' },
  duplicateOfClaimId: { label: 'Duplicate of claim' },
  submittedAt: { label: 'Submitted at', type: 'date' },
}

const OPS = ['ADMIN', 'BROKER_OPS'] as const

export const attributionClaimMeta: EntityMeta = {
  key: 'attributionClaim',
  table: 'AttributionClaim',
  label: 'Attribution claim',
  labelPlural: 'Attribution claims',
  titleField: 'propertyIdentifier',
  statusField: 'status',
  spec: attributionClaimSpec,
  fields: [
    { key: 'brokerId', input: 'ref', ref: 'broker', locked: true },
    { key: 'type', input: 'select', options: CLAIM_TYPES },
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'propertyIdentifier', input: 'text' },
    { key: 'ownerMobile', input: 'phone' },
    { key: 'buyerName', input: 'text' },
    { key: 'buyerMobile', input: 'phone' },
    { key: 'sourceDescription', input: 'textarea' },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'isPayoutEligible', input: 'checkbox', locked: true },
    { key: 'duplicateOfClaimId', input: 'ref', ref: 'attributionClaim', staffOnly: true, locked: true },
    { key: 'adminReason', input: 'textarea', staffOnly: true, locked: true },
    { key: 'submittedAt', input: 'readonly', locked: true },
  ],
  transitions: [
    { action: 'mark_valid', label: 'Mark valid', from: ['SUBMITTED', 'DUPLICATE_REVIEW', 'DISPUTED'], to: 'VALID', actors: OPS, inputs: ['adminReason'], guards: [{ field: 'adminReason', op: 'minLength', value: 10, message: 'Record why the claim is valid' }], tone: 'primary', prdRef: 'Source Attribution §17', effects: [{ kind: 'create', entity: 'notification', values: { recipientBrokerId: { field: 'brokerId' }, title: { literal: 'Your claim is recognised' }, body: { template: '{propertyIdentifier}{buyerName}' }, link: { template: '/broker/claims/{id}' }, read: { literal: false } } }, { kind: 'create', entity: 'deal', values: { attributionClaimId: { field: 'id' }, brokerId: { field: 'brokerId' }, listingId: { field: 'listingId' }, stage: { literal: 'LEAD' }, previousStage: { literal: '' }, status: { literal: 'ACTIVE' }, commissionStatus: { literal: 'PENDING_RULE' }, blockerCategory: { literal: '' }, internalNotes: { literal: '' }, updatedAt: { now: true }, lastUpdatedByAdminId: { field: '_actorId' } }, when: [{ field: 'listingId', op: 'truthy' }] }] },
    { action: 'dispute', label: 'Send to dispute', from: ['SUBMITTED', 'DUPLICATE_REVIEW'], to: 'DISPUTED', actors: OPS, prdRef: 'Source Attribution §17 (→ UC-10)', effects: [{ kind: 'create', entity: 'notification', values: { recipientBrokerId: { field: 'brokerId' }, title: { literal: 'Your claim is being compared with another one' }, body: { literal: 'We will tell you when it is decided.' }, link: { template: '/broker/claims/{id}' }, read: { literal: false } } }] },
    { action: 'reject', label: 'Reject claim', from: ['SUBMITTED', 'DUPLICATE_REVIEW', 'DISPUTED'], to: 'REJECTED', actors: OPS, inputs: ['adminReason'], guards: [{ field: 'adminReason', op: 'minLength', value: 10, message: 'Record why the claim is rejected' }], tone: 'danger', prdRef: 'Source Attribution §17', effects: [{ kind: 'create', entity: 'notification', values: { recipientBrokerId: { field: 'brokerId' }, title: { literal: 'Your claim was not recognised' }, body: { literal: 'Ask support if you have proof we did not see.' }, link: { template: '/broker/claims/{id}' }, read: { literal: false } } }] },
  ],
  rules: [
    { kind: 'compute', id: 'clm-broker-label', field: 'brokerLabel', label: 'Status', cases: [
      { when: [{ field: 'status', op: 'eq', value: 'SUBMITTED' }], value: { literal: "Under Review" } },
      { when: [{ field: 'status', op: 'eq', value: 'DUPLICATE_REVIEW' }], value: { literal: "Duplicate Check in Progress" } },
      { when: [{ field: 'status', op: 'eq', value: 'VALID' }], value: { literal: "Recognised" } },
      { when: [{ field: 'status', op: 'eq', value: 'DISPUTED' }], value: { literal: "Dispute Pending" } },
    ], otherwise: { literal: "Not Recognised" }, prdRef: 'Source Attribution FR-004' },
    { kind: 'compute', id: 'clm-broker-note', field: 'brokerNote', label: 'What it means', cases: [
      { when: [{ field: 'status', op: 'eq', value: 'SUBMITTED' }], value: { literal: "Our team checks the claim. You do not need to do anything." } },
      { when: [{ field: 'status', op: 'eq', value: 'DUPLICATE_REVIEW' }], value: { literal: "Somebody else recorded the same owner, plot or buyer. Our team compares both." } },
      { when: [{ field: 'status', op: 'eq', value: 'VALID' }], value: { literal: "You are the recorded source. A payout still depends on the booking and the commission terms." } },
      { when: [{ field: 'status', op: 'eq', value: 'DISPUTED' }], value: { literal: "Two claims are being compared. We tell you the result." } },
    ], otherwise: { literal: "You are not the recorded source for this one." }, prdRef: 'Source Attribution FR-004' },
  ],
  prd: ['broker-source-attribution'],
  idPrefix: 'clm',
}

export const attributionClaims: AttributionClaim[] = [
  { id: 'clm-001', brokerId: 'brk-001', type: 'LAND_SOURCE', status: 'VALID', propertyIdentifier: 'Khata 77, Plot 412/2', ownerMobile: '9437012345', buyerName: '', buyerMobile: '', listingId: 'lst-002', sourceDescription: 'Owner is a family acquaintance; I brought the listing and the title papers.', isPayoutEligible: true, duplicateOfClaimId: '', adminReason: 'Earliest timestamp; owner confirmed by call.', submittedAt: '2026-10-26T05:00:00.000Z' },
  { id: 'clm-002', brokerId: 'brk-001', type: 'BUYER_LEAD', status: 'VALID', propertyIdentifier: '', ownerMobile: '', buyerName: 'Amit Agarwal', buyerMobile: '9938056789', listingId: 'lst-002', sourceDescription: 'Buyer contacted me through a WhatsApp group and I shared the listing link.', isPayoutEligible: true, duplicateOfClaimId: '', adminReason: 'Share link ref matches the lead.', submittedAt: '2026-11-24T05:00:00.000Z' },
  { id: 'clm-003', brokerId: 'brk-003', type: 'LAND_SOURCE', status: 'DISPUTED', propertyIdentifier: 'Khata 330', ownerMobile: '9437012345', buyerName: '', buyerMobile: '', listingId: 'lst-007', sourceDescription: 'I met the owner at the Jatni market and convinced him to list.', isPayoutEligible: true, duplicateOfClaimId: 'clm-004', adminReason: '', submittedAt: '2026-11-19T07:00:00.000Z' },
  { id: 'clm-004', brokerId: 'brk-001', type: 'LAND_SOURCE', status: 'DISPUTED', propertyIdentifier: 'Khata 330', ownerMobile: '9437012345', buyerName: '', buyerMobile: '', listingId: 'lst-007', sourceDescription: 'Owner asked me to list the Jatni plot after a site visit in October.', isPayoutEligible: true, duplicateOfClaimId: '', adminReason: '', submittedAt: '2026-11-19T06:30:00.000Z' },
  { id: 'clm-005', brokerId: 'brk-002', type: 'BUYER_LEAD', status: 'SUBMITTED', propertyIdentifier: '', ownerMobile: '', buyerName: 'Gopal Swain', buyerMobile: '9692011223', listingId: 'lst-003', sourceDescription: 'Buyer from my village looking for orchard land near Pipili.', isPayoutEligible: false, duplicateOfClaimId: '', adminReason: '', submittedAt: '2026-12-12T05:00:00.000Z' },
  { id: 'clm-006', brokerId: 'brk-001', type: 'BUYER_LEAD', status: 'REJECTED', propertyIdentifier: '', ownerMobile: '', buyerName: 'Gopal Swain', buyerMobile: '9692011223', listingId: 'lst-003', sourceDescription: 'Buyer from my village looking for orchard land near Pipili.', isPayoutEligible: false, duplicateOfClaimId: '', adminReason: 'Dispute dsp-002: owner did not confirm the referral.', submittedAt: '2026-12-12T05:00:00.000Z' },
  { id: 'clm-007', brokerId: 'brk-004', type: 'LAND_SOURCE', status: 'VALID', propertyIdentifier: 'Sy. No. 300/1', ownerMobile: '', buyerName: '', buyerMobile: '', listingId: 'lst-015', sourceDescription: 'I brought this owner to the platform and helped with the documents.', isPayoutEligible: true, duplicateOfClaimId: '', adminReason: 'Owner confirmed by call.', submittedAt: '2026-11-08T06:00:00.000Z' },
  { id: 'clm-008', brokerId: 'brk-005', type: 'LAND_SOURCE', status: 'SUBMITTED', propertyIdentifier: 'Sy. No. 301/1', ownerMobile: '', buyerName: '', buyerMobile: '', listingId: 'lst-011', sourceDescription: 'I brought this owner to the platform and helped with the documents.', isPayoutEligible: true, duplicateOfClaimId: '', adminReason: '', submittedAt: '2026-11-13T06:00:00.000Z' },
  { id: 'clm-009', brokerId: 'brk-006', type: 'LAND_SOURCE', status: 'VALID', propertyIdentifier: 'Sy. No. 302/1', ownerMobile: '', buyerName: '', buyerMobile: '', listingId: 'lst-019', sourceDescription: 'I brought this owner to the platform and helped with the documents.', isPayoutEligible: true, duplicateOfClaimId: '', adminReason: 'Owner confirmed by call.', submittedAt: '2026-11-18T06:00:00.000Z' },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in attributionClaimMeta.rules. */
export const attributionClaimRules: BusinessRule[] = [
  {
    id: 'clm-land-source',
    type: 'guard',
    entity: 'attributionClaim',
    description: 'AttributionClaim.property_identifier',
    priority: 100,
    when: { any: [{ not: { field: 'type', op: 'eq', value: 'LAND_SOURCE' } }, { any: [{ field: 'propertyIdentifier', op: 'notEmpty' }, { field: 'listingId', op: 'notEmpty' }] }] },
    field: 'propertyIdentifier',
    message: 'A land-source claim needs a property identifier or a listing',
    tests: [
      { input: { type: 'LAND_SOURCE', propertyIdentifier: '', listingId: '' }, expectErrors: ['propertyIdentifier'] },
      { input: { type: 'LAND_SOURCE', propertyIdentifier: 'x' } },
    ],
  },
  {
    id: 'clm-buyer-lead',
    type: 'guard',
    entity: 'attributionClaim',
    description: 'AttributionClaim.buyer_name',
    priority: 100,
    when: { any: [{ not: { field: 'type', op: 'eq', value: 'BUYER_LEAD' } }, { all: [{ field: 'buyerName', op: 'notEmpty' }, { field: 'buyerMobile', op: 'notEmpty' }] }] },
    field: 'buyerName',
    message: 'A buyer-lead claim needs the buyer name and mobile',
    tests: [
      { input: { type: 'BUYER_LEAD', buyerName: '', buyerMobile: 'x' }, expectErrors: ['buyerName'] },
      { input: { type: 'BUYER_LEAD', buyerName: 'x', buyerMobile: 'x' } },
    ],
  },
  {
    id: 'clm-duplicate',
    type: 'set',
    entity: 'attributionClaim',
    description: 'System detects duplicate → DUPLICATE_REVIEW',
    priority: 10,
    when: { all: [{ field: 'duplicateOfClaimId', op: 'notEmpty' }, { field: 'status', op: 'eq', value: 'SUBMITTED' }] },
    field: 'status',
    value: 'DUPLICATE_REVIEW',
    tests: [
      { input: { duplicateOfClaimId: 'x', status: 'SUBMITTED' }, expectPatch: { status: 'DUPLICATE_REVIEW' } },
    ],
  },
]

export const entity: Entity<AttributionClaim> = {
  name: 'attributionClaim',
  rows: attributionClaims,
  spec: attributionClaimSpec,
  rules: attributionClaimRules,
  relations: [
    { field: 'brokerId', to: 'broker' },
    { field: 'listingId', to: 'listing' },
    { field: 'duplicateOfClaimId', to: 'attributionClaim' },
  ],
}
