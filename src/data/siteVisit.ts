/** SiteVisit — from request to recorded outcome; never confirmed until readiness passes (Site Visit Coordination). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Effect } from '../lib/rules'

export const SITE_VISIT_STATUSES = ['REQUESTED', 'PENDING_READINESS', 'SCHEDULED', 'COMPLETED', 'CANCELLED', 'NO_SHOW', 'RESCHEDULED', 'FAILED'] as const
export const VISIT_SOURCES = ['HUB_REQUEST', 'CRM_ROUTED', 'SUPPORT_CREATED'] as const
export const COORDINATOR_TYPES = ['OWNER', 'BROKER', 'FIELD_TEAM'] as const

export type SiteVisit = {
  id: string
  listingId: string
  leadId: string
  buyerId: string
  source: (typeof VISIT_SOURCES)[number]
  status: (typeof SITE_VISIT_STATUSES)[number]
  requestedSlotAt: string
  locationClear: boolean
  hostAgreed: boolean
  hostParty: 'OWNER' | 'BROKER' | ''
  coordinatorAvailable: boolean
  scheduledAt: string
  meetingPointText: string
  coordinatorType: (typeof COORDINATOR_TYPES)[number] | ''
  coordinatorUserId: string
  buyerConfirmed: boolean
  hostConfirmed: boolean
  noShowParty: 'BUYER' | 'COORDINATOR' | ''
  buyerFeedback: string
  mismatchFlag: boolean
  complaintFlag: boolean
  outcomeReason: string
  nextAction: string
  createdAt: string
}

export const siteVisitSpec: EntitySpec = {
  listingId: { label: 'Listing', required: true },
  source: { label: 'Source', required: true, enum: VISIT_SOURCES },
  requestedSlotAt: { label: 'Requested slot', required: true, type: 'date' },
  meetingPointText: { label: 'Meeting point', max: 300 },
  buyerFeedback: { label: 'Buyer feedback', max: 2000 },
  outcomeReason: { label: 'Outcome reason', max: 1000 },
  nextAction: { label: 'Next action', max: 500 },
}

const STAFF = ['SUPPORT', 'ADMIN', 'FIELD_AGENT'] as const
const outcomeEffects: readonly Effect[] = [
  { kind: 'create', entity: 'complaint', when: [{ field: 'complaintFlag', op: 'truthy' }], values: { ticketNo: { literal: '' }, complaintType: { literal: 'SITE_VISIT_ISSUE' }, source: { literal: 'SITE_VISIT_EVENT' }, listingId: { field: 'listingId' }, complainantAccountId: { field: 'buyerId' }, priority: { literal: 'NORMAL' }, status: { literal: 'OPEN' }, ownerId: { literal: '' }, description: { template: 'Raised from site visit {id}: {buyerFeedback}' }, decisionAction: { literal: '' }, decisionReason: { literal: '' }, communicationComplete: { literal: false }, linkedVisitId: { field: 'id' }, linkedOrderId: { literal: '' }, linkedClaimId: { literal: '' }, firstResponseDueAt: { literal: '' }, resolutionDueAt: { literal: '' }, closureOutcome: { literal: '' }, closureReason: { literal: '' }, reportCount: { literal: 1 }, reopenedCount: { literal: 0 } } },
  { kind: 'create', entity: 'notification', when: [{ field: 'mismatchFlag', op: 'truthy' }], values: { recipientRole: { literal: 'VERIFICATION_LEAD' }, title: { literal: 'Listing mismatch found on a site visit' }, body: { template: 'Visit {id}: the land did not match the listing. {buyerFeedback}' }, link: { literal: '/admin/verification' }, read: { literal: false } } },
]
const outcomeGuards = [{ field: 'nextAction', op: 'minLength', value: 5, message: 'Record the next action (5 to 500 characters)' }] as const

export const siteVisitMeta: EntityMeta = {
  key: 'siteVisit',
  label: 'Site visit',
  labelPlural: 'Site visits',
  titleField: 'listingId',
  statusField: 'status',
  spec: siteVisitSpec,
  fields: [
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'leadId', input: 'ref', ref: 'buyerLead' },
    { key: 'buyerId', input: 'ref', ref: 'account' },
    { key: 'source', input: 'select', options: VISIT_SOURCES },
    { key: 'requestedSlotAt', input: 'datetime' },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'locationClear', input: 'checkbox', staffOnly: true },
    { key: 'hostAgreed', input: 'checkbox', staffOnly: true },
    { key: 'hostParty', input: 'select', options: ['OWNER', 'BROKER'], staffOnly: true },
    { key: 'coordinatorAvailable', input: 'checkbox', staffOnly: true },
    { key: 'scheduledAt', input: 'datetime', staffOnly: true },
    { key: 'meetingPointText', input: 'text', staffOnly: true },
    { key: 'coordinatorType', input: 'select', options: COORDINATOR_TYPES, staffOnly: true },
    { key: 'coordinatorUserId', input: 'ref', ref: 'employee', staffOnly: true },
    { key: 'buyerConfirmed', input: 'checkbox', staffOnly: true },
    { key: 'hostConfirmed', input: 'checkbox', staffOnly: true },
    { key: 'noShowParty', input: 'select', options: ['BUYER', 'COORDINATOR'], staffOnly: true, locked: true },
    { key: 'buyerFeedback', input: 'textarea', staffOnly: true, locked: true },
    { key: 'mismatchFlag', input: 'checkbox', staffOnly: true, locked: true },
    { key: 'complaintFlag', input: 'checkbox', staffOnly: true, locked: true },
    { key: 'outcomeReason', input: 'textarea', staffOnly: true, locked: true },
    { key: 'nextAction', input: 'textarea', staffOnly: true, locked: true },
  ],
  transitions: [
    { action: 'check_readiness', label: 'Start readiness check', from: ['REQUESTED'], to: 'PENDING_READINESS', actors: STAFF, prdRef: 'Site Visit §17' },
    { action: 'schedule', label: 'Schedule visit', from: ['PENDING_READINESS'], to: 'SCHEDULED', actors: STAFF, inputs: ['scheduledAt', 'meetingPointText', 'coordinatorType', 'coordinatorUserId'], guards: [
      { field: 'locationClear', op: 'truthy', message: 'Readiness: the location must be clear' },
      { field: 'hostAgreed', op: 'truthy', message: 'Readiness: the owner or broker must agree to host' },
      { field: 'coordinatorAvailable', op: 'truthy', message: 'Readiness: a coordinator must be available' },
      { field: 'buyerConfirmed', op: 'truthy', message: 'The buyer must confirm the slot' },
      { field: 'hostConfirmed', op: 'truthy', message: 'The host must confirm the slot' },
      { field: 'scheduledAt', op: 'future', message: 'The scheduled time must be in the future' },
      { field: 'meetingPointText', op: 'minLength', value: 3, message: 'Give a meeting point' },
      { field: 'coordinatorUserId', op: 'truthy', message: 'Pick the coordinator' },
    ], tone: 'primary', prdRef: 'Site Visit summary: never confirmed until readiness passes' },
    { action: 'complete', label: 'Record: completed', from: ['SCHEDULED'], to: 'COMPLETED', actors: STAFF, inputs: ['buyerFeedback', 'mismatchFlag', 'complaintFlag', 'nextAction'], guards: outcomeGuards, effects: outcomeEffects, prdRef: 'Site Visit §17, FR-005, FR-006' },
    { action: 'no_show', label: 'Record: no-show', from: ['SCHEDULED'], to: 'NO_SHOW', actors: STAFF, inputs: ['noShowParty', 'complaintFlag', 'nextAction'], effects: outcomeEffects, guards: [{ field: 'noShowParty', op: 'truthy', message: 'Say who did not show up' }, ...outcomeGuards], tone: 'danger', prdRef: 'Site Visit §17' },
    { action: 'cancel', label: 'Cancel', from: ['REQUESTED', 'PENDING_READINESS', 'SCHEDULED'], to: 'CANCELLED', actors: [...STAFF, 'BUYER'], inputs: ['outcomeReason', 'nextAction'], guards: [{ field: 'outcomeReason', op: 'minLength', value: 5, message: 'Give a reason (5 to 1000 characters)' }, ...outcomeGuards], tone: 'danger', prdRef: 'Site Visit §17' },
    { action: 'reschedule', label: 'Reschedule', from: ['SCHEDULED'], to: 'RESCHEDULED', actors: STAFF, inputs: ['outcomeReason', 'nextAction'], guards: [{ field: 'outcomeReason', op: 'minLength', value: 5, message: 'Give a reason (5 to 1000 characters)' }, ...outcomeGuards], prdRef: 'Site Visit §17 — a new visit is created' },
    { action: 'fail', label: 'Record: failed', from: ['SCHEDULED', 'PENDING_READINESS'], to: 'FAILED', actors: STAFF, inputs: ['outcomeReason', 'nextAction'], guards: [{ field: 'outcomeReason', op: 'minLength', value: 5, message: 'Give a reason (5 to 1000 characters)' }, ...outcomeGuards], tone: 'danger', prdRef: 'Site Visit §17' },
  ],
  rules: [
    { kind: 'guard', id: 'visit-host-party', when: [{ field: 'hostAgreed', op: 'truthy' }], require: [{ field: 'hostParty', op: 'truthy' }], message: 'Say who is hosting when the host has agreed (host_party)', prdRef: 'SiteVisit.host_party' },
    { kind: 'compute', id: 'visit-readiness', field: 'readiness', label: 'Readiness', cases: [{ when: [{ field: 'locationClear', op: 'truthy' }, { field: 'hostAgreed', op: 'truthy' }, { field: 'coordinatorAvailable', op: 'truthy' }], value: { literal: 'Ready' } }], otherwise: { literal: 'Not ready' }, prdRef: 'Site Visit readiness checks' },
  ],
  prd: ['admin-site-visit'],
  idPrefix: 'vis',
}

export const siteVisits: SiteVisit[] = [
  { id: 'vis-001', listingId: 'lst-001', leadId: 'led-001', buyerId: 'acc-002', source: 'HUB_REQUEST', status: 'COMPLETED', requestedSlotAt: '2026-12-06T05:00:00.000Z', locationClear: true, hostAgreed: true, hostParty: 'OWNER', coordinatorAvailable: true, scheduledAt: '2026-12-06T05:00:00.000Z', meetingPointText: 'Bentapur Shiva temple gate', coordinatorType: 'FIELD_TEAM', coordinatorUserId: 'emp-007', buyerConfirmed: true, hostConfirmed: true, noShowParty: '', buyerFeedback: 'Liked the plot; wants to check the borewell yield.', mismatchFlag: false, complaintFlag: false, outcomeReason: '', nextAction: 'Share EC and arrange a call with the owner', createdAt: '2026-12-02T10:01:00.000Z' },
  { id: 'vis-002', listingId: 'lst-002', leadId: 'led-002', buyerId: 'acc-005', source: 'CRM_ROUTED', status: 'COMPLETED', requestedSlotAt: '2026-11-28T06:00:00.000Z', locationClear: true, hostAgreed: true, hostParty: 'BROKER', coordinatorAvailable: true, scheduledAt: '2026-11-28T06:00:00.000Z', meetingPointText: 'KIIT Square bus stop', coordinatorType: 'BROKER', coordinatorUserId: 'emp-007', buyerConfirmed: true, hostConfirmed: true, noShowParty: '', buyerFeedback: 'Ready to negotiate.', mismatchFlag: false, complaintFlag: false, outcomeReason: '', nextAction: 'Move to negotiation', createdAt: '2026-11-25T08:05:00.000Z' },
  { id: 'vis-003', listingId: 'lst-003', leadId: 'led-004', buyerId: '', source: 'SUPPORT_CREATED', status: 'PENDING_READINESS', requestedSlotAt: '2026-12-21T04:30:00.000Z', locationClear: true, hostAgreed: false, hostParty: '', coordinatorAvailable: true, scheduledAt: '', meetingPointText: '', coordinatorType: '', coordinatorUserId: '', buyerConfirmed: false, hostConfirmed: false, noShowParty: '', buyerFeedback: '', mismatchFlag: false, complaintFlag: false, outcomeReason: '', nextAction: '', createdAt: '2026-12-10T12:10:00.000Z' },
  { id: 'vis-004', listingId: 'lst-004', leadId: '', buyerId: 'acc-002', source: 'HUB_REQUEST', status: 'REQUESTED', requestedSlotAt: '2026-12-23T05:00:00.000Z', locationClear: false, hostAgreed: false, hostParty: '', coordinatorAvailable: false, scheduledAt: '', meetingPointText: '', coordinatorType: '', coordinatorUserId: '', buyerConfirmed: false, hostConfirmed: false, noShowParty: '', buyerFeedback: '', mismatchFlag: false, complaintFlag: false, outcomeReason: '', nextAction: '', createdAt: '2026-12-17T10:00:00.000Z' },
  { id: 'vis-005', listingId: 'lst-012', leadId: 'led-009', buyerId: 'acc-019', source: 'HUB_REQUEST', status: 'COMPLETED', requestedSlotAt: '2026-12-21T07:00:00.000Z', locationClear: true, hostAgreed: true, hostParty: 'OWNER', coordinatorAvailable: true, scheduledAt: '2026-12-21T07:00:00.000Z', meetingPointText: 'Bilikere grama panchayat gate', coordinatorType: 'FIELD_TEAM', coordinatorUserId: 'emp-007', buyerConfirmed: true, hostConfirmed: true, noShowParty: '', buyerFeedback: 'Good access road; will discuss with family.', mismatchFlag: false, complaintFlag: false, outcomeReason: '', nextAction: 'Follow up with buyer in 3 days', createdAt: '2026-12-17T03:00:00.000Z' },
  { id: 'vis-006', listingId: 'lst-017', leadId: 'led-014', buyerId: 'acc-024', source: 'HUB_REQUEST', status: 'COMPLETED', requestedSlotAt: '2026-12-15T16:00:00.000Z', locationClear: true, hostAgreed: true, hostParty: 'OWNER', coordinatorAvailable: true, scheduledAt: '2026-12-15T16:00:00.000Z', meetingPointText: 'Mudimyal village tank gate', coordinatorType: 'FIELD_TEAM', coordinatorUserId: 'emp-007', buyerConfirmed: true, hostConfirmed: true, noShowParty: '', buyerFeedback: 'Wants to see the EC before deciding.', mismatchFlag: false, complaintFlag: false, outcomeReason: '', nextAction: 'Follow up with buyer in 3 days', createdAt: '2026-12-11T12:00:00.000Z' },
  { id: 'vis-007', listingId: 'lst-019', leadId: 'led-016', buyerId: 'acc-019', source: 'HUB_REQUEST', status: 'COMPLETED', requestedSlotAt: '2026-12-14T06:00:00.000Z', locationClear: true, hostAgreed: true, hostParty: 'OWNER', coordinatorAvailable: true, scheduledAt: '2026-12-14T06:00:00.000Z', meetingPointText: 'Karamadai Ranganathar temple gate', coordinatorType: 'FIELD_TEAM', coordinatorUserId: 'emp-007', buyerConfirmed: true, hostConfirmed: true, noShowParty: '', buyerFeedback: 'Land matches the photos.', mismatchFlag: false, complaintFlag: false, outcomeReason: '', nextAction: 'Follow up with buyer in 3 days', createdAt: '2026-12-10T02:00:00.000Z' },
  { id: 'vis-008', listingId: 'lst-024', leadId: 'led-021', buyerId: 'acc-024', source: 'HUB_REQUEST', status: 'COMPLETED', requestedSlotAt: '2026-12-20T15:00:00.000Z', locationClear: true, hostAgreed: true, hostParty: 'OWNER', coordinatorAvailable: true, scheduledAt: '2026-12-20T15:00:00.000Z', meetingPointText: 'Bilikere grama panchayat gate', coordinatorType: 'FIELD_TEAM', coordinatorUserId: 'emp-007', buyerConfirmed: true, hostConfirmed: true, noShowParty: '', buyerFeedback: 'Wants to see the EC before deciding.', mismatchFlag: false, complaintFlag: false, outcomeReason: '', nextAction: 'Follow up with buyer in 3 days', createdAt: '2026-12-16T11:00:00.000Z' },
  { id: 'vis-009', listingId: 'lst-026', leadId: 'led-023', buyerId: 'acc-019', source: 'HUB_REQUEST', status: 'REQUESTED', requestedSlotAt: '2026-12-19T05:00:00.000Z', locationClear: false, hostAgreed: false, hostParty: 'OWNER', coordinatorAvailable: false, scheduledAt: '', meetingPointText: '', coordinatorType: 'FIELD_TEAM', coordinatorUserId: '', buyerConfirmed: false, hostConfirmed: false, noShowParty: '', buyerFeedback: '', mismatchFlag: false, complaintFlag: false, outcomeReason: '', nextAction: 'Confirm slot with owner', createdAt: '2026-12-15T01:00:00.000Z' },
]
