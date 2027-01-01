/**
 * DocumentAuditLog — History of document sharing and access.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Document Access Control).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const DOCUMENT_AUDIT_LOG_EVENT_TYPES = ['PERMISSION_CHANGED', 'ACCESS_REQUESTED', 'ACCESS_APPROVED', 'ACCESS_DECLINED', 'URL_ISSUED'] as const

/** TODO(real): the hub gives no values for actor_role, from_permission, to_permission — free text until engineering fixes the enum. */
export type DocumentAuditLog = {
  id: string
  eventType: (typeof DOCUMENT_AUDIT_LOG_EVENT_TYPES)[number]
  docId: string
  listingId: string
  actorId: string
  actorRole: string
  fromPermission: string
  toPermission: string
  buyerId: string
  adminReason: string
  timestamp: string
}

export const documentAuditLogSpec: EntitySpec = {
  eventType: { label: "Event type", required: true, enum: DOCUMENT_AUDIT_LOG_EVENT_TYPES },
  docId: { label: "Doc", required: true },
  listingId: { label: "Listing", required: true },
  actorId: { label: "Actor", required: true },
  actorRole: { label: "Actor role", required: true },
  fromPermission: { label: "From permission" },
  toPermission: { label: "To permission" },
  buyerId: { label: "Buyer" },
  adminReason: { label: "Admin reason" },
  timestamp: { label: "Timestamp", required: true },
  id: { label: 'Id', required: true },
}

export const documentAuditLogMeta: EntityMeta = {
  key: 'documentAuditLog',
  table: 'DocumentAuditLog',
  label: "Document audit log",
  labelPlural: "Document audit log entries",
  titleField: 'id',
  spec: documentAuditLogSpec,
  fields: [
    { key: 'eventType', input: 'select', options: DOCUMENT_AUDIT_LOG_EVENT_TYPES },
    { key: 'docId', input: 'ref', ref: 'listingDocument' },
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'actorId', input: 'ref', ref: 'employee' },
    { key: 'actorRole', input: 'text' },
    { key: 'fromPermission', input: 'text' },
    { key: 'toPermission', input: 'text' },
    { key: 'buyerId', input: 'ref', ref: 'account' },
    { key: 'adminReason', input: 'textarea' },
    { key: 'timestamp', input: 'datetime' },
  ],
  transitions: [],
  rules: [],
  prd: ['document-access-control'],
  idPrefix: 'dal',
}

export const documentAuditLogs: DocumentAuditLog[] = [
  { id: "dal-001", eventType: "PERMISSION_CHANGED", docId: "doc-001", listingId: "lst-001", actorId: "emp-001", actorRole: "OTHER", fromPermission: "", toPermission: "", buyerId: "acc-001", adminReason: "Checked against the ROR and seller documents.", timestamp: "2026-11-28T05:30:00.000Z" },
  { id: "dal-002", eventType: "ACCESS_REQUESTED", docId: "doc-002", listingId: "lst-002", actorId: "emp-002", actorRole: "OTHER", fromPermission: "", toPermission: "", buyerId: "acc-002", adminReason: "Duplicate of an earlier entry; merged.", timestamp: "2026-12-04T09:15:00.000Z" },
  { id: "dal-003", eventType: "ACCESS_APPROVED", docId: "doc-003", listingId: "lst-003", actorId: "emp-003", actorRole: "OTHER", fromPermission: "", toPermission: "", buyerId: "acc-003", adminReason: "Customer asked by phone; recorded by support.", timestamp: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<DocumentAuditLog> = {
  name: 'documentAuditLog',
  rows: documentAuditLogs,
  spec: documentAuditLogSpec,
  rules: [],
  relations: [
    { field: 'docId', to: 'listingDocument' },
    { field: 'listingId', to: 'listing' },
    { field: 'actorId', to: 'employee' },
    { field: 'buyerId', to: 'account' },
  ],
}
