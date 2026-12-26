/** AttributionClaim — timestamped, immutable broker claim on a land source or buyer lead (Broker Source & Commission Attribution). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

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
    { action: 'mark_valid', label: 'Mark valid', from: ['SUBMITTED', 'DUPLICATE_REVIEW', 'DISPUTED'], to: 'VALID', actors: OPS, inputs: ['adminReason'], guards: [{ field: 'adminReason', op: 'minLength', value: 10, message: 'Record why the claim is valid' }], tone: 'primary', prdRef: 'Source Attribution §17' },
    { action: 'dispute', label: 'Send to dispute', from: ['SUBMITTED', 'DUPLICATE_REVIEW'], to: 'DISPUTED', actors: OPS, prdRef: 'Source Attribution §17 (→ UC-10)' },
    { action: 'reject', label: 'Reject claim', from: ['SUBMITTED', 'DUPLICATE_REVIEW', 'DISPUTED'], to: 'REJECTED', actors: OPS, inputs: ['adminReason'], guards: [{ field: 'adminReason', op: 'minLength', value: 10, message: 'Record why the claim is rejected' }], tone: 'danger', prdRef: 'Source Attribution §17' },
  ],
  rules: [
    { kind: 'guard', id: 'clm-land-source', when: [{ field: 'type', op: 'eq', value: 'LAND_SOURCE' }], require: [{ field: 'propertyIdentifier', op: 'anyOf', other: ['propertyIdentifier', 'listingId'] }], message: 'A land-source claim needs a property identifier or a listing', prdRef: 'AttributionClaim.property_identifier' },
    { kind: 'guard', id: 'clm-buyer-lead', when: [{ field: 'type', op: 'eq', value: 'BUYER_LEAD' }], require: [{ field: 'buyerName', op: 'truthy' }, { field: 'buyerMobile', op: 'truthy' }], message: 'A buyer-lead claim needs the buyer name and mobile', prdRef: 'AttributionClaim.buyer_name' },
    { kind: 'set', id: 'clm-duplicate', when: [{ field: 'duplicateOfClaimId', op: 'truthy' }, { field: 'status', op: 'eq', value: 'SUBMITTED' }], set: { status: { literal: 'DUPLICATE_REVIEW' } }, prdRef: 'System detects duplicate → DUPLICATE_REVIEW' },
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
