/**
 * AiAssistAuditLog — History of AI settings.
 * Generated from the BhoomiPe project hub (Tables and fields; source: AI Assistance for Internal Review).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const AI_ASSIST_AUDIT_LOG_ACTIONS = ['GUARDRAIL_DRAFTED', 'GUARDRAIL_APPROVED', 'SURFACE_DISABLED', 'SUPPRESSION_APPLIED', 'SUPPRESSION_LIFTED', 'INCIDENT_OPENED', 'INCIDENT_REVIEWED', 'SUGGESTION_STATE_CHANGED'] as const
export const AI_ASSIST_AUDIT_LOG_ACTOR_TYPES = ['STAFF', 'SYSTEM'] as const

export type AiAssistAuditLog = {
  id: string
  action: (typeof AI_ASSIST_AUDIT_LOG_ACTIONS)[number]
  targetType: string
  targetId: string
  actorId: string
  actorType: (typeof AI_ASSIST_AUDIT_LOG_ACTOR_TYPES)[number]
  metadata: string
  createdAt: string
}

export const aiAssistAuditLogSpec: EntitySpec = {
  action: { label: "Action", required: true, enum: AI_ASSIST_AUDIT_LOG_ACTIONS },
  targetType: { label: "Target type", required: true },
  targetId: { label: "Target", required: true },
  actorId: { label: "Actor" },
  actorType: { label: "Actor type", required: true, enum: AI_ASSIST_AUDIT_LOG_ACTOR_TYPES },
  metadata: { label: "Metadata" },
  createdAt: { label: "Created at", required: true },
  id: { label: 'Id', required: true },
}

export const aiAssistAuditLogMeta: EntityMeta = {
  key: 'aiAssistAuditLog',
  table: 'AiAssistAuditLog',
  label: "AI assist audit log",
  labelPlural: "AI assist audit log entries",
  titleField: 'id',
  spec: aiAssistAuditLogSpec,
  fields: [
    { key: 'action', input: 'select', options: AI_ASSIST_AUDIT_LOG_ACTIONS },
    { key: 'targetType', input: 'text' },
    { key: 'targetId', input: 'text' },
    { key: 'actorId', input: 'ref', ref: 'employee' },
    { key: 'actorType', input: 'select', options: AI_ASSIST_AUDIT_LOG_ACTOR_TYPES },
    { key: 'metadata', input: 'readonly', locked: true },
    { key: 'createdAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['ai-assistance-for-internal-review'],
  idPrefix: 'aaal',
}

export const aiAssistAuditLogs: AiAssistAuditLog[] = [
  { id: "aaal-001", action: "GUARDRAIL_DRAFTED", targetType: "AI assist audit log target type 1", targetId: "tar-001", actorId: "emp-001", actorType: "STAFF", metadata: "{}", createdAt: "2026-11-28T05:30:00.000Z" },
  { id: "aaal-002", action: "GUARDRAIL_APPROVED", targetType: "AI assist audit log target type 2", targetId: "tar-002", actorId: "emp-002", actorType: "SYSTEM", metadata: "{}", createdAt: "2026-12-04T09:15:00.000Z" },
  { id: "aaal-003", action: "SURFACE_DISABLED", targetType: "AI assist audit log target type 3", targetId: "tar-003", actorId: "emp-003", actorType: "STAFF", metadata: "{}", createdAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<AiAssistAuditLog> = {
  name: 'aiAssistAuditLog',
  rows: aiAssistAuditLogs,
  spec: aiAssistAuditLogSpec,
  rules: [],
  relations: [
    { field: 'actorId', to: 'employee' },
  ],
}
