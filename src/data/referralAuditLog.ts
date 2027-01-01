/**
 * ReferralAuditLog — History of referrals.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Closed Partner Panel).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const REFERRAL_AUDIT_LOG_TARGET_TYPES = ['REFERRAL', 'PARTNER', 'CONSENT', 'PACKET', 'PROFILE', 'INCIDENT'] as const
export const REFERRAL_AUDIT_LOG_ACTOR_TYPES = ['STAFF', 'CUSTOMER', 'PARTNER', 'SYSTEM'] as const

export type ReferralAuditLog = {
  id: string
  targetType: (typeof REFERRAL_AUDIT_LOG_TARGET_TYPES)[number]
  targetId: string
  action: string
  oldStatus: string
  newStatus: string
  actorId: string
  actorType: (typeof REFERRAL_AUDIT_LOG_ACTOR_TYPES)[number]
  reason: string
  metadata: string
  createdAt: string
}

export const referralAuditLogSpec: EntitySpec = {
  targetType: { label: "Target type", required: true, enum: REFERRAL_AUDIT_LOG_TARGET_TYPES },
  targetId: { label: "Target", required: true },
  action: { label: "Action", required: true },
  oldStatus: { label: "Old status" },
  newStatus: { label: "New status" },
  actorId: { label: "Actor" },
  actorType: { label: "Actor type", required: true, enum: REFERRAL_AUDIT_LOG_ACTOR_TYPES },
  reason: { label: "Reason" },
  metadata: { label: "Metadata" },
  createdAt: { label: "Created at", required: true },
  id: { label: 'Id', required: true },
}

export const referralAuditLogMeta: EntityMeta = {
  key: 'referralAuditLog',
  table: 'ReferralAuditLog',
  label: "Referral audit log",
  labelPlural: "Referral audit log entries",
  titleField: 'id',
  spec: referralAuditLogSpec,
  fields: [
    { key: 'targetType', input: 'select', options: REFERRAL_AUDIT_LOG_TARGET_TYPES },
    { key: 'targetId', input: 'text' },
    { key: 'action', input: 'text' },
    { key: 'oldStatus', input: 'text' },
    { key: 'newStatus', input: 'text' },
    { key: 'actorId', input: 'ref', ref: 'employee' },
    { key: 'actorType', input: 'select', options: REFERRAL_AUDIT_LOG_ACTOR_TYPES },
    { key: 'reason', input: 'textarea' },
    { key: 'metadata', input: 'readonly', locked: true },
    { key: 'createdAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['closed-partner-panel'],
  idPrefix: 'ral',
}

export const referralAuditLogs: ReferralAuditLog[] = [
  { id: "ral-001", targetType: "REFERRAL", targetId: "tar-001", action: "Referral audit log action 1", oldStatus: "", newStatus: "", actorId: "emp-001", actorType: "STAFF", reason: "Checked against the ROR and seller documents.", metadata: "{}", createdAt: "2026-11-28T05:30:00.000Z" },
  { id: "ral-002", targetType: "PARTNER", targetId: "tar-002", action: "Referral audit log action 2", oldStatus: "", newStatus: "", actorId: "emp-002", actorType: "CUSTOMER", reason: "Duplicate of an earlier entry; merged.", metadata: "{}", createdAt: "2026-12-04T09:15:00.000Z" },
  { id: "ral-003", targetType: "CONSENT", targetId: "tar-003", action: "Referral audit log action 3", oldStatus: "", newStatus: "", actorId: "emp-003", actorType: "PARTNER", reason: "Customer asked by phone; recorded by support.", metadata: "{}", createdAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<ReferralAuditLog> = {
  name: 'referralAuditLog',
  rows: referralAuditLogs,
  spec: referralAuditLogSpec,
  rules: [],
  relations: [
    { field: 'actorId', to: 'employee' },
  ],
}
