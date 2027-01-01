/** VerificationNextAction — every non-approval decision creates an owned next step (Verification Decision FR-005). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type VerificationNextAction = {
  id: string
  listingId: string
  decision: string
  action: string
  ownerRole: string
  status: 'OPEN' | 'DONE'
  createdAt: string
  decisionId: string
  ownerId: string
  dueAt: string
}

export const verificationNextActionSpec: EntitySpec = {
  listingId: { label: 'Listing', required: true },
  action: { label: 'Next action', required: true, min: 5, max: 300 },
  ownerRole: { label: 'Owner', required: true },
  decisionId: { label: "Decision" },
  ownerId: { label: "Owner" },
  dueAt: { label: "Due at" },
  id: { label: 'Id', required: true },
  decision: { label: 'Decision' },
  status: { label: 'Status' },
  createdAt: { label: 'Created at', type: 'date' },
}

export const verificationNextActionMeta: EntityMeta = {
  key: 'verificationNextAction',
  table: 'VerificationNextAction',
  label: 'Next action',
  labelPlural: 'Next actions',
  titleField: 'action',
  statusField: 'status',
  spec: verificationNextActionSpec,
  fields: [
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'decision', input: 'readonly', locked: true },
    { key: 'action', input: 'text' },
    { key: 'ownerRole', input: 'text' },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'decisionId', input: 'ref', ref: 'verificationDecision', locked: true },
    { key: 'ownerId', input: 'ref', ref: 'account', locked: true },
    { key: 'dueAt', input: 'datetime', locked: true },
  ],
  transitions: [
    { action: 'done', label: 'Mark done', from: ['OPEN'], to: 'DONE', actors: ['ADMIN', 'VERIFICATION_LEAD', 'VERIFIER', 'LEGAL_RISK'], prdRef: 'VerificationNextAction.status' },
  ],
  rules: [],
  prd: ['admin-verification-decision'],
  idPrefix: 'vna',
}

export const verificationNextActions: VerificationNextAction[] = [
  { id: 'vna-001', listingId: 'lst-006', decision: 'PENDING_INFO', action: 'Wait for a clear ROR scan from the seller', ownerRole: 'SELLER', status: 'OPEN', createdAt: '2026-12-07T06:00:00.000Z', decisionId: "vd-001", ownerId: "acc-001", dueAt: "2026-11-28T05:30:00.000Z" },
  { id: 'vna-002', listingId: 'lst-007', decision: 'HOLD', action: 'Legal / Risk to review the competing family claim', ownerRole: 'LEGAL_RISK', status: 'OPEN', createdAt: '2026-11-21T06:00:00.000Z', decisionId: "vd-002", ownerId: "acc-002", dueAt: "2026-12-04T09:15:00.000Z" },
]

export const entity: Entity<VerificationNextAction> = {
  name: 'verificationNextAction',
  rows: verificationNextActions,
  spec: verificationNextActionSpec,
  rules: [],
  relations: [
    { field: 'listingId', to: 'listing' },
    { field: 'decisionId', to: 'verificationDecision' },
    { field: 'ownerId', to: 'account' },
  ],
}
