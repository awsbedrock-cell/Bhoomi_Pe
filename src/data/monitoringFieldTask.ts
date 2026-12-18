/** MonitoringFieldTask — a scheduled field visit for a monitored property, with an owner (Remote Monitoring FR-004; Monitoring Reports FR-004). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

export const MFT_STATUSES = ['SCHEDULED', 'ASSIGNED', 'SUBMITTED', 'CANCELLED'] as const
export const MFT_KINDS = ['ROUTINE', 'SETUP_WALK', 'RECHECK'] as const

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
}

export const monitoringFieldTaskSpec: EntitySpec = {
  subscriptionId: { label: 'Subscription', required: true },
  listingId: { label: 'Property', required: true },
  kind: { label: 'Visit type', required: true, enum: MFT_KINDS },
  dueDate: { label: 'Due date', required: true, type: 'date' },
}

export const monitoringFieldTaskMeta: EntityMeta = {
  key: 'monitoringFieldTask',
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
    { key: 'assignedTo', input: 'ref', ref: 'employee' },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'requestedByOwner', input: 'checkbox', locked: true },
  ],
  transitions: [
    { action: 'assign', label: 'Assign field agent', from: ['SCHEDULED'], to: 'ASSIGNED', actors: ['ADMIN'], inputs: ['assignedTo'], guards: [{ field: 'assignedTo', op: 'truthy', message: 'Pick a field agent' }], prdRef: 'Remote Monitoring FR-004' },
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
  { id: 'mft-001', subscriptionId: 'mon-001', listingId: 'lst-001', kind: 'SETUP_WALK', dueDate: '2026-11-16', assignedTo: 'emp-007', status: 'SUBMITTED', requestedByOwner: false, createdAt: '2026-11-15T06:00:00.000Z' },
  { id: 'mft-002', subscriptionId: 'mon-001', listingId: 'lst-001', kind: 'ROUTINE', dueDate: '2026-12-15', assignedTo: 'emp-007', status: 'SUBMITTED', requestedByOwner: false, createdAt: '2026-11-16T06:00:00.000Z' },
  { id: 'mft-003', subscriptionId: 'mon-001', listingId: 'lst-001', kind: 'ROUTINE', dueDate: '2026-12-10', assignedTo: '', status: 'SCHEDULED', requestedByOwner: false, createdAt: '2026-11-16T06:00:00.000Z' },
]
