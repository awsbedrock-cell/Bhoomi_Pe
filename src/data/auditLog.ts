/** AuditLog — append-only record of who did what, to what, when and with what result (Access Control and Audit). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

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
}

export const auditLogSpec: EntitySpec = {
  actorRole: { label: 'Actor role', required: true },
  action: { label: 'Action', required: true },
  targetType: { label: 'Target type', required: true },
  targetId: { label: 'Target', required: true },
  result: { label: 'Result', required: true, enum: AUDIT_RESULTS },
}

export const auditLogMeta: EntityMeta = {
  key: 'auditLog',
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
  ],
  transitions: [],
  rules: [],
  prd: ['admin-rbac-audit'],
  idPrefix: 'aud',
}

export const auditLogs: AuditLog[] = [
  { id: 'aud-001', actorRole: 'VERIFICATION_LEAD', actorLabel: 'Subhash Mishra', action: 'listing.verify', targetType: 'listing', targetId: 'lst-001', fromState: 'UNDER_REVIEW', toState: 'VERIFIED', result: 'ALLOWED', detail: 'Decision vd-001', createdAt: '2026-11-04T09:00:00.000Z' },
  { id: 'aud-002', actorRole: 'VERIFICATION_LEAD', actorLabel: 'Subhash Mishra', action: 'listing.hold', targetType: 'listing', targetId: 'lst-007', fromState: 'UNDER_REVIEW', toState: 'HOLD', result: 'ALLOWED', detail: 'Decision vd-003', createdAt: '2026-11-21T06:00:00.000Z' },
  { id: 'aud-003', actorRole: 'SUPPORT', actorLabel: 'Rohit Swain', action: 'listing.verify', targetType: 'listing', targetId: 'lst-005', fromState: 'UNDER_REVIEW', toState: 'VERIFIED', result: 'BLOCKED', detail: 'Role has no permission for this action', createdAt: '2026-12-12T05:00:00.000Z' },
  { id: 'aud-004', actorRole: 'SUPPORT', actorLabel: 'Rohit Swain', action: 'buyerLead.view', targetType: 'buyerLead', targetId: 'led-002', fromState: '', toState: '', result: 'BLOCKED', detail: 'Staff cannot act on records of their own customer account (PD-011)', createdAt: '2026-11-25T08:30:00.000Z' },
]
