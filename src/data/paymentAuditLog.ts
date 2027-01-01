/**
 * PaymentAuditLog — History of payments and refunds.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Paid Services, Payments and Refunds).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const PAYMENT_AUDIT_LOG_TARGET_TYPES = ['ORDER', 'TRANSACTION', 'REFUND', 'PACKAGE'] as const
export const PAYMENT_AUDIT_LOG_ACTOR_TYPES = ['BUYER', 'STAFF', 'GATEWAY', 'SYSTEM'] as const

export type PaymentAuditLog = {
  id: string
  targetType: (typeof PAYMENT_AUDIT_LOG_TARGET_TYPES)[number]
  targetId: string
  action: string
  oldStatus: string
  newStatus: string
  actorId: string
  actorType: (typeof PAYMENT_AUDIT_LOG_ACTOR_TYPES)[number]
  reason: string
  metadata: string
  createdAt: string
}

export const paymentAuditLogSpec: EntitySpec = {
  targetType: { label: "Target type", required: true, enum: PAYMENT_AUDIT_LOG_TARGET_TYPES },
  targetId: { label: "Target", required: true },
  action: { label: "Action", required: true },
  oldStatus: { label: "Old status" },
  newStatus: { label: "New status" },
  actorId: { label: "Actor" },
  actorType: { label: "Actor type", required: true, enum: PAYMENT_AUDIT_LOG_ACTOR_TYPES },
  reason: { label: "Reason" },
  metadata: { label: "Metadata" },
  createdAt: { label: "Created at", required: true },
  id: { label: 'Id', required: true },
}

export const paymentAuditLogMeta: EntityMeta = {
  key: 'paymentAuditLog',
  table: 'PaymentAuditLog',
  label: "Payment audit log",
  labelPlural: "Payment audit log entries",
  titleField: 'id',
  spec: paymentAuditLogSpec,
  fields: [
    { key: 'targetType', input: 'select', options: PAYMENT_AUDIT_LOG_TARGET_TYPES },
    { key: 'targetId', input: 'text' },
    { key: 'action', input: 'text' },
    { key: 'oldStatus', input: 'text' },
    { key: 'newStatus', input: 'text' },
    { key: 'actorId', input: 'ref', ref: 'employee' },
    { key: 'actorType', input: 'select', options: PAYMENT_AUDIT_LOG_ACTOR_TYPES },
    { key: 'reason', input: 'textarea' },
    { key: 'metadata', input: 'readonly', locked: true },
    { key: 'createdAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['paid-services-payments-and-refunds'],
  idPrefix: 'pal',
}

export const paymentAuditLogs: PaymentAuditLog[] = [
  { id: "pal-001", targetType: "ORDER", targetId: "tar-001", action: "Payment audit log action 1", oldStatus: "", newStatus: "", actorId: "emp-001", actorType: "BUYER", reason: "Checked against the ROR and seller documents.", metadata: "{}", createdAt: "2026-11-28T05:30:00.000Z" },
  { id: "pal-002", targetType: "TRANSACTION", targetId: "tar-002", action: "Payment audit log action 2", oldStatus: "", newStatus: "", actorId: "emp-002", actorType: "STAFF", reason: "Duplicate of an earlier entry; merged.", metadata: "{}", createdAt: "2026-12-04T09:15:00.000Z" },
  { id: "pal-003", targetType: "REFUND", targetId: "tar-003", action: "Payment audit log action 3", oldStatus: "", newStatus: "", actorId: "emp-003", actorType: "GATEWAY", reason: "Customer asked by phone; recorded by support.", metadata: "{}", createdAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<PaymentAuditLog> = {
  name: 'paymentAuditLog',
  rows: paymentAuditLogs,
  spec: paymentAuditLogSpec,
  rules: [],
  relations: [
    { field: 'actorId', to: 'employee' },
  ],
}
