/** PermissionChangeRequest — admin-level grants need a second Admin; every change is logged (Access Control and Audit; User Onboarding PD-019). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'
/** The same list as in data/role.ts; a test keeps them equal. Copied because an entity file loads on its own. */
const EMPLOYEE_ROLES = ['ADMIN', 'VERIFICATION_LEAD', 'VERIFIER', 'SUPPORT', 'BROKER_OPS', 'CONTENT_ADMIN', 'FIELD_AGENT', 'FINANCE', 'LEGAL_RISK', 'LEADERSHIP'] as const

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
  changeType: string
  subjectUserId: string
  roleId: string
  permissionId: string
  tempEndAt: string
  isAdminLevel: boolean
  decidedBy: string
  decisionReason: string
  expiresAt: string
  decidedAt: string
}

export const permissionChangeRequestSpec: EntitySpec = {
  employeeId: { label: 'Employee', required: true },
  toRole: { label: 'New role', required: true, enum: EMPLOYEE_ROLES },
  reason: { label: 'Reason', required: true, min: 10, max: 500 },
  requestedBy: { label: 'Requested by', required: true },
  changeType: { label: "Change type" },
  subjectUserId: { label: "Subject user" },
  roleId: { label: "Role" },
  permissionId: { label: "Permission" },
  tempEndAt: { label: "Temp end at" },
  isAdminLevel: { label: "Is admin level" },
  decidedBy: { label: "Decided by" },
  decisionReason: { label: "Decision reason" },
  expiresAt: { label: "Expires at" },
  decidedAt: { label: "Decided at" },
  id: { label: 'Id', required: true },
  fromRole: { label: 'From role' },
  approvedBy: { label: 'Approved by' },
  status: { label: 'Status', enum: PCR_STATUSES },
  createdAt: { label: 'Created at', type: 'date' },
}

export const permissionChangeRequestMeta: EntityMeta = {
  key: 'permissionChangeRequest',
  table: 'PermissionChangeRequest',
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
    { key: 'changeType', input: 'text', locked: true },
    { key: 'subjectUserId', input: 'ref', ref: 'account', locked: true },
    { key: 'roleId', input: 'ref', ref: 'role', locked: true },
    { key: 'permissionId', input: 'text', locked: true },
    { key: 'tempEndAt', input: 'datetime', locked: true },
    { key: 'isAdminLevel', input: 'checkbox', locked: true },
    { key: 'decidedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'decisionReason', input: 'textarea', locked: true },
    { key: 'expiresAt', input: 'datetime', locked: true },
    { key: 'decidedAt', input: 'datetime', locked: true },
  ],
  transitions: [
    { action: 'apply', label: 'Approve & apply', from: ['PENDING'], to: 'APPLIED', actors: ['ADMIN'], guards: [{ field: 'requestedBy', op: 'neqField', other: '_actorId', message: 'Another Admin must approve, not the one who asked' }, { field: 'employeeId', op: 'neqField', other: '_actorId', message: 'Nobody can approve a change to their own access' }], tone: 'primary', prdRef: 'PD-019', related: [{ entity: 'employee', foreignKey: 'role', localKey: 'fromRole', excludeId: 'employeeId', where: [{ field: 'status', op: 'eq', value: 'ACTIVE' }], expect: 'some', when: [{ field: 'fromRole', op: 'eq', value: 'ADMIN' }, { field: 'toRole', op: 'neq', value: 'ADMIN', message: undefined }], message: 'This is the last active Admin. Add another Admin first.' }], effects: [{ kind: 'update', entity: 'employee', foreignKey: 'id', localKey: 'employeeId', values: { role: { field: 'toRole' }, grantedBy: { field: '_actorId' }, grantedAt: { now: true }, accessEndsAt: { field: 'tempEndAt' } } }, { kind: 'create', entity: 'notification', values: { recipientRole: { literal: 'ADMIN' }, title: { literal: 'An access change was applied' }, body: { template: '{fromRole} to {toRole}: {reason}' }, link: { template: '/admin/employees/{employeeId}' }, read: { literal: false } } }], set: { approvedBy: { field: '_actorId' }, decidedBy: { field: '_actorId' }, decidedAt: { now: true } } },
    { action: 'reject', label: 'Reject', from: ['PENDING'], to: 'REJECTED', actors: ['ADMIN'], tone: 'danger', prdRef: 'RBAC §17', inputs: ['decisionReason'], guards: [{ field: 'decisionReason', op: 'minLength', value: 10, message: 'Say why (at least 10 characters)' }], set: { decidedBy: { field: '_actorId' }, decidedAt: { now: true } } },
    { action: 'cancel', label: 'Cancel', from: ['PENDING'], to: 'CANCELLED', actors: ['ADMIN'], prdRef: 'RBAC §17' },
  ],
  rules: [
    { kind: 'guard', id: 'pcr-not-self', when: [{ field: 'requestedBy', op: 'truthy' }], require: [{ field: 'employeeId', op: 'neqField', other: 'requestedBy' }], message: 'You cannot ask to change your own access (Admin RBAC: never your own access)', prdRef: 'Admin RBAC & Audit — Ask for an access change' },
    { kind: 'guard', id: 'pcr-role-changes', require: [{ field: 'toRole', op: 'neqField', other: 'fromRole' }], message: 'The new role must differ from the current role', prdRef: 'PermissionChangeRequest' },
  ],
  prd: ['admin-rbac-audit', 'user-onboarding-and-roles'],
  idPrefix: 'pcr',
}

export const permissionChangeRequests: PermissionChangeRequest[] = [
  { id: 'pcr-001', employeeId: 'emp-004', fromRole: 'VERIFIER', toRole: 'VERIFICATION_LEAD', reason: 'Covering the verification lead role during leave in January.', requestedBy: 'emp-003', approvedBy: '', status: 'PENDING', createdAt: '2026-12-16T06:00:00.000Z', changeType: "ROLE_ADD", subjectUserId: "acc-001", roleId: "rol-guest", permissionId: "", tempEndAt: "2026-11-28T05:30:00.000Z", isAdminLevel: false, decidedBy: "acc-001", decisionReason: "Checked against the ROR and seller documents.", expiresAt: "2026-11-28T05:30:00.000Z", decidedAt: "2026-11-28T05:30:00.000Z" },
]

export const entity: Entity<PermissionChangeRequest> = {
  name: 'permissionChangeRequest',
  rows: permissionChangeRequests,
  spec: permissionChangeRequestSpec,
  rules: [],
  relations: [
    { field: 'employeeId', to: 'employee' },
    { field: 'requestedBy', to: 'employee' },
    { field: 'approvedBy', to: 'employee' },
    { field: 'subjectUserId', to: 'account' },
    { field: 'roleId', to: 'role' },
    { field: 'decidedBy', to: 'account' },
    { field: 'permissionId', to: 'permission' },
  ],
}
