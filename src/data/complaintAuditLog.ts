/**
 * ComplaintAuditLog — History of a complaint.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Complaint Management).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const COMPLAINT_AUDIT_LOG_ACTOR_TYPES = ['STAFF', 'REPORTER', 'SYSTEM'] as const

export type ComplaintAuditLog = {
  id: string
  complaintId: string
  action: string
  oldStatus: string
  newStatus: string
  actorId: string
  actorType: (typeof COMPLAINT_AUDIT_LOG_ACTOR_TYPES)[number]
  reason: string
  metadata: string
  createdAt: string
}

export const complaintAuditLogSpec: EntitySpec = {
  complaintId: { label: "Complaint" },
  action: { label: "Action", required: true },
  oldStatus: { label: "Old status" },
  newStatus: { label: "New status" },
  actorId: { label: "Actor" },
  actorType: { label: "Actor type", required: true, enum: COMPLAINT_AUDIT_LOG_ACTOR_TYPES },
  reason: { label: "Reason" },
  metadata: { label: "Metadata" },
  createdAt: { label: "Created at", required: true },
  id: { label: 'Id', required: true },
}

export const complaintAuditLogMeta: EntityMeta = {
  key: 'complaintAuditLog',
  table: 'ComplaintAuditLog',
  label: "Complaint audit log",
  labelPlural: "Complaint audit log entries",
  titleField: 'id',
  spec: complaintAuditLogSpec,
  fields: [
    { key: 'complaintId', input: 'ref', ref: 'complaint' },
    { key: 'action', input: 'text' },
    { key: 'oldStatus', input: 'text' },
    { key: 'newStatus', input: 'text' },
    { key: 'actorId', input: 'ref', ref: 'employee' },
    { key: 'actorType', input: 'select', options: COMPLAINT_AUDIT_LOG_ACTOR_TYPES },
    { key: 'reason', input: 'textarea' },
    { key: 'metadata', input: 'readonly', locked: true },
    { key: 'createdAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['complaint-management'],
  idPrefix: 'cal',
}

export const complaintAuditLogs: ComplaintAuditLog[] = [
  { id: "cal-001", complaintId: "cmp-001", action: "Complaint audit log action 1", oldStatus: "", newStatus: "", actorId: "emp-001", actorType: "STAFF", reason: "Checked against the ROR and seller documents.", metadata: "{}", createdAt: "2026-11-28T05:30:00.000Z" },
  { id: "cal-002", complaintId: "cmp-002", action: "Complaint audit log action 2", oldStatus: "", newStatus: "", actorId: "emp-002", actorType: "REPORTER", reason: "Duplicate of an earlier entry; merged.", metadata: "{}", createdAt: "2026-12-04T09:15:00.000Z" },
  { id: "cal-003", complaintId: "cmp-003", action: "Complaint audit log action 3", oldStatus: "", newStatus: "", actorId: "emp-003", actorType: "SYSTEM", reason: "Customer asked by phone; recorded by support.", metadata: "{}", createdAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<ComplaintAuditLog> = {
  name: 'complaintAuditLog',
  rows: complaintAuditLogs,
  spec: complaintAuditLogSpec,
  rules: [],
  relations: [
    { field: 'complaintId', to: 'complaint' },
    { field: 'actorId', to: 'employee' },
  ],
}
