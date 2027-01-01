/** FieldReport — geo-tagged field visit; an Admin reviews it before the owner sees it (Remote Monitoring Operations; Post-Purchase Monitoring Reports). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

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
  boundaryWalkOutcome: string
  recheckStatus: string
  taskId: string
  location: string
  locationAccuracyM: number | null
  locationCapturedAt: string
  boundaryPoints: string
  siteCheckOutcome: string
  reviewedAt: string
  clientRequestId: string
}

export const fieldReportSpec: EntitySpec = {
  listingId: { label: 'Property', required: true },
  subscriptionId: { label: 'Subscription', required: true },
  reportKind: { label: 'Report kind', required: true, enum: REPORT_KINDS },
  visitDate: { label: 'Visit date', required: true, type: 'date' },
  fieldNotes: { label: 'Field notes', max: 4000 },
  summary: { label: 'Owner summary', max: 1000 },
  rejectReason: { label: 'Reject reason', max: 500 },
  boundaryWalkOutcome: { label: "Boundary walk outcome" },
  recheckStatus: { label: "Recheck status" },
  taskId: { label: "Task" },
  location: { label: "Location" },
  locationAccuracyM: { label: "Location accuracy m", type: 'number' },
  locationCapturedAt: { label: "Location captured at" },
  boundaryPoints: { label: "Boundary points" },
  siteCheckOutcome: { label: "Site check outcome" },
  reviewedAt: { label: "Reviewed at" },
  clientRequestId: { label: "Client request" },
  id: { label: 'Id', required: true },
  reportedBy: { label: 'Reported by' },
  statusFlags: { label: 'Status flags' },
  geoCheck: { label: 'Geo check', enum: GEO_CHECKS },
  adminStatus: { label: 'Admin status', enum: ADMIN_REVIEW_STATUSES },
  reviewedBy: { label: 'Reviewed by' },
  submittedAt: { label: 'Submitted at', type: 'date' },
  mediaRetainUntil: { label: 'Media retain until', type: 'date' },
}

export const fieldReportMeta: EntityMeta = {
  key: 'fieldReport',
  table: 'FieldReport',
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
    { key: 'boundaryWalkOutcome', input: 'text', locked: true },
    { key: 'recheckStatus', input: 'text', locked: true },
    { key: 'taskId', input: 'ref', ref: 'monitoringFieldTask', locked: true },
    { key: 'location', input: 'readonly', locked: true },
    { key: 'locationAccuracyM', input: 'number', locked: true },
    { key: 'locationCapturedAt', input: 'datetime', locked: true },
    { key: 'boundaryPoints', input: 'readonly', locked: true },
    { key: 'siteCheckOutcome', input: 'text', locked: true },
    { key: 'reviewedAt', input: 'datetime', locked: true },
    { key: 'clientRequestId', input: 'ref', ref: 'documentAccessRequest', locked: true },
  ],
  transitions: [
    { action: 'escalate', label: 'Hand to Support as a complaint', from: ['PENDING', 'APPROVED'], to: { field: 'adminStatus' }, actors: ['ADMIN'], ask: [{ key: '_why', label: 'What should Support do?', input: 'textarea' }], guards: [{ field: '_why', op: 'minLength', value: 20, message: 'Write at least 20 characters' }], related: [{ entity: 'complaint', foreignKey: 'listingId', localKey: 'listingId', where: [{ field: 'complaintType', op: 'eq', value: 'MONITORING' }, { field: 'status', op: 'notIn', value: ['CLOSED', 'MERGED'] }], expect: 'none', message: 'This land already has an open monitoring complaint' }], effects: [{ kind: 'create', entity: 'complaint', values: { ticketNo: { literal: '' }, complaintType: { literal: 'MONITORING' }, source: { literal: 'STAFF_LOGGED' }, listingId: { field: 'listingId' }, complainantAccountId: { literal: '' }, priority: { literal: 'HIGH' }, status: { literal: 'OPEN' }, ownerId: { literal: '' }, description: { template: 'From the visit on {visitDate}: {_why}' }, decisionAction: { literal: '' }, decisionReason: { literal: '' }, communicationComplete: { literal: false }, linkedVisitId: { literal: '' }, linkedOrderId: { literal: '' }, linkedClaimId: { literal: '' }, firstResponseDueAt: { literal: '' }, resolutionDueAt: { literal: '' }, closureOutcome: { literal: '' }, closureReason: { literal: '' }, reportCount: { literal: 1 }, reopenedCount: { literal: 0 } } }], prdRef: 'Monitoring TR-015' },
    { action: 'approve', label: 'Approve for owner', from: ['PENDING'], to: 'APPROVED', actors: ['ADMIN'], inputs: ['summary'], guards: [{ field: 'summary', op: 'withoutWords', value: ['guarantee', 'guaranteed', 'protected', 'illegal', 'trespass', 'trespassing', 'trespasser', '100%'], message: 'Take out words such as guarantee, protected, illegal or trespass' }, { field: 'summary', op: 'minLength', value: 20, message: 'Write the owner summary (20 to 1000 characters)' }], tone: 'primary', prdRef: 'Alerts always get a human review before reaching the owner', related: [{ entity: 'encroachmentAlert', foreignKey: 'sourceReportId', where: [{ field: 'reviewStatus', op: 'in', value: ['PENDING', 'SUSPECTED'] }], expect: 'none', message: 'Decide the open alert of this report first' }], effects: [{ kind: 'create', entity: 'notification', forEach: { entity: 'monitoringSubscription', foreignKey: 'id', localKey: 'subscriptionId' }, values: { recipientAccountId: { field: 'rel_ownerUserId' }, title: { literal: 'A new report on your land is ready' }, body: { field: 'summary' }, link: { template: '/buyer/monitoring/reports/{id}' }, read: { literal: false } } }, { kind: 'update', entity: 'recheckRequest', foreignKey: 'listingId', localKey: 'listingId', when: [{ field: 'reportKind', op: 'eq', value: 'RECHECK' }], where: [{ field: 'status', op: 'in', value: ['SUBMITTED', 'SCHEDULED'] }], values: { status: { literal: 'COMPLETED' }, updatedAt: { now: true } } }], set: { reviewedBy: { field: '_actorId' }, reviewedAt: { now: true } } },
    { action: 'reject', label: 'Reject', from: ['PENDING'], to: 'REJECTED', actors: ['ADMIN'], inputs: ['rejectReason'], guards: [{ field: 'rejectReason', op: 'minLength', value: 10, message: 'Tell the agent what to redo (at least 10 characters)' }], tone: 'danger', prdRef: 'FieldReport.admin_status', effects: [{ kind: 'update', entity: 'monitoringFieldTask', foreignKey: 'id', localKey: 'taskId', values: { status: { literal: 'ASSIGNED' }, outcome: { template: 'Sent back: {rejectReason}' } } }], set: { reviewedBy: { field: '_actorId' }, reviewedAt: { now: true } } },
  ],
  rules: [
    { kind: 'set', id: 'fr-retention', when: [{ field: 'visitDate', op: 'truthy' }], set: { mediaRetainUntil: { daysAfter: 'visitDate', days: 1095 } }, prdRef: 'Remote Monitoring PD-005 — report media kept 3 years from the report date, even if the plan ends sooner' },
    { kind: 'compute', id: 'fr-owner-visible', field: 'ownerVisible', label: 'Shown to owner', cases: [{ when: [{ field: 'adminStatus', op: 'eq', value: 'APPROVED' }], value: { literal: true } }], otherwise: { literal: false }, prdRef: 'Monitoring Reports: only approved reports' },
  ],
  prd: ['admin-remote-monitoring-ops', 'buyer-monitoring-reports'],
  idPrefix: 'frp',
}

export const fieldReports: FieldReport[] = [
  { id: 'frp-001', listingId: 'lst-001', subscriptionId: 'mon-001', reportKind: 'SETUP_WALK', reportedBy: 'emp-007', visitDate: '2026-11-16', statusFlags: ['OK'], geoCheck: 'WITHIN_TOLERANCE', fieldNotes: 'All four boundary stones present.', summary: 'Setup walk done. All four boundary stones are in place and the land is unoccupied.', adminStatus: 'APPROVED', reviewedBy: 'emp-001', rejectReason: '', submittedAt: '2026-11-16T09:00:00.000Z', mediaRetainUntil: '2029-11-15T00:00:00.000Z', boundaryWalkOutcome: "", recheckStatus: "NONE", taskId: "mft-001", location: "{\"type\": \"Point\", \"coordinates\": [85.71, 20.17]}", locationAccuracyM: 0.82, locationCapturedAt: "2026-11-28T05:30:00.000Z", boundaryPoints: "[]", siteCheckOutcome: "MATCHES", reviewedAt: "2026-11-28T05:30:00.000Z", clientRequestId: "dar-001" },
  { id: 'frp-002', listingId: 'lst-001', subscriptionId: 'mon-001', reportKind: 'ROUTINE', reportedBy: 'emp-007', visitDate: '2026-12-15', statusFlags: ['NEEDS_ATTENTION'], geoCheck: 'WITHIN_TOLERANCE', fieldNotes: 'Fresh cattle shed poles near the west edge — may be a neighbour.', summary: '', adminStatus: 'PENDING', reviewedBy: '', rejectReason: '', submittedAt: '2026-12-15T09:00:00.000Z', mediaRetainUntil: '2029-12-14T00:00:00.000Z', boundaryWalkOutcome: "", recheckStatus: "REQUESTED", taskId: "mft-002", location: "{\"type\": \"Point\", \"coordinates\": [76.65, 12.18]}", locationAccuracyM: 0.64, locationCapturedAt: "2026-12-04T09:15:00.000Z", boundaryPoints: "[]", siteCheckOutcome: "CROSSES", reviewedAt: "2026-12-04T09:15:00.000Z", clientRequestId: "dar-002" },
  { id: 'frp-003', listingId: 'lst-020', subscriptionId: 'mon-003', reportKind: 'SETUP_WALK', reportedBy: 'emp-007', visitDate: '2026-11-10', statusFlags: ['OK'], geoCheck: 'WITHIN_TOLERANCE', fieldNotes: 'All four boundary stones present.', summary: 'Setup walk done. Boundary stones present; no new construction nearby.', adminStatus: 'APPROVED', reviewedBy: 'emp-001', rejectReason: '', submittedAt: '2026-11-10T06:00:00.000Z', mediaRetainUntil: '2029-11-09T00:00:00.000Z', boundaryWalkOutcome: "", recheckStatus: "IN_PROGRESS", taskId: "mft-003", location: "{\"type\": \"Point\", \"coordinates\": [80.44, 16.31]}", locationAccuracyM: 0.91, locationCapturedAt: "", boundaryPoints: "[]", siteCheckOutcome: "INCONCLUSIVE", reviewedAt: "", clientRequestId: "dar-003" },
  { id: 'frp-004', listingId: 'lst-011', subscriptionId: 'mon-004', reportKind: 'SETUP_WALK', reportedBy: 'emp-007', visitDate: '2026-11-10', statusFlags: ['OK'], geoCheck: 'WITHIN_TOLERANCE', fieldNotes: 'All four boundary stones present.', summary: 'Setup walk done. Boundary stones present; no new construction nearby.', adminStatus: 'APPROVED', reviewedBy: 'emp-001', rejectReason: '', submittedAt: '2026-11-10T06:00:00.000Z', mediaRetainUntil: '2029-11-09T00:00:00.000Z', boundaryWalkOutcome: "", recheckStatus: "COMPLETED", taskId: "mft-001", location: "{\"type\": \"Point\", \"coordinates\": [85.71, 20.17]}", locationAccuracyM: 0.82, locationCapturedAt: "2026-12-16T07:05:00.000Z", boundaryPoints: "[]", siteCheckOutcome: "MATCHES", reviewedAt: "2026-12-16T07:05:00.000Z", clientRequestId: "dar-004" },
]

export const entity: Entity<FieldReport> = {
  name: 'fieldReport',
  rows: fieldReports,
  spec: fieldReportSpec,
  rules: [],
  relations: [
    { field: 'listingId', to: 'listing' },
    { field: 'subscriptionId', to: 'monitoringSubscription' },
    { field: 'reportedBy', to: 'employee' },
    { field: 'reviewedBy', to: 'employee' },
    { field: 'taskId', to: 'monitoringFieldTask' },
    { field: 'clientRequestId', to: 'documentAccessRequest' },
  ],
}
