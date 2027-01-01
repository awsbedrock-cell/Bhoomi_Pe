/**
 * DocumentAccessAuditLog — History of a document request.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Document Access — Summary & Full-Document Request).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const DOCUMENT_ACCESS_AUDIT_LOG_ACTOR_TYPES = ['BUYER', 'ADMIN', 'SYSTEM'] as const

/** TODO(real): the hub gives no values for old_status, new_status — free text until engineering fixes the enum. */
export type DocumentAccessAuditLog = {
  id: string
  requestId: string
  oldStatus: string
  newStatus: string
  actorId: string
  actorType: (typeof DOCUMENT_ACCESS_AUDIT_LOG_ACTOR_TYPES)[number]
  reason: string
  timestamp: string
}

export const documentAccessAuditLogSpec: EntitySpec = {
  requestId: { label: "Request", required: true },
  oldStatus: { label: "Old status" },
  newStatus: { label: "New status", required: true },
  actorId: { label: "Actor", required: true },
  actorType: { label: "Actor type", required: true, enum: DOCUMENT_ACCESS_AUDIT_LOG_ACTOR_TYPES },
  reason: { label: "Reason" },
  timestamp: { label: "Timestamp", required: true },
  id: { label: 'Id', required: true },
}

export const documentAccessAuditLogMeta: EntityMeta = {
  key: 'documentAccessAuditLog',
  table: 'DocumentAccessAuditLog',
  label: "Document access audit log",
  labelPlural: "Document access audit log entries",
  titleField: 'id',
  spec: documentAccessAuditLogSpec,
  fields: [
    { key: 'requestId', input: 'ref', ref: 'documentAccessRequest' },
    { key: 'oldStatus', input: 'text' },
    { key: 'newStatus', input: 'text' },
    { key: 'actorId', input: 'ref', ref: 'employee' },
    { key: 'actorType', input: 'select', options: DOCUMENT_ACCESS_AUDIT_LOG_ACTOR_TYPES },
    { key: 'reason', input: 'textarea' },
    { key: 'timestamp', input: 'datetime' },
  ],
  transitions: [],
  rules: [],
  prd: ['document-access-summary-and-full-document-request'],
  idPrefix: 'daal',
}

export const documentAccessAuditLogs: DocumentAccessAuditLog[] = [
  { id: "daal-001", requestId: "dar-001", oldStatus: "", newStatus: "OTHER", actorId: "emp-001", actorType: "BUYER", reason: "Checked against the ROR and seller documents.", timestamp: "2026-11-28T05:30:00.000Z" },
  { id: "daal-002", requestId: "dar-002", oldStatus: "", newStatus: "OTHER", actorId: "emp-002", actorType: "ADMIN", reason: "Duplicate of an earlier entry; merged.", timestamp: "2026-12-04T09:15:00.000Z" },
  { id: "daal-003", requestId: "dar-003", oldStatus: "", newStatus: "OTHER", actorId: "emp-003", actorType: "SYSTEM", reason: "Customer asked by phone; recorded by support.", timestamp: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<DocumentAccessAuditLog> = {
  name: 'documentAccessAuditLog',
  rows: documentAccessAuditLogs,
  spec: documentAccessAuditLogSpec,
  rules: [],
  relations: [
    { field: 'requestId', to: 'documentAccessRequest' },
    { field: 'actorId', to: 'employee' },
  ],
}
