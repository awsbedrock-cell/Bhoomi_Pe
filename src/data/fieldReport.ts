/** FieldReport — geo-tagged field visit; an Admin reviews it before the owner sees it (Remote Monitoring Operations; Post-Purchase Monitoring Reports). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

export const REPORT_KINDS = ['ROUTINE', 'SETUP_WALK', 'RECHECK', 'SITE_CHECK'] as const
export const STATUS_FLAGS = ['OK', 'NEEDS_ATTENTION', 'ACCESS_ISSUE', 'BOUNDARY_UNCLEAR', 'ENCROACHMENT_SUSPECTED', 'NOT_VISITED'] as const
export const ADMIN_REVIEW_STATUSES = ['PENDING', 'APPROVED', 'REJECTED'] as const
export const GEO_CHECKS = ['WITHIN_TOLERANCE', 'OUTSIDE_TOLERANCE', 'UNKNOWN'] as const

export type FieldReport = {
  id: string
  listingId: string
  subscriptionId: string
  reportKind: (typeof REPORT_KINDS)[number]
  reportedBy: string
  visitDate: string
  statusFlags: (typeof STATUS_FLAGS)[number][]
  geoCheck: (typeof GEO_CHECKS)[number]
  fieldNotes: string
  summary: string
  adminStatus: (typeof ADMIN_REVIEW_STATUSES)[number]
  reviewedBy: string
  rejectReason: string
  submittedAt: string
  mediaRetainUntil: string
}

export const fieldReportSpec: EntitySpec = {
  listingId: { label: 'Property', required: true },
  subscriptionId: { label: 'Subscription', required: true },
  reportKind: { label: 'Report kind', required: true, enum: REPORT_KINDS },
  visitDate: { label: 'Visit date', required: true, type: 'date' },
  fieldNotes: { label: 'Field notes', max: 4000 },
  summary: { label: 'Owner summary', max: 1000 },
  rejectReason: { label: 'Reject reason', max: 500 },
}

export const fieldReportMeta: EntityMeta = {
  key: 'fieldReport',
  label: 'Field report',
  labelPlural: 'Field reports',
  titleField: 'visitDate',
  statusField: 'adminStatus',
  spec: fieldReportSpec,
  fields: [
    { key: 'mediaRetainUntil', input: 'date', locked: true, staffOnly: true },
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'subscriptionId', input: 'ref', ref: 'monitoringSubscription' },
    { key: 'reportKind', input: 'select', options: REPORT_KINDS },
    { key: 'reportedBy', input: 'ref', ref: 'employee' },
    { key: 'visitDate', input: 'date' },
    { key: 'statusFlags', input: 'multiselect', options: STATUS_FLAGS },
    { key: 'geoCheck', input: 'select', options: GEO_CHECKS },
    { key: 'fieldNotes', input: 'textarea', staffOnly: true },
    { key: 'summary', input: 'textarea' },
    { key: 'adminStatus', input: 'readonly', locked: true },
    { key: 'reviewedBy', input: 'ref', ref: 'employee', locked: true },
    { key: 'rejectReason', input: 'textarea', staffOnly: true, locked: true },
  ],
  transitions: [
    { action: 'approve', label: 'Approve for owner', from: ['PENDING'], to: 'APPROVED', actors: ['ADMIN'], inputs: ['summary'], guards: [{ field: 'summary', op: 'minLength', value: 20, message: 'Write the owner summary (20 to 1000 characters)' }], tone: 'primary', prdRef: 'Alerts always get a human review before reaching the owner' },
    { action: 'reject', label: 'Reject', from: ['PENDING'], to: 'REJECTED', actors: ['ADMIN'], inputs: ['rejectReason'], guards: [{ field: 'rejectReason', op: 'minLength', value: 5, message: 'Give a reason' }], tone: 'danger', prdRef: 'FieldReport.admin_status' },
  ],
  rules: [
    { kind: 'set', id: 'fr-retention', when: [{ field: 'visitDate', op: 'truthy' }], set: { mediaRetainUntil: { daysAfter: 'visitDate', days: 1095 } }, prdRef: 'Remote Monitoring PD-005 — report media kept 3 years from the report date, even if the plan ends sooner' },
    { kind: 'compute', id: 'fr-owner-visible', field: 'ownerVisible', label: 'Shown to owner', cases: [{ when: [{ field: 'adminStatus', op: 'eq', value: 'APPROVED' }], value: { literal: true } }], otherwise: { literal: false }, prdRef: 'Monitoring Reports: only approved reports' },
  ],
  prd: ['admin-remote-monitoring-ops', 'buyer-monitoring-reports'],
  idPrefix: 'frp',
}

export const fieldReports: FieldReport[] = [
  { id: 'frp-001', listingId: 'lst-001', subscriptionId: 'mon-001', reportKind: 'SETUP_WALK', reportedBy: 'emp-007', visitDate: '2026-11-16', statusFlags: ['OK'], geoCheck: 'WITHIN_TOLERANCE', fieldNotes: 'All four boundary stones present.', summary: 'Setup walk done. All four boundary stones are in place and the land is unoccupied.', adminStatus: 'APPROVED', reviewedBy: 'emp-001', rejectReason: '', submittedAt: '2026-11-16T09:00:00.000Z', mediaRetainUntil: '2029-11-15T00:00:00.000Z' },
  { id: 'frp-002', listingId: 'lst-001', subscriptionId: 'mon-001', reportKind: 'ROUTINE', reportedBy: 'emp-007', visitDate: '2026-12-15', statusFlags: ['NEEDS_ATTENTION'], geoCheck: 'WITHIN_TOLERANCE', fieldNotes: 'Fresh cattle shed poles near the west edge — may be a neighbour.', summary: '', adminStatus: 'PENDING', reviewedBy: '', rejectReason: '', submittedAt: '2026-12-15T09:00:00.000Z', mediaRetainUntil: '2029-12-14T00:00:00.000Z' },
  { id: 'frp-003', listingId: 'lst-020', subscriptionId: 'mon-003', reportKind: 'SETUP_WALK', reportedBy: 'emp-007', visitDate: '2026-11-10', statusFlags: ['OK'], geoCheck: 'WITHIN_TOLERANCE', fieldNotes: 'All four boundary stones present.', summary: 'Setup walk done. Boundary stones present; no new construction nearby.', adminStatus: 'APPROVED', reviewedBy: 'emp-001', rejectReason: '', submittedAt: '2026-11-10T06:00:00.000Z', mediaRetainUntil: '2029-11-09T00:00:00.000Z' },
  { id: 'frp-004', listingId: 'lst-011', subscriptionId: 'mon-004', reportKind: 'SETUP_WALK', reportedBy: 'emp-007', visitDate: '2026-11-10', statusFlags: ['OK'], geoCheck: 'WITHIN_TOLERANCE', fieldNotes: 'All four boundary stones present.', summary: 'Setup walk done. Boundary stones present; no new construction nearby.', adminStatus: 'APPROVED', reviewedBy: 'emp-001', rejectReason: '', submittedAt: '2026-11-10T06:00:00.000Z', mediaRetainUntil: '2029-11-09T00:00:00.000Z' },
]
