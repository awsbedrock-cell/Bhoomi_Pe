/**
 * AttributionDisputeAuditLog — History of a dispute.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Broker Attribution Dispute Resolution).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

/** TODO(real): the hub gives no values for old_status, new_status, decision, reason_category — free text until engineering fixes the enum. */
export type AttributionDisputeAuditLog = {
  id: string
  disputeId: string
  oldStatus: string
  newStatus: string
  decision: string
  winningClaimId: string
  reasonCategory: string
  evidenceReference: string
  internalNote: string
  adminId: string
  timestamp: string
}

export const attributionDisputeAuditLogSpec: EntitySpec = {
  disputeId: { label: "Dispute", required: true },
  oldStatus: { label: "Old status", required: true },
  newStatus: { label: "New status", required: true },
  decision: { label: "Decision", required: true },
  winningClaimId: { label: "Winning claim" },
  reasonCategory: { label: "Reason category", required: true },
  evidenceReference: { label: "Evidence reference" },
  internalNote: { label: "Internal note" },
  adminId: { label: "Admin", required: true },
  timestamp: { label: "Timestamp", required: true },
  id: { label: 'Id', required: true },
}

export const attributionDisputeAuditLogMeta: EntityMeta = {
  key: 'attributionDisputeAuditLog',
  table: 'AttributionDisputeAuditLog',
  label: "Attribution dispute audit log",
  labelPlural: "Attribution dispute audit log entries",
  titleField: 'decision',
  spec: attributionDisputeAuditLogSpec,
  fields: [
    { key: 'disputeId', input: 'ref', ref: 'attributionDispute' },
    { key: 'oldStatus', input: 'text' },
    { key: 'newStatus', input: 'text' },
    { key: 'decision', input: 'text' },
    { key: 'winningClaimId', input: 'ref', ref: 'attributionClaim' },
    { key: 'reasonCategory', input: 'text' },
    { key: 'evidenceReference', input: 'textarea' },
    { key: 'internalNote', input: 'textarea' },
    { key: 'adminId', input: 'text' },
    { key: 'timestamp', input: 'datetime' },
  ],
  transitions: [],
  rules: [],
  prd: ['broker-attribution-dispute-resolution'],
  idPrefix: 'adal',
}

export const attributionDisputeAuditLogs: AttributionDisputeAuditLog[] = [
  { id: "adal-001", disputeId: "dsp-001", oldStatus: "OTHER", newStatus: "OTHER", decision: "OTHER", winningClaimId: "clm-001", reasonCategory: "OTHER", evidenceReference: "", internalNote: "Called the buyer; will visit on Saturday.", adminId: "emp-001", timestamp: "2026-11-28T05:30:00.000Z" },
  { id: "adal-002", disputeId: "dsp-002", oldStatus: "OTHER", newStatus: "OTHER", decision: "OTHER", winningClaimId: "clm-002", reasonCategory: "OTHER", evidenceReference: "", internalNote: "Owner confirmed boundary stones on the north side.", adminId: "emp-002", timestamp: "2026-12-04T09:15:00.000Z" },
  { id: "adal-003", disputeId: "dsp-001", oldStatus: "OTHER", newStatus: "OTHER", decision: "OTHER", winningClaimId: "clm-003", reasonCategory: "OTHER", evidenceReference: "", internalNote: "Waiting for the clear scan from the seller.", adminId: "emp-003", timestamp: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<AttributionDisputeAuditLog> = {
  name: 'attributionDisputeAuditLog',
  rows: attributionDisputeAuditLogs,
  spec: attributionDisputeAuditLogSpec,
  rules: [],
  relations: [
    { field: 'disputeId', to: 'attributionDispute' },
    { field: 'winningClaimId', to: 'attributionClaim' },
    { field: 'adminId', to: 'employee' },
  ],
}
