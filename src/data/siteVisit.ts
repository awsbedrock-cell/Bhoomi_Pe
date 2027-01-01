/** SiteVisit — from request to recorded outcome; never confirmed until readiness passes (Site Visit Coordination). */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'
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
  buyerMobileHash: string
  sourceEventId: string
  outcome: string
  readinessCheckedBy: string
  readinessCheckedAt: string
  readinessConfirmedAt: string
  meetingPointGeo: string
  buyerConfirmedAt: string
  hostConfirmedAt: string
  scheduledBy: string
  buyerAttended: boolean
  coordinatorAttended: boolean
  nextActionDueAt: string
  outcomeRecordedBy: string
  outcomeRecordedAt: string
  outcomeClientRequestId: string
  previousVisitId: string
  updatedAt: string
}

export const siteVisitSpec: EntitySpec = {
  listingId: { label: 'Listing', required: true },
  source: { label: 'Source', required: true, enum: VISIT_SOURCES },
  requestedSlotAt: { label: 'Requested slot', required: true, type: 'date' },
  meetingPointText: { label: 'Meeting point', max: 300 },
  buyerFeedback: { label: 'Buyer feedback', max: 2000 },
  outcomeReason: { label: 'Outcome reason', max: 1000 },
  nextAction: { label: 'Next action', max: 500 },
  buyerMobileHash: { label: "Buyer mobile hash" },
  sourceEventId: { label: "Source event" },
  outcome: { label: "Outcome" },
  readinessCheckedBy: { label: "Readiness checked by" },
  readinessCheckedAt: { label: "Readiness checked at" },
  readinessConfirmedAt: { label: "Readiness confirmed at" },
  meetingPointGeo: { label: "Meeting point geo" },
  buyerConfirmedAt: { label: "Buyer confirmed at" },
  hostConfirmedAt: { label: "Host confirmed at" },
  scheduledBy: { label: "Scheduled by" },
  buyerAttended: { label: "Buyer attended" },
  coordinatorAttended: { label: "Coordinator attended" },
  nextActionDueAt: { label: "Next action due at" },
  outcomeRecordedBy: { label: "Outcome recorded by" },
  outcomeRecordedAt: { label: "Outcome recorded at" },
  outcomeClientRequestId: { label: "Outcome client request" },
  previousVisitId: { label: "Previous visit" },
  updatedAt: { label: "Updated at" },
  id: { label: 'Id', required: true },
  leadId: { label: 'Lead' },
  buyerId: { label: 'Buyer' },
  status: { label: 'Status', enum: SITE_VISIT_STATUSES },
  locationClear: { label: 'Location clear' },
  hostAgreed: { label: 'Host agreed' },
  hostParty: { label: 'Host party' },
  coordinatorAvailable: { label: 'Coordinator available' },
  scheduledAt: { label: 'Scheduled at', type: 'date' },
  coordinatorType: { label: 'Coordinator type', enum: COORDINATOR_TYPES },
  coordinatorUserId: { label: 'Coordinator user' },
  buyerConfirmed: { label: 'Buyer confirmed' },
  hostConfirmed: { label: 'Host confirmed' },
  noShowParty: { label: 'No show party' },
  mismatchFlag: { label: 'Mismatch flag' },
  complaintFlag: { label: 'Complaint flag' },
  createdAt: { label: 'Created at', type: 'date' },
}

const STAFF = ['SUPPORT', 'ADMIN', 'FIELD_AGENT'] as const
const outcomeEffects: readonly Effect[] = [
  { kind: 'create', entity: 'complaint', when: [{ field: 'complaintFlag', op: 'truthy' }], values: { complaintType: { literal: 'SITE_VISIT_ISSUE' }, source: { literal: 'SITE_VISIT_EVENT' }, listingId: { field: 'listingId' }, complainantAccountId: { field: 'buyerId' }, priority: { literal: 'CRITICAL' }, status: { literal: 'OPEN' }, ownerId: { literal: '' }, description: { template: 'Raised from site visit {id}: {buyerFeedback}' }, decisionAction: { literal: '' }, decisionReason: { literal: '' }, communicationComplete: { literal: false }, linkedVisitId: { field: 'id' }, linkedOrderId: { literal: '' }, linkedClaimId: { literal: '' }, firstResponseDueAt: { literal: '' }, resolutionDueAt: { literal: '' }, closureOutcome: { literal: '' }, closureReason: { literal: '' }, reportCount: { literal: 1 }, reopenedCount: { literal: 0 } } },
  { kind: 'create', entity: 'notification', when: [{ field: 'mismatchFlag', op: 'truthy' }], values: { recipientRole: { literal: 'VERIFICATION_LEAD' }, title: { literal: 'Listing mismatch found on a site visit' }, body: { template: 'Visit {id}: the land did not match the listing. {buyerFeedback}' }, link: { literal: '/admin/verification' }, read: { literal: false } } },
]
const outcomeGuards = [{ field: 'nextAction', op: 'minLength', value: 5, message: 'Record the next action (5 to 500 characters)' }] as const

export const siteVisitMeta: EntityMeta = {
  key: 'siteVisit',
  table: 'SiteVisit',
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
    { key: 'scheduledAt', input: 'datetime' },
    { key: 'meetingPointText', input: 'text' },
    { key: 'coordinatorType', input: 'select', options: COORDINATOR_TYPES },
    { key: 'coordinatorUserId', input: 'ref', ref: 'employee' },
    { key: 'buyerConfirmed', input: 'checkbox', staffOnly: true },
    { key: 'hostConfirmed', input: 'checkbox', staffOnly: true },
    { key: 'noShowParty', input: 'select', options: ['BUYER', 'COORDINATOR'], staffOnly: true, locked: true },
    { key: 'buyerFeedback', input: 'textarea', staffOnly: true, locked: true },
    { key: 'mismatchFlag', input: 'checkbox', staffOnly: true, locked: true },
    { key: 'complaintFlag', input: 'checkbox', staffOnly: true, locked: true },
    { key: 'outcomeReason', input: 'textarea', staffOnly: true, locked: true },
    { key: 'nextAction', input: 'textarea', staffOnly: true, locked: true },
    { key: 'buyerMobileHash', input: 'text', locked: true },
    { key: 'sourceEventId', input: 'text', locked: true },
    { key: 'outcome', input: 'text', locked: true },
    { key: 'readinessCheckedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'readinessCheckedAt', input: 'datetime', locked: true },
    { key: 'readinessConfirmedAt', input: 'datetime', locked: true },
    { key: 'meetingPointGeo', input: 'readonly', locked: true },
    { key: 'buyerConfirmedAt', input: 'datetime', locked: true },
    { key: 'hostConfirmedAt', input: 'datetime', locked: true },
    { key: 'scheduledBy', input: 'ref', ref: 'account', staffOnly: true, locked: true },
    { key: 'buyerAttended', input: 'checkbox', locked: true },
    { key: 'coordinatorAttended', input: 'checkbox', locked: true },
    { key: 'nextActionDueAt', input: 'datetime', locked: true },
    { key: 'outcomeRecordedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'outcomeRecordedAt', input: 'datetime', locked: true },
    { key: 'outcomeClientRequestId', input: 'ref', ref: 'documentAccessRequest', locked: true },
    { key: 'previousVisitId', input: 'ref', ref: 'siteVisit', locked: true },
    { key: 'updatedAt', input: 'datetime', locked: true },
  ],
  transitions: [
    { action: 'flag_problem', label: 'Flag a problem', from: '*', to: { field: 'status' }, actors: ['SUPPORT', 'ADMIN', 'FIELD_AGENT'], ask: [{ key: '_type', label: 'What kind of problem', input: 'select', options: ['PROPERTY_MISMATCH', 'SERIOUS_COMPLAINT', 'OPERATIONAL'] }, { key: '_description', label: 'What happened', input: 'textarea' }], guards: [{ field: '_type', op: 'truthy', message: 'Pick the kind of problem' }, { field: '_description', op: 'minLength', value: 10, message: 'Describe what happened (at least 10 characters)' }], effects: [{ kind: 'create', entity: 'siteVisitIssue', values: { visitId: { field: 'id' }, type: { field: '_type' }, description: { field: '_description' }, flaggedBy: { field: '_actorId' }, flaggedAt: { now: true }, holdDecision: { literal: 'PENDING' } } }, { kind: 'create', entity: 'notification', values: { recipientRole: { literal: 'ADMIN' }, title: { literal: 'A problem was flagged on a site visit' }, body: { template: '{_description}' }, link: { template: '/admin/site-visits/{id}' }, read: { literal: false } } }], prdRef: 'Site Visit TR-014' },
    { action: 'check_readiness', label: 'Start readiness check', from: ['REQUESTED'], to: 'PENDING_READINESS', actors: ['SUPPORT', 'ADMIN'], prdRef: 'Site Visit §17', set: { readinessCheckedBy: { field: '_actorId' }, readinessCheckedAt: { now: true } } },
    { action: 'schedule', label: 'Schedule visit', from: ['PENDING_READINESS'], to: 'SCHEDULED', actors: ['SUPPORT', 'ADMIN'], inputs: ['scheduledAt', 'meetingPointText', 'coordinatorType', 'coordinatorUserId'], ask: [{ key: '_clash', label: 'Plan it anyway, also when this person has another visit near this time', input: 'checkbox' }], guards: [
      { field: 'locationClear', op: 'truthy', message: 'Readiness: the location must be clear' },
      { field: 'hostAgreed', op: 'truthy', message: 'Readiness: the owner or broker must agree to host' },
      { field: 'coordinatorAvailable', op: 'truthy', message: 'Readiness: a coordinator must be available' },
      { field: 'buyerConfirmed', op: 'truthy', message: 'The buyer must confirm the slot' },
      { field: 'hostConfirmed', op: 'truthy', message: 'The host must confirm the slot' },
      { field: 'scheduledAt', op: 'future', message: 'The scheduled time must be in the future' },
      { field: 'meetingPointText', op: 'minLength', value: 3, message: 'Give a meeting point' },
      { field: 'coordinatorUserId', op: 'truthy', message: 'Pick the coordinator' },
    ], tone: 'primary', prdRef: 'Site Visit summary: never confirmed until readiness passes', related: [{ entity: 'listing', foreignKey: 'id', localKey: 'listingId', where: [{ field: 'status', op: 'eq', value: 'VERIFIED' }], expect: 'some', message: 'This land is not live any more, so it cannot be visited' }], effects: [{ kind: 'create', entity: 'notification', when: [{ field: 'buyerId', op: 'truthy' }], values: { recipientAccountId: { field: 'buyerId' }, title: { literal: 'Your site visit is planned' }, body: { template: '{scheduledAt}, {meetingPointText}' }, link: { literal: '/buyer/visits' }, read: { literal: false } } }], set: { scheduledBy: { field: '_actorId' } } },
    { action: 'complete', label: 'Record: completed', from: ['SCHEDULED'], to: 'COMPLETED', actors: STAFF, inputs: ['buyerAttended', 'coordinatorAttended', 'buyerFeedback', 'mismatchFlag', 'complaintFlag', 'nextAction'], guards: [...outcomeGuards, { field: 'scheduledAt', op: 'past', message: 'The visit time has not come yet' }], effects: outcomeEffects, prdRef: 'Site Visit §17, FR-005, FR-006', set: { outcome: { literal: 'COMPLETED' }, outcomeRecordedBy: { field: '_actorId' }, outcomeRecordedAt: { now: true } } },
    { action: 'no_show', label: 'Record: no-show', from: ['SCHEDULED'], to: 'NO_SHOW', actors: STAFF, inputs: ['noShowParty', 'complaintFlag', 'nextAction'], effects: outcomeEffects, guards: [{ field: 'scheduledAt', op: 'past', message: 'The visit time has not come yet' }, { field: 'noShowParty', op: 'truthy', message: 'Say who did not show up' }, ...outcomeGuards], tone: 'danger', prdRef: 'Site Visit §17', set: { outcome: { literal: 'NO_SHOW' }, outcomeRecordedBy: { field: '_actorId' }, outcomeRecordedAt: { now: true } } },
    { action: 'cancel', label: 'Cancel', from: ['REQUESTED', 'PENDING_READINESS', 'SCHEDULED'], to: 'CANCELLED', actors: ['SUPPORT', 'ADMIN'], inputs: ['outcomeReason', 'nextAction'], guards: [{ field: 'outcomeReason', op: 'minLength', value: 5, message: 'Give a reason (5 to 1000 characters)' }, ...outcomeGuards], tone: 'danger', effects: [{ kind: 'create', entity: 'notification', when: [{ field: 'buyerId', op: 'truthy' }], values: { recipientAccountId: { field: 'buyerId' }, title: { literal: 'Your site visit is cancelled' }, body: { literal: 'Ask for a new day on the page of the land, or call us.' }, link: { literal: '/buyer/visits' }, read: { literal: false } } }], prdRef: 'Site Visit §17' },
    { action: 'reschedule', label: 'Reschedule', from: ['SCHEDULED'], to: 'RESCHEDULED', actors: ['SUPPORT', 'ADMIN'], inputs: ['outcomeReason', 'nextAction'], guards: [{ field: '_newSlot', op: 'future', message: 'Pick a new day and time in the future' }, { field: 'outcomeReason', op: 'minLength', value: 5, message: 'Give a reason (5 to 1000 characters)' }, ...outcomeGuards], prdRef: 'Site Visit §17 — a new visit is created', effects: [{ kind: 'create', entity: 'siteVisit', values: { listingId: { field: 'listingId' }, leadId: { field: 'leadId' }, buyerId: { field: 'buyerId' }, source: { field: 'source' }, status: { literal: 'REQUESTED' }, requestedSlotAt: { field: '_newSlot' }, locationClear: { field: 'locationClear' }, hostAgreed: { literal: false }, hostParty: { field: 'hostParty' }, coordinatorAvailable: { literal: false }, scheduledAt: { literal: '' }, meetingPointText: { field: 'meetingPointText' }, coordinatorType: { field: 'coordinatorType' }, coordinatorUserId: { field: 'coordinatorUserId' }, buyerConfirmed: { literal: false }, hostConfirmed: { literal: false }, noShowParty: { literal: '' }, buyerFeedback: { literal: '' }, mismatchFlag: { literal: false }, complaintFlag: { literal: false }, outcomeReason: { literal: '' }, nextAction: { literal: 'Confirm the new slot with both sides' }, previousVisitId: { field: 'id' } } }, { kind: 'create', entity: 'notification', when: [{ field: 'buyerId', op: 'truthy' }], values: { recipientAccountId: { field: 'buyerId' }, title: { literal: 'Your site visit moves to another day' }, body: { literal: 'We will confirm the new time with you.' }, link: { literal: '/buyer/visits' }, read: { literal: false } } }], ask: [{ key: '_newSlot', label: 'New day and time', input: 'datetime' }] },
    { action: 'fail', label: 'Record: failed', from: ['SCHEDULED'], to: 'FAILED', actors: STAFF, inputs: ['outcomeReason', 'nextAction'], guards: [{ field: 'scheduledAt', op: 'past', message: 'The visit time has not come yet' }, { field: 'outcomeReason', op: 'minLength', value: 5, message: 'Give a reason (5 to 1000 characters)' }, ...outcomeGuards], tone: 'danger', prdRef: 'Site Visit §17', set: { outcome: { literal: 'FAILED' }, outcomeRecordedBy: { field: '_actorId' }, outcomeRecordedAt: { now: true } } },
  ],
  rules: [
    { kind: 'compute', id: 'visit-readiness', field: 'readiness', label: 'Readiness', cases: [{ when: [{ field: 'locationClear', op: 'truthy' }, { field: 'hostAgreed', op: 'truthy' }, { field: 'coordinatorAvailable', op: 'truthy' }], value: { literal: 'Ready' } }], otherwise: { literal: 'Not ready' }, prdRef: 'Site Visit readiness checks' },
    { kind: 'compute', id: 'visit-buyer-label', field: 'buyerLabel', label: 'Status', cases: [
      { when: [{ field: 'status', op: 'in', value: ["REQUESTED","PENDING_READINESS"] }], value: { literal: "Requested" } },
      { when: [{ field: 'status', op: 'eq', value: 'SCHEDULED' }], value: { literal: "Scheduled" } },
      { when: [{ field: 'status', op: 'eq', value: 'COMPLETED' }], value: { literal: "Visit done" } },
      { when: [{ field: 'status', op: 'eq', value: 'NO_SHOW' }], value: { literal: "Visit missed" } },
      { when: [{ field: 'status', op: 'eq', value: 'RESCHEDULED' }], value: { literal: "Moved to a new time" } },
      { when: [{ field: 'status', op: 'eq', value: 'CANCELLED' }], value: { literal: "Cancelled" } },
    ], otherwise: { literal: "Could not take place" }, prdRef: 'Site Visit TR-016' },
  ],
  prd: ['admin-site-visit'],
  idPrefix: 'vis',
}

export const siteVisits: SiteVisit[] = [
  { id: 'vis-001', listingId: 'lst-001', leadId: 'led-001', buyerId: 'acc-002', source: 'HUB_REQUEST', status: 'COMPLETED', requestedSlotAt: '2026-12-06T05:00:00.000Z', locationClear: true, hostAgreed: true, hostParty: 'OWNER', coordinatorAvailable: true, scheduledAt: '2026-12-06T05:00:00.000Z', meetingPointText: 'Bentapur Shiva temple gate', coordinatorType: 'FIELD_TEAM', coordinatorUserId: 'emp-007', buyerConfirmed: true, hostConfirmed: true, noShowParty: '', buyerFeedback: 'Liked the plot; wants to check the borewell yield.', mismatchFlag: false, complaintFlag: false, outcomeReason: '', nextAction: 'Share EC and arrange a call with the owner', createdAt: '2026-12-02T10:01:00.000Z', buyerMobileHash: "a3f9c2e1", sourceEventId: "", outcome: "COMPLETED", readinessCheckedBy: "acc-001", readinessCheckedAt: "2026-11-28T05:30:00.000Z", readinessConfirmedAt: "2026-11-28T05:30:00.000Z", meetingPointGeo: "{\"type\": \"Point\", \"coordinates\": [85.71, 20.17]}", buyerConfirmedAt: "2026-11-28T05:30:00.000Z", hostConfirmedAt: "2026-11-28T05:30:00.000Z", scheduledBy: "acc-001", buyerAttended: false, coordinatorAttended: false, nextActionDueAt: "2026-11-28T05:30:00.000Z", outcomeRecordedBy: "acc-001", outcomeRecordedAt: "2026-11-28T05:30:00.000Z", outcomeClientRequestId: "dar-001", previousVisitId: "vis-001", updatedAt: "2026-12-02T10:01:00.000Z" },
  { id: 'vis-002', listingId: 'lst-002', leadId: 'led-002', buyerId: 'acc-005', source: 'CRM_ROUTED', status: 'COMPLETED', requestedSlotAt: '2026-11-28T06:00:00.000Z', locationClear: true, hostAgreed: true, hostParty: 'BROKER', coordinatorAvailable: true, scheduledAt: '2026-11-28T06:00:00.000Z', meetingPointText: 'KIIT Square bus stop', coordinatorType: 'BROKER', coordinatorUserId: 'emp-007', buyerConfirmed: true, hostConfirmed: true, noShowParty: '', buyerFeedback: 'Ready to negotiate.', mismatchFlag: false, complaintFlag: false, outcomeReason: '', nextAction: 'Move to negotiation', createdAt: '2026-11-25T08:05:00.000Z', buyerMobileHash: "7bd04e9a", sourceEventId: "", outcome: "CANCELLED", readinessCheckedBy: "acc-002", readinessCheckedAt: "2026-12-04T09:15:00.000Z", readinessConfirmedAt: "2026-12-04T09:15:00.000Z", meetingPointGeo: "{\"type\": \"Point\", \"coordinates\": [76.65, 12.18]}", buyerConfirmedAt: "2026-12-04T09:15:00.000Z", hostConfirmedAt: "2026-12-04T09:15:00.000Z", scheduledBy: "acc-002", buyerAttended: false, coordinatorAttended: false, nextActionDueAt: "2026-12-04T09:15:00.000Z", outcomeRecordedBy: "acc-002", outcomeRecordedAt: "2026-12-04T09:15:00.000Z", outcomeClientRequestId: "dar-002", previousVisitId: "vis-002", updatedAt: "2026-11-25T08:05:00.000Z" },
  { id: 'vis-003', listingId: 'lst-003', leadId: 'led-004', buyerId: '', source: 'SUPPORT_CREATED', status: 'PENDING_READINESS', requestedSlotAt: '2026-12-21T04:30:00.000Z', locationClear: true, hostAgreed: false, hostParty: '', coordinatorAvailable: true, scheduledAt: '', meetingPointText: '', coordinatorType: '', coordinatorUserId: '', buyerConfirmed: false, hostConfirmed: false, noShowParty: '', buyerFeedback: '', mismatchFlag: false, complaintFlag: false, outcomeReason: '', nextAction: '', createdAt: '2026-12-10T12:10:00.000Z', buyerMobileHash: "c51e88f0", sourceEventId: "", outcome: "NO_SHOW", readinessCheckedBy: "acc-003", readinessCheckedAt: "", readinessConfirmedAt: "", meetingPointGeo: "{\"type\": \"Point\", \"coordinates\": [80.44, 16.31]}", buyerConfirmedAt: "", hostConfirmedAt: "", scheduledBy: "acc-003", buyerAttended: false, coordinatorAttended: false, nextActionDueAt: "", outcomeRecordedBy: "acc-003", outcomeRecordedAt: "", outcomeClientRequestId: "dar-003", previousVisitId: "vis-003", updatedAt: "2026-12-10T12:10:00.000Z" },
  { id: 'vis-004', listingId: 'lst-004', leadId: '', buyerId: 'acc-002', source: 'HUB_REQUEST', status: 'REQUESTED', requestedSlotAt: '2026-12-23T05:00:00.000Z', locationClear: false, hostAgreed: false, hostParty: '', coordinatorAvailable: false, scheduledAt: '', meetingPointText: '', coordinatorType: '', coordinatorUserId: '', buyerConfirmed: false, hostConfirmed: false, noShowParty: '', buyerFeedback: '', mismatchFlag: false, complaintFlag: false, outcomeReason: '', nextAction: '', createdAt: '2026-12-17T10:00:00.000Z', buyerMobileHash: "a3f9c2e1", sourceEventId: "", outcome: "RESCHEDULED", readinessCheckedBy: "acc-004", readinessCheckedAt: "2026-12-16T07:05:00.000Z", readinessConfirmedAt: "2026-12-16T07:05:00.000Z", meetingPointGeo: "{\"type\": \"Point\", \"coordinates\": [85.71, 20.17]}", buyerConfirmedAt: "2026-12-16T07:05:00.000Z", hostConfirmedAt: "2026-12-16T07:05:00.000Z", scheduledBy: "acc-004", buyerAttended: false, coordinatorAttended: false, nextActionDueAt: "2026-12-16T07:05:00.000Z", outcomeRecordedBy: "acc-004", outcomeRecordedAt: "2026-12-16T07:05:00.000Z", outcomeClientRequestId: "dar-004", previousVisitId: "vis-004", updatedAt: "2026-12-17T10:00:00.000Z" },
  { id: 'vis-005', listingId: 'lst-012', leadId: 'led-009', buyerId: 'acc-019', source: 'HUB_REQUEST', status: 'COMPLETED', requestedSlotAt: '2026-12-21T07:00:00.000Z', locationClear: true, hostAgreed: true, hostParty: 'OWNER', coordinatorAvailable: true, scheduledAt: '2026-12-21T07:00:00.000Z', meetingPointText: 'Bilikere grama panchayat gate', coordinatorType: 'FIELD_TEAM', coordinatorUserId: 'emp-007', buyerConfirmed: true, hostConfirmed: true, noShowParty: '', buyerFeedback: 'Good access road; will discuss with family.', mismatchFlag: false, complaintFlag: false, outcomeReason: '', nextAction: 'Follow up with buyer in 3 days', createdAt: '2026-12-17T03:00:00.000Z', buyerMobileHash: "7bd04e9a", sourceEventId: "", outcome: "FAILED", readinessCheckedBy: "acc-005", readinessCheckedAt: "2026-11-28T05:30:00.000Z", readinessConfirmedAt: "2026-11-28T05:30:00.000Z", meetingPointGeo: "{\"type\": \"Point\", \"coordinates\": [76.65, 12.18]}", buyerConfirmedAt: "2026-11-28T05:30:00.000Z", hostConfirmedAt: "2026-11-28T05:30:00.000Z", scheduledBy: "acc-005", buyerAttended: false, coordinatorAttended: false, nextActionDueAt: "2026-11-28T05:30:00.000Z", outcomeRecordedBy: "acc-005", outcomeRecordedAt: "2026-11-28T05:30:00.000Z", outcomeClientRequestId: "dar-005", previousVisitId: "vis-005", updatedAt: "2026-12-17T03:00:00.000Z" },
  { id: 'vis-006', listingId: 'lst-017', leadId: 'led-014', buyerId: 'acc-024', source: 'HUB_REQUEST', status: 'COMPLETED', requestedSlotAt: '2026-12-15T16:00:00.000Z', locationClear: true, hostAgreed: true, hostParty: 'OWNER', coordinatorAvailable: true, scheduledAt: '2026-12-15T16:00:00.000Z', meetingPointText: 'Mudimyal village tank gate', coordinatorType: 'FIELD_TEAM', coordinatorUserId: 'emp-007', buyerConfirmed: true, hostConfirmed: true, noShowParty: '', buyerFeedback: 'Wants to see the EC before deciding.', mismatchFlag: false, complaintFlag: false, outcomeReason: '', nextAction: 'Follow up with buyer in 3 days', createdAt: '2026-12-11T12:00:00.000Z', buyerMobileHash: "c51e88f0", sourceEventId: "", outcome: "COMPLETED", readinessCheckedBy: "acc-006", readinessCheckedAt: "2026-12-04T09:15:00.000Z", readinessConfirmedAt: "2026-12-04T09:15:00.000Z", meetingPointGeo: "{\"type\": \"Point\", \"coordinates\": [80.44, 16.31]}", buyerConfirmedAt: "2026-12-04T09:15:00.000Z", hostConfirmedAt: "2026-12-04T09:15:00.000Z", scheduledBy: "acc-006", buyerAttended: false, coordinatorAttended: false, nextActionDueAt: "2026-12-04T09:15:00.000Z", outcomeRecordedBy: "acc-006", outcomeRecordedAt: "2026-12-04T09:15:00.000Z", outcomeClientRequestId: "dar-006", previousVisitId: "vis-006", updatedAt: "2026-12-11T12:00:00.000Z" },
  { id: 'vis-007', listingId: 'lst-019', leadId: 'led-016', buyerId: 'acc-019', source: 'HUB_REQUEST', status: 'COMPLETED', requestedSlotAt: '2026-12-14T06:00:00.000Z', locationClear: true, hostAgreed: true, hostParty: 'OWNER', coordinatorAvailable: true, scheduledAt: '2026-12-14T06:00:00.000Z', meetingPointText: 'Karamadai Ranganathar temple gate', coordinatorType: 'FIELD_TEAM', coordinatorUserId: 'emp-007', buyerConfirmed: true, hostConfirmed: true, noShowParty: '', buyerFeedback: 'Land matches the photos.', mismatchFlag: false, complaintFlag: false, outcomeReason: '', nextAction: 'Follow up with buyer in 3 days', createdAt: '2026-12-10T02:00:00.000Z', buyerMobileHash: "a3f9c2e1", sourceEventId: "", outcome: "CANCELLED", readinessCheckedBy: "acc-007", readinessCheckedAt: "2026-12-11T11:40:00.000Z", readinessConfirmedAt: "2026-12-11T11:40:00.000Z", meetingPointGeo: "{\"type\": \"Point\", \"coordinates\": [85.71, 20.17]}", buyerConfirmedAt: "2026-12-11T11:40:00.000Z", hostConfirmedAt: "2026-12-11T11:40:00.000Z", scheduledBy: "acc-007", buyerAttended: false, coordinatorAttended: false, nextActionDueAt: "2026-12-11T11:40:00.000Z", outcomeRecordedBy: "acc-007", outcomeRecordedAt: "2026-12-11T11:40:00.000Z", outcomeClientRequestId: "dar-007", previousVisitId: "vis-007", updatedAt: "2026-12-10T02:00:00.000Z" },
  { id: 'vis-008', listingId: 'lst-024', leadId: 'led-021', buyerId: 'acc-024', source: 'HUB_REQUEST', status: 'COMPLETED', requestedSlotAt: '2026-12-20T15:00:00.000Z', locationClear: true, hostAgreed: true, hostParty: 'OWNER', coordinatorAvailable: true, scheduledAt: '2026-12-20T15:00:00.000Z', meetingPointText: 'Bilikere grama panchayat gate', coordinatorType: 'FIELD_TEAM', coordinatorUserId: 'emp-007', buyerConfirmed: true, hostConfirmed: true, noShowParty: '', buyerFeedback: 'Wants to see the EC before deciding.', mismatchFlag: false, complaintFlag: false, outcomeReason: '', nextAction: 'Follow up with buyer in 3 days', createdAt: '2026-12-16T11:00:00.000Z', buyerMobileHash: "7bd04e9a", sourceEventId: "", outcome: "NO_SHOW", readinessCheckedBy: "acc-008", readinessCheckedAt: "2026-12-16T07:05:00.000Z", readinessConfirmedAt: "2026-12-16T07:05:00.000Z", meetingPointGeo: "{\"type\": \"Point\", \"coordinates\": [76.65, 12.18]}", buyerConfirmedAt: "2026-12-16T07:05:00.000Z", hostConfirmedAt: "2026-12-16T07:05:00.000Z", scheduledBy: "acc-008", buyerAttended: false, coordinatorAttended: false, nextActionDueAt: "2026-12-16T07:05:00.000Z", outcomeRecordedBy: "acc-008", outcomeRecordedAt: "2026-12-16T07:05:00.000Z", outcomeClientRequestId: "dar-008", previousVisitId: "vis-008", updatedAt: "2026-12-16T11:00:00.000Z" },
  { id: 'vis-009', listingId: 'lst-026', leadId: 'led-023', buyerId: 'acc-019', source: 'HUB_REQUEST', status: 'REQUESTED', requestedSlotAt: '2026-12-19T05:00:00.000Z', locationClear: false, hostAgreed: false, hostParty: 'OWNER', coordinatorAvailable: false, scheduledAt: '', meetingPointText: '', coordinatorType: 'FIELD_TEAM', coordinatorUserId: '', buyerConfirmed: false, hostConfirmed: false, noShowParty: '', buyerFeedback: '', mismatchFlag: false, complaintFlag: false, outcomeReason: '', nextAction: 'Confirm slot with owner', createdAt: '2026-12-15T01:00:00.000Z', buyerMobileHash: "c51e88f0", sourceEventId: "", outcome: "RESCHEDULED", readinessCheckedBy: "acc-009", readinessCheckedAt: "2026-11-28T05:30:00.000Z", readinessConfirmedAt: "2026-11-28T05:30:00.000Z", meetingPointGeo: "{\"type\": \"Point\", \"coordinates\": [80.44, 16.31]}", buyerConfirmedAt: "2026-11-28T05:30:00.000Z", hostConfirmedAt: "2026-11-28T05:30:00.000Z", scheduledBy: "acc-009", buyerAttended: false, coordinatorAttended: false, nextActionDueAt: "2026-11-28T05:30:00.000Z", outcomeRecordedBy: "acc-009", outcomeRecordedAt: "2026-11-28T05:30:00.000Z", outcomeClientRequestId: "dar-001", previousVisitId: "vis-009", updatedAt: "2026-12-15T01:00:00.000Z" },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in siteVisitMeta.rules. */
export const siteVisitRules: BusinessRule[] = [
  {
    id: 'visit-host-party',
    type: 'guard',
    entity: 'siteVisit',
    description: 'SiteVisit.host_party',
    priority: 100,
    when: { any: [{ not: { field: 'hostAgreed', op: 'truthy' } }, { field: 'hostParty', op: 'notEmpty' }] },
    field: 'hostParty',
    message: 'Say who is hosting when the host has agreed (host_party)',
    tests: [
      { input: { hostAgreed: true, hostParty: '' }, expectErrors: ['hostParty'] },
      { input: { hostAgreed: true, hostParty: 'x' } },
    ],
  },
]

export const entity: Entity<SiteVisit> = {
  name: 'siteVisit',
  rows: siteVisits,
  spec: siteVisitSpec,
  rules: siteVisitRules,
  relations: [
    { field: 'listingId', to: 'listing' },
    { field: 'leadId', to: 'buyerLead' },
    { field: 'buyerId', to: 'account' },
    { field: 'coordinatorUserId', to: 'employee' },
    { field: 'readinessCheckedBy', to: 'account' },
    { field: 'scheduledBy', to: 'account' },
    { field: 'outcomeRecordedBy', to: 'account' },
    { field: 'outcomeClientRequestId', to: 'documentAccessRequest' },
    { field: 'previousVisitId', to: 'siteVisit' },
  ],
}
