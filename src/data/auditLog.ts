/** AuditLog — append-only record of who did what, to what, when and with what result (Access Control and Audit). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const AUDIT_RESULTS = ['ALLOWED', 'BLOCKED'] as const

export type AuditLog = {
  id: string
  actorRole: string
  actorLabel: string
  action: string
  targetType: string
  targetId: string
  fromState: string
  toState: string
  result: (typeof AUDIT_RESULTS)[number]
  detail: string
  createdAt: string
  occurredAt: string
  module: string
  sensitivity: string
  reasonCode: string
  actorId: string
  actorType: string
  actorRoles: string[]
  authzBasis: string
  sessionId: string
  requestId: string
  networkPrefix: string
  targetOwnerId: string
  moduleLogType: string
  moduleLogId: string
  occurrences: number
  lastSeenAt: string
  backfilled: boolean
  metadata: string
}

export const auditLogSpec: EntitySpec = {
  actorRole: { label: 'Actor role', required: true },
  action: { label: 'Action', required: true },
  targetType: { label: 'Target type', required: true },
  targetId: { label: 'Target', required: true },
  result: { label: 'Result', required: true, enum: AUDIT_RESULTS },
  occurredAt: { label: "Occurred at" },
  module: { label: "Module" },
  sensitivity: { label: "Sensitivity" },
  reasonCode: { label: "Reason code" },
  actorId: { label: "Actor" },
  actorType: { label: "Actor type" },
  actorRoles: { label: "Actor roles" },
  authzBasis: { label: "Authz basis" },
  sessionId: { label: "Session" },
  requestId: { label: "Request" },
  networkPrefix: { label: "Network prefix" },
  targetOwnerId: { label: "Target owner" },
  moduleLogType: { label: "Module log type" },
  moduleLogId: { label: "Module log" },
  occurrences: { label: "Occurrences", type: 'number' },
  lastSeenAt: { label: "Last seen at" },
  backfilled: { label: "Backfilled" },
  metadata: { label: "Metadata" },
  id: { label: 'Id', required: true },
  actorLabel: { label: 'Actor label' },
  fromState: { label: 'From state' },
  toState: { label: 'To state' },
  detail: { label: 'Detail' },
  createdAt: { label: 'Created at', type: 'date' },
}

export const auditLogMeta: EntityMeta = {
  key: 'auditLog',
  table: 'AuditEvent',
  label: 'Audit entry',
  labelPlural: 'Audit log',
  titleField: 'action',
  spec: auditLogSpec,
  fields: [
    { key: 'createdAt', input: 'readonly', locked: true },
    { key: 'actorLabel', input: 'readonly', locked: true },
    { key: 'actorRole', input: 'readonly', locked: true },
    { key: 'action', input: 'readonly', locked: true },
    { key: 'targetType', input: 'readonly', locked: true },
    { key: 'targetId', input: 'readonly', locked: true },
    { key: 'fromState', input: 'readonly', locked: true },
    { key: 'toState', input: 'readonly', locked: true },
    { key: 'result', input: 'readonly', locked: true },
    { key: 'detail', input: 'readonly', locked: true },
    { key: 'occurredAt', input: 'datetime', locked: true },
    { key: 'module', input: 'text', locked: true },
    { key: 'sensitivity', input: 'text', locked: true },
    { key: 'reasonCode', input: 'text', locked: true },
    { key: 'actorId', input: 'ref', ref: 'employee', locked: true },
    { key: 'actorType', input: 'text', locked: true },
    { key: 'actorRoles', input: 'readonly', locked: true },
    { key: 'authzBasis', input: 'text', locked: true },
    { key: 'sessionId', input: 'text', locked: true },
    { key: 'requestId', input: 'text', locked: true },
    { key: 'networkPrefix', input: 'text', locked: true },
    { key: 'targetOwnerId', input: 'text', locked: true },
    { key: 'moduleLogType', input: 'text', locked: true },
    { key: 'moduleLogId', input: 'text', locked: true },
    { key: 'occurrences', input: 'number', locked: true },
    { key: 'lastSeenAt', input: 'datetime', locked: true },
    { key: 'backfilled', input: 'checkbox', locked: true },
    { key: 'metadata', input: 'readonly', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['admin-rbac-audit'],
  idPrefix: 'aud',
}

export const auditLogs: AuditLog[] = [
  { id: 'aud-001', actorRole: 'VERIFICATION_LEAD', actorLabel: 'Subhash Mishra', action: 'listing.verify', targetType: 'listing', targetId: 'lst-001', fromState: 'UNDER_REVIEW', toState: 'VERIFIED', result: 'ALLOWED', detail: 'Decision vd-001', createdAt: '2026-11-04T09:00:00.000Z', occurredAt: "2026-11-28T05:30:00.000Z", module: "Audit event module 1", sensitivity: "SENSITIVE", reasonCode: "AUD-01", actorId: "emp-001", actorType: "CUSTOMER", actorRoles: [], authzBasis: "", sessionId: "", requestId: "", networkPrefix: "", targetOwnerId: "", moduleLogType: "", moduleLogId: "", occurrences: 1, lastSeenAt: "2026-11-28T05:30:00.000Z", backfilled: false, metadata: "{}" },
  { id: 'aud-002', actorRole: 'VERIFICATION_LEAD', actorLabel: 'Subhash Mishra', action: 'listing.hold', targetType: 'listing', targetId: 'lst-007', fromState: 'UNDER_REVIEW', toState: 'HOLD', result: 'ALLOWED', detail: 'Decision vd-003', createdAt: '2026-11-21T06:00:00.000Z', occurredAt: "2026-12-04T09:15:00.000Z", module: "Audit event module 2", sensitivity: "STANDARD", reasonCode: "AUD-02", actorId: "emp-002", actorType: "STAFF", actorRoles: [], authzBasis: "", sessionId: "", requestId: "", networkPrefix: "", targetOwnerId: "", moduleLogType: "", moduleLogId: "", occurrences: 2, lastSeenAt: "2026-12-04T09:15:00.000Z", backfilled: false, metadata: "{}" },
  { id: 'aud-003', actorRole: 'SUPPORT', actorLabel: 'Rohit Swain', action: 'listing.verify', targetType: 'listing', targetId: 'lst-005', fromState: 'UNDER_REVIEW', toState: 'VERIFIED', result: 'BLOCKED', detail: 'Role has no permission for this action', createdAt: '2026-12-12T05:00:00.000Z', occurredAt: "2026-12-11T11:40:00.000Z", module: "Audit event module 3", sensitivity: "SENSITIVE", reasonCode: "AUD-03", actorId: "emp-003", actorType: "FIELD_AGENT", actorRoles: [], authzBasis: "", sessionId: "", requestId: "", networkPrefix: "", targetOwnerId: "", moduleLogType: "", moduleLogId: "", occurrences: 0, lastSeenAt: "", backfilled: false, metadata: "{}" },
  { id: 'aud-004', actorRole: 'SUPPORT', actorLabel: 'Rohit Swain', action: 'buyerLead.view', targetType: 'buyerLead', targetId: 'led-002', fromState: '', toState: '', result: 'BLOCKED', detail: 'Staff cannot act on records of their own customer account (PD-011)', createdAt: '2026-11-25T08:30:00.000Z', occurredAt: "2026-12-16T07:05:00.000Z", module: "Audit event module 4", sensitivity: "STANDARD", reasonCode: "AUD-04", actorId: "emp-004", actorType: "SERVICE", actorRoles: [], authzBasis: "", sessionId: "", requestId: "", networkPrefix: "", targetOwnerId: "", moduleLogType: "", moduleLogId: "", occurrences: 1, lastSeenAt: "2026-12-16T07:05:00.000Z", backfilled: false, metadata: "{}" },
]

export const entity: Entity<AuditLog> = {
  name: 'auditLog',
  rows: auditLogs,
  spec: auditLogSpec,
  rules: [],
  relations: [
    { field: 'actorId', to: 'employee' },
  ],
}
