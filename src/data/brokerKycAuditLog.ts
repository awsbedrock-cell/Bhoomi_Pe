/**
 * BrokerKycAuditLog — History of a broker's KYC status.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Broker Onboarding & Verification).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

/** TODO(real): the hub gives no values for decision, reason_category — free text until engineering fixes the enum. */
export type BrokerKycAuditLog = {
  id: string
  brokerId: string
  decision: string
  reasonCategory: string
  internalNote: string
  adminId: string
  timestamp: string
}

export const brokerKycAuditLogSpec: EntitySpec = {
  brokerId: { label: "Broker", required: true },
  decision: { label: "Decision", required: true },
  reasonCategory: { label: "Reason category" },
  internalNote: { label: "Internal note" },
  adminId: { label: "Admin", required: true },
  timestamp: { label: "Timestamp", required: true },
  id: { label: 'Id', required: true },
}

export const brokerKycAuditLogMeta: EntityMeta = {
  key: 'brokerKycAuditLog',
  table: 'BrokerKycAuditLog',
  label: "Broker KYC audit log",
  labelPlural: "Broker KYC audit log entries",
  titleField: 'decision',
  spec: brokerKycAuditLogSpec,
  fields: [
    { key: 'brokerId', input: 'ref', ref: 'broker' },
    { key: 'decision', input: 'text' },
    { key: 'reasonCategory', input: 'text' },
    { key: 'internalNote', input: 'textarea', staffOnly: true },
    { key: 'adminId', input: 'text' },
    { key: 'timestamp', input: 'datetime' },
  ],
  transitions: [],
  rules: [],
  prd: ['broker-onboarding-and-verification'],
  idPrefix: 'bkal',
}

export const brokerKycAuditLogs: BrokerKycAuditLog[] = [
  { id: "bkal-001", brokerId: "brk-001", decision: "OTHER", reasonCategory: "", internalNote: "Called the buyer; will visit on Saturday.", adminId: "emp-001", timestamp: "2026-11-28T05:30:00.000Z" },
  { id: "bkal-002", brokerId: "brk-002", decision: "OTHER", reasonCategory: "", internalNote: "Owner confirmed boundary stones on the north side.", adminId: "emp-002", timestamp: "2026-12-04T09:15:00.000Z" },
  { id: "bkal-003", brokerId: "brk-003", decision: "OTHER", reasonCategory: "", internalNote: "Waiting for the clear scan from the seller.", adminId: "emp-003", timestamp: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<BrokerKycAuditLog> = {
  name: 'brokerKycAuditLog',
  rows: brokerKycAuditLogs,
  spec: brokerKycAuditLogSpec,
  rules: [],
  relations: [
    { field: 'brokerId', to: 'broker' },
    { field: 'adminId', to: 'employee' },
  ],
}
