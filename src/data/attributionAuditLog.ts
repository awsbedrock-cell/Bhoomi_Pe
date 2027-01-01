/**
 * AttributionAuditLog — History of a claim.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Broker Source & Commission Attribution).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

/** TODO(real): the hub gives no values for old_status, new_status, reason_category — free text until engineering fixes the enum. */
export type AttributionAuditLog = {
  id: string
  claimId: string
  oldStatus: string
  newStatus: string
  reasonCategory: string
  internalNote: string
  adminId: string
  timestamp: string
}

export const attributionAuditLogSpec: EntitySpec = {
  claimId: { label: "Claim", required: true },
  oldStatus: { label: "Old status", required: true },
  newStatus: { label: "New status", required: true },
  reasonCategory: { label: "Reason category", required: true },
  internalNote: { label: "Internal note" },
  adminId: { label: "Admin", required: true },
  timestamp: { label: "Timestamp", required: true },
  id: { label: 'Id', required: true },
}

export const attributionAuditLogMeta: EntityMeta = {
  key: 'attributionAuditLog',
  table: 'AttributionAuditLog',
  label: "Attribution audit log",
  labelPlural: "Attribution audit log entries",
  titleField: 'id',
  spec: attributionAuditLogSpec,
  fields: [
    { key: 'claimId', input: 'ref', ref: 'attributionClaim' },
    { key: 'oldStatus', input: 'text' },
    { key: 'newStatus', input: 'text' },
    { key: 'reasonCategory', input: 'text' },
    { key: 'internalNote', input: 'textarea' },
    { key: 'adminId', input: 'text' },
    { key: 'timestamp', input: 'datetime' },
  ],
  transitions: [],
  rules: [],
  prd: ['broker-source-and-commission-attribution'],
  idPrefix: 'aal',
}

export const attributionAuditLogs: AttributionAuditLog[] = [
  { id: "aal-001", claimId: "clm-001", oldStatus: "OTHER", newStatus: "OTHER", reasonCategory: "OTHER", internalNote: "Called the buyer; will visit on Saturday.", adminId: "emp-001", timestamp: "2026-11-28T05:30:00.000Z" },
  { id: "aal-002", claimId: "clm-002", oldStatus: "OTHER", newStatus: "OTHER", reasonCategory: "OTHER", internalNote: "Owner confirmed boundary stones on the north side.", adminId: "emp-002", timestamp: "2026-12-04T09:15:00.000Z" },
  { id: "aal-003", claimId: "clm-003", oldStatus: "OTHER", newStatus: "OTHER", reasonCategory: "OTHER", internalNote: "Waiting for the clear scan from the seller.", adminId: "emp-003", timestamp: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<AttributionAuditLog> = {
  name: 'attributionAuditLog',
  rows: attributionAuditLogs,
  spec: attributionAuditLogSpec,
  rules: [],
  relations: [
    { field: 'claimId', to: 'attributionClaim' },
    { field: 'adminId', to: 'employee' },
  ],
}
