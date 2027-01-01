/**
 * SiteVisitIssue — A problem found at a visit.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Site Visit Coordination).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const SITE_VISIT_ISSUE_TYPES = ['PROPERTY_MISMATCH', 'SERIOUS_COMPLAINT', 'OPERATIONAL'] as const
export const SITE_VISIT_ISSUE_HOLD_DECISIONS = ['PENDING', 'HOLD', 'NO_HOLD'] as const

export type SiteVisitIssue = {
  id: string
  visitId: string
  type: (typeof SITE_VISIT_ISSUE_TYPES)[number]
  description: string
  flaggedBy: string
  flaggedAt: string
  clientRequestId: string
  holdDecision: (typeof SITE_VISIT_ISSUE_HOLD_DECISIONS)[number] | ''
  holdDecisionReason: string
  holdDecidedBy: string
  holdDecidedAt: string
  verificationDecisionId: string
  complaintEscalatedAt: string
  holdReason: string
  decidedBy: string
}

export const siteVisitIssueSpec: EntitySpec = {
  visitId: { label: "Visit", required: true },
  type: { label: "Type", required: true, enum: SITE_VISIT_ISSUE_TYPES },
  description: { label: "Description", required: true, min: 10, max: 2000 },
  flaggedBy: { label: "Flagged by", required: true },
  flaggedAt: { label: "Flagged at", required: true },
  clientRequestId: { label: "Client request" },
  holdDecision: { label: "Hold decision", enum: SITE_VISIT_ISSUE_HOLD_DECISIONS },
  holdDecisionReason: { label: "Hold decision reason" },
  holdDecidedBy: { label: "Hold decided by" },
  holdDecidedAt: { label: "Hold decided at" },
  verificationDecisionId: { label: "Verification decision" },
  complaintEscalatedAt: { label: "Complaint escalated at" },
  id: { label: 'Id', required: true },
  holdReason: { label: 'Why held or not held' },
  decidedBy: { label: 'Decided by' },
}

export const siteVisitIssueMeta: EntityMeta = {
  key: 'siteVisitIssue',
  table: 'SiteVisitIssue',
  label: "Site visit issue",
  labelPlural: "Site visit issues",
  titleField: 'type',
  statusField: 'holdDecision',
  spec: siteVisitIssueSpec,
  fields: [
    { key: 'visitId', input: 'ref', ref: 'siteVisit' },
    { key: 'type', input: 'select', options: SITE_VISIT_ISSUE_TYPES },
    { key: 'description', input: 'textarea', staffOnly: true },
    { key: 'flaggedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'flaggedAt', input: 'datetime', locked: true },
    { key: 'clientRequestId', input: 'ref', ref: 'documentAccessRequest' },
    { key: 'holdDecision', input: 'select', options: SITE_VISIT_ISSUE_HOLD_DECISIONS },
    { key: 'holdDecisionReason', input: 'textarea' },
    { key: 'holdDecidedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'holdDecidedAt', input: 'datetime', locked: true },
    { key: 'verificationDecisionId', input: 'ref', ref: 'verificationDecision' },
    { key: 'complaintEscalatedAt', input: 'datetime', locked: true },
    { key: 'holdReason', input: 'textarea', locked: true },
    { key: 'decidedBy', input: 'ref', ref: 'employee', locked: true },
  ],
  transitions: [
    { action: 'no_hold', label: 'No hold needed', from: ['PENDING'], to: 'NO_HOLD', actors: ['ADMIN'], inputs: ['holdDecisionReason'], guards: [{ field: 'holdDecisionReason', op: 'minLength', value: 20, message: 'Give a reason of at least 20 characters' }], set: { holdReason: { field: 'holdDecisionReason' }, holdDecidedBy: { field: '_actorId' }, holdDecidedAt: { now: true }, decidedBy: { field: '_actorId' } }, prdRef: 'Site Visit TR-014' },
    { action: 'hold', label: 'Hold the listing', from: ['PENDING'], to: 'HOLD', actors: ['ADMIN'], inputs: ['holdDecisionReason'], guards: [{ field: 'holdDecisionReason', op: 'minLength', value: 20, message: 'Give a reason of at least 20 characters' }], set: { holdReason: { field: 'holdDecisionReason' }, holdDecidedBy: { field: '_actorId' }, holdDecidedAt: { now: true }, decidedBy: { field: '_actorId' } }, effects: [{ kind: 'create', entity: 'notification', saveAs: '_n', forEach: { entity: 'siteVisit', foreignKey: 'id', localKey: 'visitId' }, values: { recipientRole: { literal: 'VERIFICATION_LEAD' }, title: { literal: 'A listing is on hold after a site visit' }, body: { field: 'holdDecisionReason' }, link: { template: '/admin/verification/{rel_listingId}' }, read: { literal: false } } }, { kind: 'update', entity: 'listing', foreignKey: 'id', through: { entity: 'siteVisit', localKey: 'visitId', field: 'listingId' }, where: [{ field: 'status', op: 'notIn', value: ['ARCHIVED', 'REJECTED'] }], values: { status: { literal: 'HOLD' }, statusReasonCategory: { literal: 'TRUST_OR_LEGAL_RISK' } } }], tone: 'danger', prdRef: 'Site Visit TR-014' },
  ],
  rules: [],
  prd: ['site-visit-coordination'],
  idPrefix: 'svi',
}

export const siteVisitIssues: SiteVisitIssue[] = [
  { id: "svi-001", visitId: "vis-001", type: "PROPERTY_MISMATCH", description: "Boundary stone missing near the road side.", flaggedBy: "acc-001", flaggedAt: "2026-11-28T05:30:00.000Z", clientRequestId: "dar-001", holdDecision: "HOLD", holdDecisionReason: "Checked against the ROR and seller documents.", holdDecidedBy: "acc-001", holdDecidedAt: "2026-11-28T05:30:00.000Z", verificationDecisionId: "vd-001", complaintEscalatedAt: "2026-11-28T05:30:00.000Z", holdReason: 'Checked against the ROR and seller documents.', decidedBy: 'emp-001' },
  { id: "svi-002", visitId: "vis-002", type: "SERIOUS_COMPLAINT", description: "Buyer reported the plot size differs from the ROR.", flaggedBy: "acc-002", flaggedAt: "2026-12-04T09:15:00.000Z", clientRequestId: "dar-002", holdDecision: "NO_HOLD", holdDecisionReason: "Duplicate of an earlier entry; merged.", holdDecidedBy: "acc-002", holdDecidedAt: "2026-12-04T09:15:00.000Z", verificationDecisionId: "vd-002", complaintEscalatedAt: "2026-12-04T09:15:00.000Z", holdReason: 'Duplicate of an earlier entry; merged.', decidedBy: 'emp-001' },
  { id: "svi-003", visitId: "vis-003", type: "OPERATIONAL", description: "Partner asked for documents outside the agreed list.", flaggedBy: "acc-003", flaggedAt: "2026-12-11T11:40:00.000Z", clientRequestId: "dar-003", holdDecision: "HOLD", holdDecisionReason: "Customer asked by phone; recorded by support.", holdDecidedBy: "acc-003", holdDecidedAt: "", verificationDecisionId: "vd-003", complaintEscalatedAt: "", holdReason: 'Customer asked by phone; recorded by support.', decidedBy: 'emp-001' },
]

export const entity: Entity<SiteVisitIssue> = {
  name: 'siteVisitIssue',
  rows: siteVisitIssues,
  spec: siteVisitIssueSpec,
  rules: [],
  relations: [
    { field: 'visitId', to: 'siteVisit' },
    { field: 'flaggedBy', to: 'account' },
    { field: 'clientRequestId', to: 'documentAccessRequest' },
    { field: 'holdDecidedBy', to: 'account' },
    { field: 'verificationDecisionId', to: 'verificationDecision' },
    { field: 'decidedBy', to: 'employee' },
  ],
}
