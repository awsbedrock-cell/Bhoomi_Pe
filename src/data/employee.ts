/** Employee — created only by an Admin, signs in with company login (PD-003, PD-009, PD-012, PD-019, PD-021). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import { EMPLOYEE_ROLES } from './role'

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
}

export const employeeMeta: EntityMeta = {
  key: 'employee',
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
  ],
  transitions: [
    { action: 'approve_admin', label: 'Approve as second Admin', from: ['PENDING_ADMIN_APPROVAL'], to: 'ACTIVE', actors: ['ADMIN'], inputs: ['approvedBy'], guards: [{ field: 'approvedBy', op: 'truthy', message: 'Pick the approving Admin' }, { field: 'approvedBy', op: 'neqField', other: 'createdBy', message: 'The approving Admin must be different from the Admin who created the request (PD-012)' }], prdRef: 'PD-012, PD-019' },
    { action: 'approve_agent', label: 'Approve field agent access', from: ['PENDING_APPROVAL'], to: 'ACTIVE', actors: ['ADMIN'], inputs: ['approvedBy'], guards: [{ field: 'approvedBy', op: 'truthy', message: 'Record the approving Admin' }], prdRef: 'User Onboarding FR-008, PD-014 (Admin-approved agent role)' },
    { action: 'reject_agent', label: 'Reject request', from: ['PENDING_APPROVAL'], to: 'REJECTED', actors: ['ADMIN'], tone: 'danger', prdRef: 'User Onboarding FR-008' },
    { action: 'reject_admin', label: 'Reject Admin request', from: ['PENDING_ADMIN_APPROVAL'], to: 'REJECTED', actors: ['ADMIN'], tone: 'danger', prdRef: 'PD-019' },
    { action: 'deactivate', label: 'Deactivate access', from: ['ACTIVE'], to: 'DEACTIVATED', actors: ['ADMIN'], inputs: ['deactivationReason'], guards: [{ field: 'deactivationReason', op: 'minLength', value: 10, message: 'Give a reason of at least 10 characters' }], effects: [
      { kind: 'update', entity: 'complaint', foreignKey: 'ownerId', localKey: 'id', where: [{ field: 'status', op: 'notIn', value: ['CLOSED'] }], values: { ownerId: { field: 'teamLeadId' } } },
      { kind: 'update', entity: 'siteVisit', foreignKey: 'coordinatorUserId', localKey: 'id', where: [{ field: 'status', op: 'notIn', value: ['COMPLETED', 'CANCELLED', 'NO_SHOW'] }], values: { coordinatorUserId: { field: 'teamLeadId' } } },
      { kind: 'update', entity: 'fieldCheckTask', foreignKey: 'assignedTo', localKey: 'id', where: [{ field: 'status', op: 'notIn', value: ['DONE', 'CANCELLED'] }], values: { assignedTo: { field: 'teamLeadId' } } },
      { kind: 'update', entity: 'monitoringFieldTask', foreignKey: 'assignedTo', localKey: 'id', where: [{ field: 'status', op: 'notIn', value: ['DONE', 'COMPLETED', 'CANCELLED'] }], values: { assignedTo: { field: 'teamLeadId' } } },
      { kind: 'create', entity: 'notification', when: [{ field: 'teamLeadId', op: 'truthy' }], values: { recipientRole: { literal: 'ADMIN' }, title: { template: 'Open work of {name} moved to their team lead' }, body: { field: 'deactivationReason' }, link: { literal: '/admin/access' }, read: { literal: false } } },
    ], tone: 'danger', prdRef: 'PD-006 (immediate), PD-021 (open work goes to the team lead)' },
    { action: 'reactivate', label: 'Reactivate', from: ['DEACTIVATED'], to: 'ACTIVE', actors: ['ADMIN'], prdRef: 'Account states' },
  ],
  rules: [
    { kind: 'guard', id: 'emp-internal-email', when: [{ field: 'employeeType', op: 'eq', value: 'INTERNAL' }], require: [{ field: 'companyEmail', op: 'truthy' }], message: 'Internal employees are identified by company email (company login, PD-009)', prdRef: 'PD-009' },
    { kind: 'guard', id: 'emp-external-mobile', when: [{ field: 'employeeType', op: 'eq', value: 'EXTERNAL_FIELD_AGENT' }], require: [{ field: 'mobile', op: 'truthy' }, { field: 'role', op: 'eq', value: 'FIELD_AGENT' }], message: 'External field agents sign in with phone and OTP and can only hold the Field Agent role (PD-014)', prdRef: 'PD-014' },
    { kind: 'set', id: 'emp-admin-needs-approval', when: [{ field: 'role', op: 'eq', value: 'ADMIN' }, { field: 'approvedBy', op: 'falsy' }, { field: 'status', op: 'eq', value: 'ACTIVE' }], set: { status: { literal: 'PENDING_ADMIN_APPROVAL' } }, prdRef: 'PD-012' },
  ],
  prd: ['user-onboarding-and-roles', 'admin-rbac-audit'],
  idPrefix: 'emp',
}

export const employees: Employee[] = [
  { id: 'emp-001', name: 'Vineet Kumar', companyEmail: 'vineet@bhoomipe.in', employeeType: 'INTERNAL', mobile: '', role: 'ADMIN', status: 'ACTIVE', teamLeadId: '', createdBy: 'emp-001', approvedBy: 'emp-002', linkedAccountId: '', company: '', area: '', idProof: '', deactivationReason: '', createdAt: '2026-10-01T04:00:00.000Z' },
  { id: 'emp-002', name: 'Ananya Rath', companyEmail: 'ananya@bhoomipe.in', employeeType: 'INTERNAL', mobile: '', role: 'ADMIN', status: 'ACTIVE', teamLeadId: '', createdBy: 'emp-001', approvedBy: 'emp-001', linkedAccountId: '', company: '', area: '', idProof: '', deactivationReason: '', createdAt: '2026-10-01T04:10:00.000Z' },
  { id: 'emp-003', name: 'Subhash Mishra', companyEmail: 'subhash@bhoomipe.in', employeeType: 'INTERNAL', mobile: '', role: 'VERIFICATION_LEAD', status: 'ACTIVE', teamLeadId: 'emp-001', createdBy: 'emp-001', approvedBy: '', linkedAccountId: '', company: '', area: '', idProof: '', deactivationReason: '', createdAt: '2026-10-03T04:00:00.000Z' },
  { id: 'emp-004', name: 'Kavya Pradhan', companyEmail: 'kavya@bhoomipe.in', employeeType: 'INTERNAL', mobile: '', role: 'VERIFIER', status: 'ACTIVE', teamLeadId: 'emp-003', createdBy: 'emp-001', approvedBy: '', linkedAccountId: '', company: '', area: '', idProof: '', deactivationReason: '', createdAt: '2026-10-03T05:00:00.000Z' },
  { id: 'emp-005', name: 'Rohit Swain', companyEmail: 'rohit@bhoomipe.in', employeeType: 'INTERNAL', mobile: '', role: 'SUPPORT', status: 'ACTIVE', teamLeadId: 'emp-001', createdBy: 'emp-002', approvedBy: '', linkedAccountId: 'acc-005', company: '', area: '', idProof: '', deactivationReason: '', createdAt: '2026-10-04T05:00:00.000Z' },
  { id: 'emp-006', name: 'Meera Biswal', companyEmail: 'meera@bhoomipe.in', employeeType: 'INTERNAL', mobile: '', role: 'BROKER_OPS', status: 'ACTIVE', teamLeadId: 'emp-001', createdBy: 'emp-002', approvedBy: '', linkedAccountId: '', company: '', area: '', idProof: '', deactivationReason: '', createdAt: '2026-10-05T05:00:00.000Z' },
  { id: 'emp-007', name: 'Bikash Rout', companyEmail: '', employeeType: 'EXTERNAL_FIELD_AGENT', mobile: '9348090123', role: 'FIELD_AGENT', status: 'ACTIVE', teamLeadId: 'emp-001', createdBy: 'emp-001', approvedBy: '', linkedAccountId: '', company: 'Utkal Field Services', area: 'Khordha', idProof: 'DL-OD02-2019-0045', deactivationReason: '', createdAt: '2026-10-08T05:00:00.000Z' },
  { id: 'emp-008', name: 'Nisha Senapati', companyEmail: 'nisha@bhoomipe.in', employeeType: 'INTERNAL', mobile: '', role: 'FINANCE', status: 'ACTIVE', teamLeadId: 'emp-001', createdBy: 'emp-001', approvedBy: '', linkedAccountId: '', company: '', area: '', idProof: '', deactivationReason: '', createdAt: '2026-10-08T06:00:00.000Z' },
  { id: 'emp-009', name: 'Arjun Panda', companyEmail: 'arjun@bhoomipe.in', employeeType: 'INTERNAL', mobile: '', role: 'CONTENT_ADMIN', status: 'ACTIVE', teamLeadId: 'emp-001', createdBy: 'emp-002', approvedBy: '', linkedAccountId: '', company: '', area: '', idProof: '', deactivationReason: '', createdAt: '2026-10-09T06:00:00.000Z' },
  { id: 'emp-010', name: 'Sneha Mahapatra', companyEmail: 'sneha@bhoomipe.in', employeeType: 'INTERNAL', mobile: '', role: 'LEGAL_RISK', status: 'ACTIVE', teamLeadId: 'emp-001', createdBy: 'emp-001', approvedBy: '', linkedAccountId: '', company: '', area: '', idProof: '', deactivationReason: '', createdAt: '2026-10-09T07:00:00.000Z' },
  { id: 'emp-011', name: 'Gaurav Tripathy', companyEmail: 'gaurav@bhoomipe.in', employeeType: 'INTERNAL', mobile: '', role: 'LEADERSHIP', status: 'ACTIVE', teamLeadId: '', createdBy: 'emp-001', approvedBy: '', linkedAccountId: '', company: '', area: '', idProof: '', deactivationReason: '', createdAt: '2026-10-10T07:00:00.000Z' },
  { id: 'emp-013', name: 'Prakash Barik', companyEmail: '', employeeType: 'EXTERNAL_FIELD_AGENT', mobile: '7978123456', role: 'FIELD_AGENT', status: 'PENDING_APPROVAL', teamLeadId: '', createdBy: 'emp-013', approvedBy: '', linkedAccountId: '', company: 'Kalinga Survey Partners', area: 'Puri', idProof: 'VOTER-OD-PRI-778812', deactivationReason: '', createdAt: '2026-12-17T08:00:00.000Z' },
  { id: 'emp-012', name: 'Pooja Acharya', companyEmail: 'pooja@bhoomipe.in', employeeType: 'INTERNAL', mobile: '', role: 'ADMIN', status: 'PENDING_ADMIN_APPROVAL', teamLeadId: '', createdBy: 'emp-001', approvedBy: '', linkedAccountId: '', company: '', area: '', idProof: '', deactivationReason: '', createdAt: '2026-12-16T07:00:00.000Z' },
]
