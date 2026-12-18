/** PermissionChangeRequest — admin-level grants need a second Admin; every change is logged (Access Control and Audit; User Onboarding PD-019). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import { EMPLOYEE_ROLES } from './role'

export const PCR_STATUSES = ['PENDING', 'APPLIED', 'REJECTED', 'EXPIRED', 'CANCELLED'] as const

export type PermissionChangeRequest = {
  id: string
  employeeId: string
  fromRole: string
  toRole: (typeof EMPLOYEE_ROLES)[number]
  reason: string
  requestedBy: string
  approvedBy: string
  status: (typeof PCR_STATUSES)[number]
  createdAt: string
}

export const permissionChangeRequestSpec: EntitySpec = {
  employeeId: { label: 'Employee', required: true },
  toRole: { label: 'New role', required: true, enum: EMPLOYEE_ROLES },
  reason: { label: 'Reason', required: true, min: 10, max: 500 },
  requestedBy: { label: 'Requested by', required: true },
}

export const permissionChangeRequestMeta: EntityMeta = {
  key: 'permissionChangeRequest',
  label: 'Permission change',
  labelPlural: 'Permission changes',
  titleField: 'employeeId',
  statusField: 'status',
  spec: permissionChangeRequestSpec,
  fields: [
    { key: 'employeeId', input: 'ref', ref: 'employee' },
    { key: 'fromRole', input: 'readonly', locked: true },
    { key: 'toRole', input: 'select', options: EMPLOYEE_ROLES },
    { key: 'reason', input: 'textarea' },
    { key: 'requestedBy', input: 'ref', ref: 'employee' },
    { key: 'approvedBy', input: 'ref', ref: 'employee', locked: true },
    { key: 'status', input: 'readonly', locked: true },
  ],
  transitions: [
    { action: 'apply', label: 'Approve & apply', from: ['PENDING'], to: 'APPLIED', actors: ['ADMIN'], inputs: ['approvedBy'], guards: [{ field: 'approvedBy', op: 'truthy', message: 'Pick the approving Admin' }, { field: 'approvedBy', op: 'neqField', other: 'requestedBy', message: 'A second Admin must approve — not the requester (PD-019)' }], tone: 'primary', prdRef: 'PD-019' },
    { action: 'reject', label: 'Reject', from: ['PENDING'], to: 'REJECTED', actors: ['ADMIN'], tone: 'danger', prdRef: 'RBAC §17' },
    { action: 'cancel', label: 'Cancel', from: ['PENDING'], to: 'CANCELLED', actors: ['ADMIN'], prdRef: 'RBAC §17' },
  ],
  rules: [
    { kind: 'guard', id: 'pcr-role-changes', require: [{ field: 'toRole', op: 'neqField', other: 'fromRole' }], message: 'The new role must differ from the current role', prdRef: 'PermissionChangeRequest' },
  ],
  prd: ['admin-rbac-audit', 'user-onboarding-and-roles'],
  idPrefix: 'pcr',
}

export const permissionChangeRequests: PermissionChangeRequest[] = [
  { id: 'pcr-001', employeeId: 'emp-004', fromRole: 'VERIFIER', toRole: 'VERIFICATION_LEAD', reason: 'Covering the verification lead role during leave in January.', requestedBy: 'emp-003', approvedBy: '', status: 'PENDING', createdAt: '2026-12-16T06:00:00.000Z' },
]
