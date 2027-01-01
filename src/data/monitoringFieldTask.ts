/** MonitoringFieldTask — a scheduled field visit for a monitored property, with an owner (Remote Monitoring FR-004; Monitoring Reports FR-004). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const MFT_STATUSES = ['SCHEDULED', 'ASSIGNED', 'SUBMITTED', 'CANCELLED'] as const
export const MFT_KINDS = ['ROUTINE', 'SETUP_WALK', 'RECHECK', 'SITE_CHECK'] as const

export type MonitoringFieldTask = {
  id: string
  subscriptionId: string
  listingId: string
  kind: (typeof MFT_KINDS)[number]
  dueDate: string
  assignedTo: string
  status: (typeof MFT_STATUSES)[number]
  requestedByOwner: boolean
  createdAt: string
  taskType: string
  assigneeId: string
  recheckRequestId: string
  alertId: string
  sameAgentOverrideReason: string
  createdBy: string
  outcome: string
}

export const monitoringFieldTaskSpec: EntitySpec = {
  subscriptionId: { label: 'Subscription', required: true },
  listingId: { label: 'Property', required: true },
  kind: { label: 'Visit type', required: true, enum: MFT_KINDS },
  dueDate: { label: 'Due date', required: true, type: 'date' },
  taskType: { label: "Task type" },
  assigneeId: { label: "Assignee" },
  recheckRequestId: { label: "Recheck request" },
  alertId: { label: "Alert" },
  sameAgentOverrideReason: { label: "Same agent override reason" },
  createdBy: { label: "Created by" },
  id: { label: 'Id', required: true },
  assignedTo: { label: 'Assigned to' },
  status: { label: 'Status', enum: MFT_STATUSES },
  requestedByOwner: { label: 'Requested by owner' },
  createdAt: { label: 'Created at', type: 'date' },
  outcome: { label: 'Outcome', enum: ['DONE', 'NOT_VISITED', 'ACCESS_ISSUE', 'CROSSES', 'NO_CROSSING', 'UNCLEAR'] },
}

export const monitoringFieldTaskMeta: EntityMeta = {
  key: 'monitoringFieldTask',
  table: 'MonitoringFieldTask',
  label: 'Monitoring visit',
  labelPlural: 'Monitoring visits',
  titleField: 'dueDate',
  statusField: 'status',
  spec: monitoringFieldTaskSpec,
  fields: [
    { key: 'subscriptionId', input: 'ref', ref: 'monitoringSubscription' },
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'kind', input: 'select', options: MFT_KINDS },
    { key: 'dueDate', input: 'date' },
    { key: 'assignedTo', input: 'ref', ref: 'employee', refFilter: { role: 'FIELD_AGENT', status: 'ACTIVE' } },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'requestedByOwner', input: 'checkbox', locked: true },
    { key: 'taskType', input: 'text', locked: true },
    { key: 'assigneeId', input: 'ref', ref: 'account', locked: true },
    { key: 'recheckRequestId', input: 'ref', ref: 'documentAccessRequest', locked: true },
    { key: 'alertId', input: 'text', locked: true },
    { key: 'sameAgentOverrideReason', input: 'textarea', locked: true },
    { key: 'createdBy', input: 'ref', ref: 'employee', locked: true },
    { key: 'outcome', input: 'select', options: ['DONE', 'NOT_VISITED', 'ACCESS_ISSUE', 'CROSSES', 'NO_CROSSING', 'UNCLEAR'], locked: true },
  ],
  transitions: [
    { action: 'assign', label: 'Assign field agent', from: ['SCHEDULED'], to: 'ASSIGNED', actors: ['ADMIN'], inputs: ['assignedTo', 'sameAgentOverrideReason'], guards: [{ field: 'assignedTo', op: 'truthy', message: 'Pick a field agent' }], prdRef: 'Remote Monitoring FR-004' },
    { action: 'submit', label: 'Report submitted', from: ['ASSIGNED'], to: 'SUBMITTED', actors: ['FIELD_AGENT', 'ADMIN'], prdRef: 'Remote Monitoring FR-005' },
    { action: 'cancel', label: 'Cancel', from: ['SCHEDULED', 'ASSIGNED'], to: 'CANCELLED', actors: ['ADMIN'], tone: 'danger', prdRef: 'MonitoringFieldTask.status' },
  ],
  rules: [
    { kind: 'compute', id: 'mft-delayed', field: 'timeliness', label: 'Timeliness', cases: [{ when: [{ field: 'status', op: 'in', value: ['SCHEDULED', 'ASSIGNED'] }, { field: 'dueDate', op: 'past' }], value: { literal: 'Delayed' } }], otherwise: { literal: 'On time' }, prdRef: 'Monitoring Reports FR-004 (overdue shown as Delayed)' },
  ],
  prd: ['admin-remote-monitoring-ops', 'buyer-monitoring-reports'],
  idPrefix: 'mft',
}

export const monitoringFieldTasks: MonitoringFieldTask[] = [
  { id: 'mft-001', subscriptionId: 'mon-001', listingId: 'lst-001', kind: 'SETUP_WALK', dueDate: '2026-11-16', assignedTo: 'emp-007', status: 'SUBMITTED', requestedByOwner: false, createdAt: '2026-11-15T06:00:00.000Z', taskType: "SETUP_WALK", assigneeId: "acc-001", recheckRequestId: "dar-001", alertId: "", sameAgentOverrideReason: "Checked against the ROR and seller documents.", createdBy: "emp-001", outcome: '' },
  { id: 'mft-002', subscriptionId: 'mon-001', listingId: 'lst-001', kind: 'ROUTINE', dueDate: '2026-12-15', assignedTo: 'emp-007', status: 'SUBMITTED', requestedByOwner: false, createdAt: '2026-11-16T06:00:00.000Z', taskType: "ROUTINE_VISIT", assigneeId: "acc-002", recheckRequestId: "dar-002", alertId: "", sameAgentOverrideReason: "Duplicate of an earlier entry; merged.", createdBy: "emp-002", outcome: '' },
  { id: 'mft-003', subscriptionId: 'mon-001', listingId: 'lst-001', kind: 'ROUTINE', dueDate: '2026-12-10', assignedTo: 'emp-007', status: 'ASSIGNED', requestedByOwner: false, createdAt: '2026-11-16T06:00:00.000Z', taskType: "RECHECK", assigneeId: "acc-003", recheckRequestId: "dar-003", alertId: "", sameAgentOverrideReason: "Customer asked by phone; recorded by support.", createdBy: "emp-003", outcome: '' },
]

export const entity: Entity<MonitoringFieldTask> = {
  name: 'monitoringFieldTask',
  rows: monitoringFieldTasks,
  spec: monitoringFieldTaskSpec,
  rules: [],
  relations: [
    { field: 'subscriptionId', to: 'monitoringSubscription' },
    { field: 'listingId', to: 'listing' },
    { field: 'assignedTo', to: 'employee' },
    { field: 'assigneeId', to: 'account' },
    { field: 'recheckRequestId', to: 'documentAccessRequest' },
    { field: 'createdBy', to: 'employee' },
    { field: 'alertId', to: 'encroachmentAlert' },
  ],
}
