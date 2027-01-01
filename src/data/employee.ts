/** Employee — created only by an Admin, signs in with company login (PD-003, PD-009, PD-012, PD-019, PD-021). */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'
/** The same list as in data/role.ts; a test keeps them equal. Copied because an entity file loads on its own. */
const EMPLOYEE_ROLES = ['ADMIN', 'VERIFICATION_LEAD', 'VERIFIER', 'SUPPORT', 'BROKER_OPS', 'CONTENT_ADMIN', 'FIELD_AGENT', 'FINANCE', 'LEGAL_RISK', 'LEADERSHIP'] as const

export const EMPLOYEE_STATUSES = ['PENDING_ADMIN_APPROVAL', 'PENDING_APPROVAL', 'ACTIVE', 'DEACTIVATED', 'REJECTED'] as const
export const EMPLOYEE_TYPES = ['INTERNAL', 'EXTERNAL_FIELD_AGENT'] as const

export type Employee = {
  id: string
  name: string
  companyEmail: string
  employeeType: (typeof EMPLOYEE_TYPES)[number]
  mobile: string
  role: (typeof EMPLOYEE_ROLES)[number]
  status: (typeof EMPLOYEE_STATUSES)[number]
  teamLeadId: string
  createdBy: string
  approvedBy: string
  linkedAccountId: string
  company: string
  area: string
  idProof: string
  deactivationReason: string
  createdAt: string
  userId: string
  roleId: string
  source: string
  grantedBy: string
  changeRequestId: string
  causedByRef: string
  grantedAt: string
  expiresAt: string
  revokedAt: string
  revokedBy: string
  revokeReason: string
  personalMobile: string
  accessEndsAt: string
}

export const employeeSpec: EntitySpec = {
  name: { label: 'Name', required: true, min: 2, max: 100 },
  companyEmail: { label: 'Company email', type: 'email' },
  employeeType: { label: 'Employee type', required: true, enum: EMPLOYEE_TYPES },
  mobile: { label: 'Mobile', type: 'phone' },
  role: { label: 'Role', required: true, enum: EMPLOYEE_ROLES },
  createdBy: { label: 'Created by', required: true },
  deactivationReason: { label: 'Deactivation reason', max: 500 },
  company: { label: 'Company', max: 120 },
  area: { label: 'Area', max: 120 },
  idProof: { label: 'ID proof reference', max: 60 },
  userId: { label: "User" },
  roleId: { label: "Role" },
  source: { label: "Source" },
  grantedBy: { label: "Granted by" },
  changeRequestId: { label: "Change request" },
  causedByRef: { label: "Caused by ref" },
  grantedAt: { label: "Granted at" },
  expiresAt: { label: "Expires at" },
  revokedAt: { label: "Revoked at" },
  revokedBy: { label: "Revoked by" },
  revokeReason: { label: "Revoke reason" },
  id: { label: 'Id', required: true },
  status: { label: 'Status', enum: EMPLOYEE_STATUSES },
  teamLeadId: { label: 'Team lead' },
  approvedBy: { label: 'Approved by' },
  linkedAccountId: { label: 'Linked account' },
  createdAt: { label: 'Created at', type: 'date' },
  personalMobile: { label: 'Personal mobile' },
  accessEndsAt: { label: 'Access ends', type: 'date' },
}

export const employeeMeta: EntityMeta = {
  key: 'employee',
  table: 'UserRoleAssignment',
  label: 'Employee',
  labelPlural: 'Employees',
  titleField: 'name',
  statusField: 'status',
  spec: employeeSpec,
  fields: [
    { key: 'name', input: 'text' },
    { key: 'employeeType', input: 'select', options: EMPLOYEE_TYPES },
    { key: 'companyEmail', input: 'email' },
    { key: 'mobile', input: 'phone' },
    { key: 'role', input: 'select', options: EMPLOYEE_ROLES },
    { key: 'teamLeadId', input: 'ref', ref: 'employee' },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'createdBy', input: 'ref', ref: 'employee', locked: true },
    { key: 'approvedBy', input: 'ref', ref: 'employee', locked: true },
    { key: 'linkedAccountId', input: 'ref', ref: 'account' },
    { key: 'company', input: 'text' },
    { key: 'area', input: 'text' },
    { key: 'idProof', input: 'text' },
    { key: 'deactivationReason', input: 'textarea', locked: true },
    { key: 'userId', input: 'ref', ref: 'account', locked: true },
    { key: 'roleId', input: 'ref', ref: 'role', locked: true },
    { key: 'source', input: 'text', locked: true },
    { key: 'grantedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'changeRequestId', input: 'ref', ref: 'permissionChangeRequest', locked: true },
    { key: 'causedByRef', input: 'text', locked: true },
    { key: 'grantedAt', input: 'datetime', locked: true },
    { key: 'expiresAt', input: 'datetime', locked: true },
    { key: 'revokedAt', input: 'datetime', locked: true },
    { key: 'revokedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'revokeReason', input: 'textarea', locked: true },
    { key: 'personalMobile', input: 'phone', locked: true, staffOnly: true },
    { key: 'accessEndsAt', input: 'date', locked: true },
  ],
  transitions: [
    { action: 'give_temporary', label: 'Give access until a date', from: ['ACTIVE'], to: { field: 'status' }, actors: ['ADMIN'], inputs: ['accessEndsAt'], guards: [{ field: 'accessEndsAt', op: 'future', message: 'Pick an end date in the future' }], effects: [{ kind: 'create', entity: 'notification', values: { recipientRole: { literal: 'ADMIN' }, title: { template: '{name} has access until a set date' }, body: { template: 'Ends {accessEndsAt}' }, link: { template: '/admin/employees/{id}' }, read: { literal: false } } }], prdRef: 'Access Control TR-013' },
    { action: 'approve_admin', label: 'Approve as second Admin', from: ['PENDING_ADMIN_APPROVAL'], to: 'ACTIVE', actors: ['ADMIN'], guards: [{ field: 'createdBy', op: 'neqField', other: '_actorId', message: 'Another Admin must approve, not the one who asked' }], prdRef: 'PD-012, PD-019', set: { approvedBy: { field: '_actorId' } } },
    { action: 'approve_agent', label: 'Approve field agent access', from: ['PENDING_APPROVAL'], to: 'ACTIVE', actors: ['ADMIN'], prdRef: 'User Onboarding FR-008, PD-014 (Admin-approved agent role)', set: { approvedBy: { field: '_actorId' } } },
    { action: 'reject_agent', label: 'Reject request', from: ['PENDING_APPROVAL'], to: 'REJECTED', actors: ['ADMIN'], tone: 'danger', prdRef: 'User Onboarding FR-008' },
    { action: 'reject_admin', label: 'Reject Admin request', from: ['PENDING_ADMIN_APPROVAL'], to: 'REJECTED', actors: ['ADMIN'], tone: 'danger', prdRef: 'PD-019' },
    { action: 'deactivate', label: 'Deactivate access', from: ['ACTIVE'], to: 'DEACTIVATED', actors: ['ADMIN'], inputs: ['deactivationReason'], guards: [{ field: 'deactivationReason', op: 'minLength', value: 10, message: 'Give a reason of at least 10 characters' }], effects: [
      { kind: 'update', entity: 'complaint', foreignKey: 'ownerId', localKey: 'id', where: [{ field: 'status', op: 'notIn', value: ['CLOSED'] }], values: { ownerId: { field: 'teamLeadId' } } },
      { kind: 'update', entity: 'siteVisit', foreignKey: 'coordinatorUserId', localKey: 'id', where: [{ field: 'status', op: 'notIn', value: ['COMPLETED', 'CANCELLED', 'NO_SHOW'] }], values: { coordinatorUserId: { field: 'teamLeadId' } } },
      { kind: 'update', entity: 'fieldCheckTask', foreignKey: 'assignedTo', localKey: 'id', where: [{ field: 'status', op: 'notIn', value: ['DONE', 'CANCELLED'] }], values: { assignedTo: { field: 'teamLeadId' } } },
      { kind: 'update', entity: 'monitoringFieldTask', foreignKey: 'assignedTo', localKey: 'id', where: [{ field: 'status', op: 'notIn', value: ['DONE', 'COMPLETED', 'CANCELLED'] }], values: { assignedTo: { field: 'teamLeadId' } } },
      { kind: 'create', entity: 'notification', when: [{ field: 'teamLeadId', op: 'truthy' }], values: { recipientRole: { literal: 'ADMIN' }, title: { template: 'Open work of {name} moved to their team lead' }, body: { field: 'deactivationReason' }, link: { literal: '/admin/access' }, read: { literal: false } } },
    ], tone: 'danger', prdRef: 'PD-006 (immediate), PD-021 (open work goes to the team lead)', related: [{ entity: 'employee', foreignKey: 'role', localKey: 'role', excludeSelf: true, where: [{ field: 'status', op: 'eq', value: 'ACTIVE' }], expect: 'some', when: [{ field: 'role', op: 'eq', value: 'ADMIN' }], message: 'This is the last active Admin. Add another Admin first.' }], set: { revokedAt: { now: true }, revokedBy: { field: '_actorId' }, revokeReason: { field: 'deactivationReason' } } },
    { action: 'reactivate', label: 'Reactivate', from: ['DEACTIVATED'], to: 'ACTIVE', actors: ['ADMIN'], prdRef: 'Account states' },
  ],
  rules: [
  ],
  prd: ['user-onboarding-and-roles', 'admin-rbac-audit'],
  idPrefix: 'emp',
}

export const employees: Employee[] = [
  { id: 'emp-001', name: 'Vineet Kumar', companyEmail: 'vineet@bhoomipe.in', employeeType: 'INTERNAL', mobile: '', role: 'ADMIN', status: 'ACTIVE', teamLeadId: '', createdBy: 'emp-001', approvedBy: 'emp-002', linkedAccountId: '', company: '', area: '', idProof: '', deactivationReason: '', createdAt: '2026-10-01T04:00:00.000Z', userId: "acc-001", roleId: "rol-admin", source: "ADMIN_GRANT", grantedBy: "acc-001", changeRequestId: "pcr-001", causedByRef: "emp-001-ref", grantedAt: "2026-11-28T05:30:00.000Z", expiresAt: "2026-11-28T05:30:00.000Z", revokedAt: "2026-11-28T05:30:00.000Z", revokedBy: "acc-001", revokeReason: "Checked against the ROR and seller documents.", personalMobile: '9437012399', accessEndsAt: '' },
  { id: 'emp-002', name: 'Ananya Rath', companyEmail: 'ananya@bhoomipe.in', employeeType: 'INTERNAL', mobile: '', role: 'ADMIN', status: 'ACTIVE', teamLeadId: '', createdBy: 'emp-001', approvedBy: 'emp-001', linkedAccountId: '', company: '', area: '', idProof: '', deactivationReason: '', createdAt: '2026-10-01T04:10:00.000Z', userId: "acc-002", roleId: "rol-admin", source: "JOURNEY_DERIVED", grantedBy: "acc-002", changeRequestId: "pcr-001", causedByRef: "emp-002-ref", grantedAt: "2026-12-04T09:15:00.000Z", expiresAt: "2026-12-04T09:15:00.000Z", revokedAt: "2026-12-04T09:15:00.000Z", revokedBy: "acc-002", revokeReason: "Duplicate of an earlier entry; merged.", personalMobile: '9437012399', accessEndsAt: '' },
  { id: 'emp-003', name: 'Subhash Mishra', companyEmail: 'subhash@bhoomipe.in', employeeType: 'INTERNAL', mobile: '', role: 'VERIFICATION_LEAD', status: 'ACTIVE', teamLeadId: 'emp-001', createdBy: 'emp-001', approvedBy: '', linkedAccountId: '', company: '', area: '', idProof: '', deactivationReason: '', createdAt: '2026-10-03T04:00:00.000Z', userId: "acc-003", roleId: "rol-vlead", source: "SYSTEM_SEED", grantedBy: "acc-003", changeRequestId: "pcr-001", causedByRef: "emp-003-ref", grantedAt: "2026-12-11T11:40:00.000Z", expiresAt: "", revokedAt: "", revokedBy: "acc-003", revokeReason: "Customer asked by phone; recorded by support.", personalMobile: '9437012399', accessEndsAt: '' },
  { id: 'emp-004', name: 'Kavya Pradhan', companyEmail: 'kavya@bhoomipe.in', employeeType: 'INTERNAL', mobile: '', role: 'VERIFIER', status: 'ACTIVE', teamLeadId: 'emp-003', createdBy: 'emp-001', approvedBy: '', linkedAccountId: '', company: '', area: '', idProof: '', deactivationReason: '', createdAt: '2026-10-03T05:00:00.000Z', userId: "acc-004", roleId: "rol-verifier", source: "ADMIN_GRANT", grantedBy: "acc-004", changeRequestId: "pcr-001", causedByRef: "emp-004-ref", grantedAt: "2026-12-16T07:05:00.000Z", expiresAt: "2026-12-16T07:05:00.000Z", revokedAt: "2026-12-16T07:05:00.000Z", revokedBy: "acc-004", revokeReason: "Documents did not match the listing details.", personalMobile: '9437012399', accessEndsAt: '' },
  { id: 'emp-005', name: 'Rohit Swain', companyEmail: 'rohit@bhoomipe.in', employeeType: 'INTERNAL', mobile: '', role: 'SUPPORT', status: 'ACTIVE', teamLeadId: 'emp-001', createdBy: 'emp-002', approvedBy: '', linkedAccountId: 'acc-005', company: '', area: '', idProof: '', deactivationReason: '', createdAt: '2026-10-04T05:00:00.000Z', userId: "acc-005", roleId: "rol-support", source: "JOURNEY_DERIVED", grantedBy: "acc-005", changeRequestId: "pcr-001", causedByRef: "emp-005-ref", grantedAt: "2026-11-28T05:30:00.000Z", expiresAt: "2026-11-28T05:30:00.000Z", revokedAt: "2026-11-28T05:30:00.000Z", revokedBy: "acc-005", revokeReason: "Checked against the ROR and seller documents.", personalMobile: '9437012399', accessEndsAt: '' },
  { id: 'emp-006', name: 'Meera Biswal', companyEmail: 'meera@bhoomipe.in', employeeType: 'INTERNAL', mobile: '', role: 'BROKER_OPS', status: 'ACTIVE', teamLeadId: 'emp-001', createdBy: 'emp-002', approvedBy: '', linkedAccountId: '', company: '', area: '', idProof: '', deactivationReason: '', createdAt: '2026-10-05T05:00:00.000Z', userId: "acc-006", roleId: "rol-bops", source: "SYSTEM_SEED", grantedBy: "acc-006", changeRequestId: "pcr-001", causedByRef: "emp-006-ref", grantedAt: "2026-12-04T09:15:00.000Z", expiresAt: "2026-12-04T09:15:00.000Z", revokedAt: "2026-12-04T09:15:00.000Z", revokedBy: "acc-006", revokeReason: "Duplicate of an earlier entry; merged.", personalMobile: '9437012399', accessEndsAt: '' },
  { id: 'emp-007', name: 'Bikash Rout', companyEmail: '', employeeType: 'EXTERNAL_FIELD_AGENT', mobile: '9348090123', role: 'FIELD_AGENT', status: 'ACTIVE', teamLeadId: 'emp-001', createdBy: 'emp-001', approvedBy: '', linkedAccountId: '', company: 'Utkal Field Services', area: 'Khordha', idProof: 'DL-OD02-2019-0045', deactivationReason: '', createdAt: '2026-10-08T05:00:00.000Z', userId: "acc-007", roleId: "rol-field", source: "ADMIN_GRANT", grantedBy: "acc-007", changeRequestId: "pcr-001", causedByRef: "emp-007-ref", grantedAt: "2026-12-11T11:40:00.000Z", expiresAt: "2026-12-11T11:40:00.000Z", revokedAt: "2026-12-11T11:40:00.000Z", revokedBy: "acc-007", revokeReason: "Customer asked by phone; recorded by support.", personalMobile: '9437012399', accessEndsAt: '' },
  { id: 'emp-008', name: 'Nisha Senapati', companyEmail: 'nisha@bhoomipe.in', employeeType: 'INTERNAL', mobile: '', role: 'FINANCE', status: 'ACTIVE', teamLeadId: 'emp-001', createdBy: 'emp-001', approvedBy: '', linkedAccountId: '', company: '', area: '', idProof: '', deactivationReason: '', createdAt: '2026-10-08T06:00:00.000Z', userId: "acc-008", roleId: "rol-finance", source: "JOURNEY_DERIVED", grantedBy: "acc-008", changeRequestId: "pcr-001", causedByRef: "emp-008-ref", grantedAt: "2026-12-16T07:05:00.000Z", expiresAt: "2026-12-16T07:05:00.000Z", revokedAt: "2026-12-16T07:05:00.000Z", revokedBy: "acc-008", revokeReason: "Documents did not match the listing details.", personalMobile: '9437012399', accessEndsAt: '' },
  { id: 'emp-009', name: 'Arjun Panda', companyEmail: 'arjun@bhoomipe.in', employeeType: 'INTERNAL', mobile: '', role: 'CONTENT_ADMIN', status: 'ACTIVE', teamLeadId: 'emp-001', createdBy: 'emp-002', approvedBy: '', linkedAccountId: '', company: '', area: '', idProof: '', deactivationReason: '', createdAt: '2026-10-09T06:00:00.000Z', userId: "acc-009", roleId: "rol-content", source: "SYSTEM_SEED", grantedBy: "acc-009", changeRequestId: "pcr-001", causedByRef: "emp-009-ref", grantedAt: "2026-11-28T05:30:00.000Z", expiresAt: "2026-11-28T05:30:00.000Z", revokedAt: "2026-11-28T05:30:00.000Z", revokedBy: "acc-009", revokeReason: "Checked against the ROR and seller documents.", personalMobile: '9437012399', accessEndsAt: '' },
  { id: 'emp-010', name: 'Sneha Mahapatra', companyEmail: 'sneha@bhoomipe.in', employeeType: 'INTERNAL', mobile: '', role: 'LEGAL_RISK', status: 'ACTIVE', teamLeadId: 'emp-001', createdBy: 'emp-001', approvedBy: '', linkedAccountId: '', company: '', area: '', idProof: '', deactivationReason: '', createdAt: '2026-10-09T07:00:00.000Z', userId: "acc-010", roleId: "rol-legal", source: "ADMIN_GRANT", grantedBy: "acc-010", changeRequestId: "pcr-001", causedByRef: "emp-010-ref", grantedAt: "2026-12-04T09:15:00.000Z", expiresAt: "2026-12-04T09:15:00.000Z", revokedAt: "2026-12-04T09:15:00.000Z", revokedBy: "acc-010", revokeReason: "Duplicate of an earlier entry; merged.", personalMobile: '9437012399', accessEndsAt: '' },
  { id: 'emp-011', name: 'Gaurav Tripathy', companyEmail: 'gaurav@bhoomipe.in', employeeType: 'INTERNAL', mobile: '', role: 'LEADERSHIP', status: 'ACTIVE', teamLeadId: '', createdBy: 'emp-001', approvedBy: '', linkedAccountId: '', company: '', area: '', idProof: '', deactivationReason: '', createdAt: '2026-10-10T07:00:00.000Z', userId: "acc-011", roleId: "rol-leadership", source: "JOURNEY_DERIVED", grantedBy: "acc-011", changeRequestId: "pcr-001", causedByRef: "emp-011-ref", grantedAt: "2026-12-11T11:40:00.000Z", expiresAt: "2026-12-11T11:40:00.000Z", revokedAt: "2026-12-11T11:40:00.000Z", revokedBy: "acc-011", revokeReason: "Customer asked by phone; recorded by support.", personalMobile: '9437012399', accessEndsAt: '' },
  { id: 'emp-013', name: 'Prakash Barik', companyEmail: '', employeeType: 'EXTERNAL_FIELD_AGENT', mobile: '7978123456', role: 'FIELD_AGENT', status: 'PENDING_APPROVAL', teamLeadId: '', createdBy: 'emp-013', approvedBy: '', linkedAccountId: '', company: 'Kalinga Survey Partners', area: 'Puri', idProof: 'VOTER-OD-PRI-778812', deactivationReason: '', createdAt: '2026-12-17T08:00:00.000Z', userId: "acc-012", roleId: "rol-field", source: "SYSTEM_SEED", grantedBy: "acc-012", changeRequestId: "pcr-001", causedByRef: "emp-013-ref", grantedAt: "2026-12-16T07:05:00.000Z", expiresAt: "2026-12-16T07:05:00.000Z", revokedAt: "2026-12-16T07:05:00.000Z", revokedBy: "acc-012", revokeReason: "Documents did not match the listing details.", personalMobile: '', accessEndsAt: '' },
  { id: 'emp-012', name: 'Pooja Acharya', companyEmail: 'pooja@bhoomipe.in', employeeType: 'INTERNAL', mobile: '', role: 'ADMIN', status: 'PENDING_ADMIN_APPROVAL', teamLeadId: '', createdBy: 'emp-001', approvedBy: '', linkedAccountId: '', company: '', area: '', idProof: '', deactivationReason: '', createdAt: '2026-12-16T07:00:00.000Z', userId: "acc-013", roleId: "rol-admin", source: "ADMIN_GRANT", grantedBy: "acc-013", changeRequestId: "pcr-001", causedByRef: "emp-012-ref", grantedAt: "2026-11-28T05:30:00.000Z", expiresAt: "2026-11-28T05:30:00.000Z", revokedAt: "2026-11-28T05:30:00.000Z", revokedBy: "acc-013", revokeReason: "Checked against the ROR and seller documents.", personalMobile: '9437012399', accessEndsAt: '' },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in employeeMeta.rules. */
export const employeeRules: BusinessRule[] = [
  {
    id: 'emp-internal-email',
    type: 'guard',
    entity: 'employee',
    description: 'PD-009',
    priority: 100,
    when: { any: [{ not: { field: 'employeeType', op: 'eq', value: 'INTERNAL' } }, { field: 'companyEmail', op: 'notEmpty' }] },
    field: 'companyEmail',
    message: 'Internal employees are identified by company email (company login, PD-009)',
    tests: [
      { input: { employeeType: 'INTERNAL', companyEmail: '' }, expectErrors: ['companyEmail'] },
      { input: { employeeType: 'INTERNAL', companyEmail: 'x' } },
    ],
  },
  {
    id: 'emp-external-mobile',
    type: 'guard',
    entity: 'employee',
    description: 'PD-014',
    priority: 100,
    when: { any: [{ not: { field: 'employeeType', op: 'eq', value: 'EXTERNAL_FIELD_AGENT' } }, { all: [{ field: 'mobile', op: 'notEmpty' }, { field: 'role', op: 'eq', value: 'FIELD_AGENT' }] }] },
    field: 'mobile',
    message: 'External field agents sign in with phone and OTP and can only hold the Field Agent role (PD-014)',
    tests: [
      { input: { employeeType: 'EXTERNAL_FIELD_AGENT', mobile: '', role: 'FIELD_AGENT' }, expectErrors: ['mobile'] },
      { input: { employeeType: 'EXTERNAL_FIELD_AGENT', mobile: 'x', role: 'FIELD_AGENT' } },
    ],
  },
  {
    id: 'emp-admin-needs-approval',
    type: 'set',
    entity: 'employee',
    description: 'PD-012',
    priority: 10,
    when: { all: [{ field: 'role', op: 'eq', value: 'ADMIN' }, { field: 'approvedBy', op: 'empty' }, { field: 'status', op: 'eq', value: 'ACTIVE' }] },
    field: 'status',
    value: 'PENDING_ADMIN_APPROVAL',
    tests: [
      { input: { role: 'ADMIN', approvedBy: '', status: 'ACTIVE' }, expectPatch: { status: 'PENDING_ADMIN_APPROVAL' } },
    ],
  },
]

export const entity: Entity<Employee> = {
  name: 'employee',
  rows: employees,
  spec: employeeSpec,
  rules: employeeRules,
  relations: [
    { field: 'teamLeadId', to: 'employee' },
    { field: 'createdBy', to: 'employee' },
    { field: 'approvedBy', to: 'employee' },
    { field: 'linkedAccountId', to: 'account' },
    { field: 'userId', to: 'account' },
    { field: 'roleId', to: 'role' },
    { field: 'grantedBy', to: 'account' },
    { field: 'changeRequestId', to: 'permissionChangeRequest' },
    { field: 'revokedBy', to: 'account' },
  ],
}
