/** FieldCheckTask — a verifier asks field ops to check a boundary on the ground (Boundary Validation FR-004, FR-006). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const FIELD_CHECK_STATUSES = ['OPEN', 'ASSIGNED', 'DONE', 'CANCELLED'] as const
export const FIELD_CHECK_REASONS = ['RAISE_CONFIDENCE', 'DOCUMENT_MAP_UNCLEAR', 'OVERLAP_SUSPECTED', 'MEDIA_GEO_MISMATCH'] as const

export type FieldCheckTask = {
  id: string
  listingId: string
  reason: (typeof FIELD_CHECK_REASONS)[number]
  status: (typeof FIELD_CHECK_STATUSES)[number]
  assignedTo: string
  outcome: 'MATCHES' | 'CROSSES' | 'INCONCLUSIVE' | ''
  note: string
  createdAt: string
  createdBy: string
  priority: string
}

export const fieldCheckTaskSpec: EntitySpec = {
  listingId: { label: 'Listing', required: true },
  reason: { label: 'Reason', required: true, enum: FIELD_CHECK_REASONS },
  note: { label: 'Note', max: 1000 },
  createdBy: { label: "Created by" },
  priority: { label: "Priority" },
  id: { label: 'Id', required: true },
  status: { label: 'Status', enum: FIELD_CHECK_STATUSES },
  assignedTo: { label: 'Assigned to' },
  outcome: { label: 'Outcome' },
  createdAt: { label: 'Created at', type: 'date' },
}

export const fieldCheckTaskMeta: EntityMeta = {
  key: 'fieldCheckTask',
  table: 'FieldCheckTask',
  label: 'Field check task',
  labelPlural: 'Field check tasks',
  titleField: 'listingId',
  statusField: 'status',
  spec: fieldCheckTaskSpec,
  fields: [
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'reason', input: 'select', options: FIELD_CHECK_REASONS },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'assignedTo', input: 'ref', ref: 'employee' },
    { key: 'outcome', input: 'select', options: ['MATCHES', 'CROSSES', 'INCONCLUSIVE'], locked: true },
    { key: 'note', input: 'textarea' },
    { key: 'createdBy', input: 'ref', ref: 'employee', locked: true },
    { key: 'priority', input: 'text', locked: true },
  ],
  transitions: [
    { action: 'assign', label: 'Assign to field team', from: ['OPEN'], to: 'ASSIGNED', actors: ['ADMIN', 'VERIFIER', 'VERIFICATION_LEAD'], inputs: ['assignedTo'], guards: [{ field: 'assignedTo', op: 'truthy', message: 'Pick a field agent' }], prdRef: 'Boundary Validation FR-004' },
    { action: 'complete', label: 'Record field check result', from: ['ASSIGNED'], to: 'DONE', actors: ['FIELD_AGENT', 'ADMIN'], inputs: ['outcome', 'note'], guards: [{ field: 'outcome', op: 'truthy', message: 'Record what the field team found' }], prdRef: 'FieldReport.site_check_outcome' },
    { action: 'cancel', label: 'Cancel', from: ['OPEN', 'ASSIGNED'], to: 'CANCELLED', actors: ['ADMIN', 'VERIFICATION_LEAD'], tone: 'danger', prdRef: 'Boundary Validation' },
  ],
  rules: [],
  prd: ['admin-boundary-validation'],
  idPrefix: 'fct',
}

export const fieldCheckTasks: FieldCheckTask[] = [
  { id: 'fct-001', listingId: 'lst-004', reason: 'RAISE_CONFIDENCE', status: 'ASSIGNED', assignedTo: 'emp-007', outcome: '', note: 'Only a GPS pin so far — walk the frontage.', createdAt: '2026-12-02T06:00:00.000Z', createdBy: "emp-001", priority: "NORMAL" },
  { id: 'fct-002', listingId: 'lst-005', reason: 'OVERLAP_SUSPECTED', status: 'OPEN', assignedTo: '', outcome: '', note: 'Owner sketch overlaps the neighbouring khata.', createdAt: '2026-12-11T06:00:00.000Z', createdBy: "emp-002", priority: "URGENT" },
]

export const entity: Entity<FieldCheckTask> = {
  name: 'fieldCheckTask',
  rows: fieldCheckTasks,
  spec: fieldCheckTaskSpec,
  rules: [],
  relations: [
    { field: 'listingId', to: 'listing' },
    { field: 'assignedTo', to: 'employee' },
    { field: 'createdBy', to: 'employee' },
  ],
}
