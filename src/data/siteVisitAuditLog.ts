/**
 * SiteVisitAuditLog — History of a visit.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Site Visit Coordination).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const SITE_VISIT_AUDIT_LOG_ACTOR_TYPES = ['BUYER', 'STAFF', 'SYSTEM'] as const

/** TODO(real): the hub gives no values for action, old_status, new_status — free text until engineering fixes the enum. */
export type SiteVisitAuditLog = {
  id: string
  visitId: string
  action: string
  oldStatus: string
  newStatus: string
  actorId: string
  actorType: (typeof SITE_VISIT_AUDIT_LOG_ACTOR_TYPES)[number]
  reason: string
  metadata: string
  createdAt: string
}

export const siteVisitAuditLogSpec: EntitySpec = {
  visitId: { label: "Visit", required: true },
  action: { label: "Action", required: true },
  oldStatus: { label: "Old status" },
  newStatus: { label: "New status" },
  actorId: { label: "Actor" },
  actorType: { label: "Actor type", required: true, enum: SITE_VISIT_AUDIT_LOG_ACTOR_TYPES },
  reason: { label: "Reason" },
  metadata: { label: "Metadata" },
  createdAt: { label: "Created at", required: true },
  id: { label: 'Id', required: true },
}

export const siteVisitAuditLogMeta: EntityMeta = {
  key: 'siteVisitAuditLog',
  table: 'SiteVisitAuditLog',
  label: "Site visit audit log",
  labelPlural: "Site visit audit log entries",
  titleField: 'id',
  spec: siteVisitAuditLogSpec,
  fields: [
    { key: 'visitId', input: 'ref', ref: 'siteVisit' },
    { key: 'action', input: 'text' },
    { key: 'oldStatus', input: 'text' },
    { key: 'newStatus', input: 'text' },
    { key: 'actorId', input: 'ref', ref: 'employee' },
    { key: 'actorType', input: 'select', options: SITE_VISIT_AUDIT_LOG_ACTOR_TYPES },
    { key: 'reason', input: 'textarea' },
    { key: 'metadata', input: 'readonly', locked: true },
    { key: 'createdAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['site-visit-coordination'],
  idPrefix: 'sval',
}

export const siteVisitAuditLogs: SiteVisitAuditLog[] = [
  { id: "sval-001", visitId: "vis-001", action: "OTHER", oldStatus: "", newStatus: "", actorId: "emp-001", actorType: "BUYER", reason: "Checked against the ROR and seller documents.", metadata: "{}", createdAt: "2026-11-28T05:30:00.000Z" },
  { id: "sval-002", visitId: "vis-002", action: "OTHER", oldStatus: "", newStatus: "", actorId: "emp-002", actorType: "STAFF", reason: "Duplicate of an earlier entry; merged.", metadata: "{}", createdAt: "2026-12-04T09:15:00.000Z" },
  { id: "sval-003", visitId: "vis-003", action: "OTHER", oldStatus: "", newStatus: "", actorId: "emp-003", actorType: "SYSTEM", reason: "Customer asked by phone; recorded by support.", metadata: "{}", createdAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<SiteVisitAuditLog> = {
  name: 'siteVisitAuditLog',
  rows: siteVisitAuditLogs,
  spec: siteVisitAuditLogSpec,
  rules: [],
  relations: [
    { field: 'visitId', to: 'siteVisit' },
    { field: 'actorId', to: 'employee' },
  ],
}
