/**
 * MonitoringAuditLog — History of monitoring.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Remote Monitoring Operations).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const MONITORING_AUDIT_LOG_TARGET_TYPES = ['SUBSCRIPTION', 'TASK', 'REPORT', 'ALERT', 'PLAN', 'AREA'] as const
export const MONITORING_AUDIT_LOG_ACTOR_TYPES = ['OWNER', 'STAFF', 'FIELD_AGENT', 'SYSTEM'] as const

export type MonitoringAuditLog = {
  id: string
  subscriptionId: string
  targetType: (typeof MONITORING_AUDIT_LOG_TARGET_TYPES)[number]
  targetId: string
  action: string
  oldStatus: string
  newStatus: string
  actorId: string
  actorType: (typeof MONITORING_AUDIT_LOG_ACTOR_TYPES)[number]
  reason: string
  metadata: string
  createdAt: string
}

export const monitoringAuditLogSpec: EntitySpec = {
  subscriptionId: { label: "Subscription" },
  targetType: { label: "Target type", required: true, enum: MONITORING_AUDIT_LOG_TARGET_TYPES },
  targetId: { label: "Target", required: true },
  action: { label: "Action", required: true },
  oldStatus: { label: "Old status" },
  newStatus: { label: "New status" },
  actorId: { label: "Actor" },
  actorType: { label: "Actor type", required: true, enum: MONITORING_AUDIT_LOG_ACTOR_TYPES },
  reason: { label: "Reason" },
  metadata: { label: "Metadata" },
  createdAt: { label: "Created at", required: true },
  id: { label: 'Id', required: true },
}

export const monitoringAuditLogMeta: EntityMeta = {
  key: 'monitoringAuditLog',
  table: 'MonitoringAuditLog',
  label: "Monitoring audit log",
  labelPlural: "Monitoring audit log entries",
  titleField: 'id',
  spec: monitoringAuditLogSpec,
  fields: [
    { key: 'subscriptionId', input: 'ref', ref: 'monitoringSubscription' },
    { key: 'targetType', input: 'select', options: MONITORING_AUDIT_LOG_TARGET_TYPES },
    { key: 'targetId', input: 'text' },
    { key: 'action', input: 'text' },
    { key: 'oldStatus', input: 'text' },
    { key: 'newStatus', input: 'text' },
    { key: 'actorId', input: 'ref', ref: 'employee' },
    { key: 'actorType', input: 'select', options: MONITORING_AUDIT_LOG_ACTOR_TYPES },
    { key: 'reason', input: 'textarea' },
    { key: 'metadata', input: 'readonly', locked: true },
    { key: 'createdAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['remote-monitoring-operations'],
  idPrefix: 'mal',
}

export const monitoringAuditLogs: MonitoringAuditLog[] = [
  { id: "mal-001", subscriptionId: "mon-001", targetType: "SUBSCRIPTION", targetId: "tar-001", action: "Monitoring audit log action 1", oldStatus: "", newStatus: "", actorId: "emp-001", actorType: "OWNER", reason: "Checked against the ROR and seller documents.", metadata: "{}", createdAt: "2026-11-28T05:30:00.000Z" },
  { id: "mal-002", subscriptionId: "mon-002", targetType: "TASK", targetId: "tar-002", action: "Monitoring audit log action 2", oldStatus: "", newStatus: "", actorId: "emp-002", actorType: "STAFF", reason: "Duplicate of an earlier entry; merged.", metadata: "{}", createdAt: "2026-12-04T09:15:00.000Z" },
  { id: "mal-003", subscriptionId: "mon-003", targetType: "REPORT", targetId: "tar-003", action: "Monitoring audit log action 3", oldStatus: "", newStatus: "", actorId: "emp-003", actorType: "FIELD_AGENT", reason: "Customer asked by phone; recorded by support.", metadata: "{}", createdAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<MonitoringAuditLog> = {
  name: 'monitoringAuditLog',
  rows: monitoringAuditLogs,
  spec: monitoringAuditLogSpec,
  rules: [],
  relations: [
    { field: 'subscriptionId', to: 'monitoringSubscription' },
    { field: 'actorId', to: 'employee' },
  ],
}
