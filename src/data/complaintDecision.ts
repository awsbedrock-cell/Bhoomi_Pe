/**
 * ComplaintDecision — The action decided.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Complaint Management).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const COMPLAINT_DECISION_ACTIONS = ['RESOLVE', 'REFUND', 'HOLD_LISTING', 'ESCALATE', 'REJECT'] as const
export const COMPLAINT_DECISION_HOLD_OUTCOMES = ['HOLD', 'NO_HOLD'] as const
export const COMPLAINT_DECISION_DECIDED_ROLES = ['SUPPORT', 'ADMIN', 'LEADERSHIP', 'FINANCE'] as const

export type ComplaintDecision = {
  id: string
  complaintId: string
  action: (typeof COMPLAINT_DECISION_ACTIONS)[number]
  reason: string
  evidenceNote: string
  holdOutcome: (typeof COMPLAINT_DECISION_HOLD_OUTCOMES)[number] | ''
  provisional: boolean
  decidedBy: string
  decidedRole: (typeof COMPLAINT_DECISION_DECIDED_ROLES)[number] | ''
  verificationDecisionId: string
  refundId: string
  decidedAt: string
}

export const complaintDecisionSpec: EntitySpec = {
  complaintId: { label: "Complaint", required: true },
  action: { label: "Action", required: true, enum: COMPLAINT_DECISION_ACTIONS },
  reason: { label: "Reason", required: true, min: 20 },
  evidenceNote: { label: "Evidence note" },
  holdOutcome: { label: "Hold outcome", enum: COMPLAINT_DECISION_HOLD_OUTCOMES },
  provisional: { label: "Provisional" },
  decidedBy: { label: "Decided by" },
  decidedRole: { label: "Decided role", enum: COMPLAINT_DECISION_DECIDED_ROLES },
  verificationDecisionId: { label: "Verification decision" },
  refundId: { label: "Refund" },
  decidedAt: { label: "Decided at", required: true },
  id: { label: 'Id', required: true },
}

export const complaintDecisionMeta: EntityMeta = {
  key: 'complaintDecision',
  table: 'ComplaintDecision',
  label: "Complaint decision",
  labelPlural: "Complaint decisions",
  titleField: 'id',
  spec: complaintDecisionSpec,
  fields: [
    { key: 'complaintId', input: 'ref', ref: 'complaint' },
    { key: 'action', input: 'select', options: COMPLAINT_DECISION_ACTIONS },
    { key: 'reason', input: 'textarea' },
    { key: 'evidenceNote', input: 'textarea' },
    { key: 'holdOutcome', input: 'select', options: COMPLAINT_DECISION_HOLD_OUTCOMES },
    { key: 'provisional', input: 'checkbox' },
    { key: 'decidedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'decidedRole', input: 'select', options: COMPLAINT_DECISION_DECIDED_ROLES },
    { key: 'verificationDecisionId', input: 'ref', ref: 'verificationDecision' },
    { key: 'refundId', input: 'ref', ref: 'refundCase' },
    { key: 'decidedAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['complaint-management'],
  idPrefix: 'cdo',
}

export const complaintDecisions: ComplaintDecision[] = [
  { id: "cdo-001", complaintId: "cmp-001", action: "RESOLVE", reason: "Checked against the ROR and seller documents.", evidenceNote: "Called the buyer; will visit on Saturday.", holdOutcome: "HOLD", provisional: false, decidedBy: "acc-001", decidedRole: "SUPPORT", verificationDecisionId: "vd-001", refundId: "ref-001", decidedAt: "2026-11-28T05:30:00.000Z" },
  { id: "cdo-002", complaintId: "cmp-002", action: "REFUND", reason: "Duplicate of an earlier entry; merged.", evidenceNote: "Owner confirmed boundary stones on the north side.", holdOutcome: "NO_HOLD", provisional: false, decidedBy: "acc-002", decidedRole: "ADMIN", verificationDecisionId: "vd-002", refundId: "ref-002", decidedAt: "2026-12-04T09:15:00.000Z" },
  { id: "cdo-003", complaintId: "cmp-003", action: "HOLD_LISTING", reason: "Customer asked by phone; recorded by support.", evidenceNote: "Waiting for the clear scan from the seller.", holdOutcome: "HOLD", provisional: false, decidedBy: "acc-003", decidedRole: "LEADERSHIP", verificationDecisionId: "vd-003", refundId: "ref-001", decidedAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<ComplaintDecision> = {
  name: 'complaintDecision',
  rows: complaintDecisions,
  spec: complaintDecisionSpec,
  rules: [],
  relations: [
    { field: 'complaintId', to: 'complaint' },
    { field: 'decidedBy', to: 'account' },
    { field: 'verificationDecisionId', to: 'verificationDecision' },
    { field: 'refundId', to: 'refundCase' },
  ],
}
