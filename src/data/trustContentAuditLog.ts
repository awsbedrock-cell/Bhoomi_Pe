/**
 * TrustContentAuditLog — History of trust content.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Build confidence through trust content).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

/** TODO(real): the hub gives no values for old_status, new_status — free text until engineering fixes the enum. */
export type TrustContentAuditLog = {
  id: string
  contentId: string
  adminId: string
  oldStatus: string
  newStatus: string
  reason: string
}

export const trustContentAuditLogSpec: EntitySpec = {
  contentId: { label: "Content", required: true },
  adminId: { label: "Admin", required: true },
  oldStatus: { label: "Old status", required: true },
  newStatus: { label: "New status", required: true },
  reason: { label: "Reason" },
  id: { label: 'Id', required: true },
}

export const trustContentAuditLogMeta: EntityMeta = {
  key: 'trustContentAuditLog',
  table: 'TrustContentAuditLog',
  label: "Trust content audit log",
  labelPlural: "Trust content audit log entries",
  titleField: 'id',
  spec: trustContentAuditLogSpec,
  fields: [
    { key: 'contentId', input: 'ref', ref: 'trustContent' },
    { key: 'adminId', input: 'text' },
    { key: 'oldStatus', input: 'text' },
    { key: 'newStatus', input: 'text' },
    { key: 'reason', input: 'text' },
  ],
  transitions: [],
  rules: [],
  prd: ['build-confidence-through-trust-content'],
  idPrefix: 'tcal',
}

export const trustContentAuditLogs: TrustContentAuditLog[] = [
  { id: "tcal-001", contentId: "tc-001", adminId: "emp-001", oldStatus: "OTHER", newStatus: "OTHER", reason: "Checked against the ROR and seller documents." },
  { id: "tcal-002", contentId: "tc-002", adminId: "emp-002", oldStatus: "OTHER", newStatus: "OTHER", reason: "Duplicate of an earlier entry; merged." },
  { id: "tcal-003", contentId: "tc-003", adminId: "emp-003", oldStatus: "OTHER", newStatus: "OTHER", reason: "Customer asked by phone; recorded by support." },
]

export const entity: Entity<TrustContentAuditLog> = {
  name: 'trustContentAuditLog',
  rows: trustContentAuditLogs,
  spec: trustContentAuditLogSpec,
  rules: [],
  relations: [
    { field: 'contentId', to: 'trustContent' },
    { field: 'adminId', to: 'employee' },
  ],
}
