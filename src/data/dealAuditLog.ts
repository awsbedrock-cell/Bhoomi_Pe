/**
 * DealAuditLog — History of changes to a broker deal.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Broker Deal & Commission Dashboard).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type DealAuditLog = {
  id: string
  dealId: string
  fieldChanged: string
  oldValue: string
  newValue: string
  reasonForChange: string
  adminId: string
  timestamp: string
}

export const dealAuditLogSpec: EntitySpec = {
  dealId: { label: "Deal", required: true },
  fieldChanged: { label: "Field changed", required: true },
  oldValue: { label: "Old value" },
  newValue: { label: "New value", required: true },
  reasonForChange: { label: "Reason for change", required: true },
  adminId: { label: "Admin", required: true },
  timestamp: { label: "Timestamp", required: true },
  id: { label: 'Id', required: true },
}

export const dealAuditLogMeta: EntityMeta = {
  key: 'dealAuditLog',
  table: 'DealAuditLog',
  label: "Deal audit log",
  labelPlural: "Deal audit log entries",
  titleField: 'id',
  spec: dealAuditLogSpec,
  fields: [
    { key: 'dealId', input: 'ref', ref: 'deal' },
    { key: 'fieldChanged', input: 'text' },
    { key: 'oldValue', input: 'text' },
    { key: 'newValue', input: 'text' },
    { key: 'reasonForChange', input: 'textarea' },
    { key: 'adminId', input: 'text' },
    { key: 'timestamp', input: 'datetime' },
  ],
  transitions: [],
  rules: [],
  prd: ['broker-deal-and-commission-dashboard'],
  idPrefix: 'dal2',
}

export const dealAuditLogs: DealAuditLog[] = [
  { id: "dal2-001", dealId: "del-001", fieldChanged: "Deal audit log field changed 1", oldValue: "", newValue: "Deal audit log new value 1", reasonForChange: "Checked against the ROR and seller documents.", adminId: "emp-001", timestamp: "2026-11-28T05:30:00.000Z" },
  { id: "dal2-002", dealId: "del-002", fieldChanged: "Deal audit log field changed 2", oldValue: "", newValue: "Deal audit log new value 2", reasonForChange: "Duplicate of an earlier entry; merged.", adminId: "emp-002", timestamp: "2026-12-04T09:15:00.000Z" },
  { id: "dal2-003", dealId: "del-003", fieldChanged: "Deal audit log field changed 3", oldValue: "", newValue: "Deal audit log new value 3", reasonForChange: "Customer asked by phone; recorded by support.", adminId: "emp-003", timestamp: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<DealAuditLog> = {
  name: 'dealAuditLog',
  rows: dealAuditLogs,
  spec: dealAuditLogSpec,
  rules: [],
  relations: [
    { field: 'dealId', to: 'deal' },
    { field: 'adminId', to: 'employee' },
  ],
}
