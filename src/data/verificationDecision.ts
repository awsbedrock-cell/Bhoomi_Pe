/** VerificationDecision — the recorded, reasoned decision behind every listing status change (Listing Verification Decision). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const DECISIONS = ['VERIFIED', 'PENDING_INFO', 'HOLD', 'REJECTED', 'INTERNAL_APPROVED', 'HOLD_CLEARED'] as const

export type VerificationDecision = {
  id: string
  listingId: string
  adminId: string
  decision: (typeof DECISIONS)[number]
  reason: string
  secondReviewerId: string
  checklist: string[]
  decidedAt: string
  requiredFields: string
  reviewChecklistSnapshot: string
}

export const verificationDecisionSpec: EntitySpec = {
  listingId: { label: 'Listing', required: true },
  adminId: { label: 'Decided by', required: true },
  decision: { label: 'Decision', required: true, enum: DECISIONS },
  reason: { label: 'Reason', required: true, min: 20, max: 2000 },
  requiredFields: { label: "Required fields" },
  reviewChecklistSnapshot: { label: "Review checklist snapshot" },
  id: { label: 'Id', required: true },
  secondReviewerId: { label: 'Second reviewer' },
  checklist: { label: 'Checklist' },
  decidedAt: { label: 'Decided at', type: 'date' },
}

export const verificationDecisionMeta: EntityMeta = {
  key: 'verificationDecision',
  table: 'VerificationDecision',
  label: 'Verification decision',
  labelPlural: 'Verification decisions',
  titleField: 'decision',
  spec: verificationDecisionSpec,
  fields: [
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'adminId', input: 'ref', ref: 'employee' },
    { key: 'decision', input: 'select', options: DECISIONS },
    { key: 'reason', input: 'textarea' },
    { key: 'secondReviewerId', input: 'ref', ref: 'employee' },
    { key: 'checklist', input: 'multiselect', options: ['KYC_APPROVED', 'ROR_MATCHES_OWNER', 'BOUNDARY_REVIEWED', 'MEDIA_REVIEWED', 'NO_OPEN_COMPLAINT', 'NO_DUPLICATE'] },
    { key: 'decidedAt', input: 'readonly', locked: true },
    { key: 'requiredFields', input: 'readonly', locked: true },
    { key: 'reviewChecklistSnapshot', input: 'readonly', locked: true },
  ],
  transitions: [],
  rules: [
    { kind: 'guard', id: 'vd-second-reviewer-different', require: [{ field: 'secondReviewerId', op: 'neqField', other: 'adminId' }], message: 'The second reviewer must be a different person', prdRef: 'VerificationDecision.second_reviewer_id' },
  ],
  prd: ['admin-verification-decision'],
  idPrefix: 'vd',
}

export const verificationDecisions: VerificationDecision[] = [
  { id: 'vd-001', listingId: 'lst-001', adminId: 'emp-003', decision: 'VERIFIED', reason: 'ROR matches owner KYC; boundary field-checked; no encumbrance found.', secondReviewerId: '', checklist: ['KYC_APPROVED', 'ROR_MATCHES_OWNER', 'BOUNDARY_REVIEWED', 'MEDIA_REVIEWED', 'NO_OPEN_COMPLAINT', 'NO_DUPLICATE'], decidedAt: '2026-11-04T09:00:00.000Z', requiredFields: "[]", reviewChecklistSnapshot: "{}" },
  { id: 'vd-002', listingId: 'lst-002', adminId: 'emp-003', decision: 'VERIFIED', reason: 'High-value urban plot; title chain checked by second reviewer.', secondReviewerId: 'emp-010', checklist: ['KYC_APPROVED', 'ROR_MATCHES_OWNER', 'BOUNDARY_REVIEWED', 'MEDIA_REVIEWED', 'NO_OPEN_COMPLAINT', 'NO_DUPLICATE'], decidedAt: '2026-11-12T09:00:00.000Z', requiredFields: "[]", reviewChecklistSnapshot: "{}" },
  { id: 'vd-003', listingId: 'lst-007', adminId: 'emp-003', decision: 'HOLD', reason: 'Complaint C-000002 alleges a competing family claim on the same khata.', secondReviewerId: '', checklist: ['KYC_APPROVED'], decidedAt: '2026-11-21T06:00:00.000Z', requiredFields: "[]", reviewChecklistSnapshot: "{}" },
  { id: 'vd-004', listingId: 'lst-008', adminId: 'emp-003', decision: 'REJECTED', reason: 'No ROR supplied and the seller is not the recorded owner.', secondReviewerId: '', checklist: [], decidedAt: '2026-11-05T06:00:00.000Z', requiredFields: "[]", reviewChecklistSnapshot: "{}" },
]

export const entity: Entity<VerificationDecision> = {
  name: 'verificationDecision',
  rows: verificationDecisions,
  spec: verificationDecisionSpec,
  rules: [],
  relations: [
    { field: 'listingId', to: 'listing' },
    { field: 'adminId', to: 'employee' },
    { field: 'secondReviewerId', to: 'employee' },
  ],
}
