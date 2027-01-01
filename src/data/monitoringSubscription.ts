/** MonitoringSubscription — remote monitoring for one property; activated by Admin after ownership, area and payment checks (Remote Monitoring Operations). */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const MONITORING_STATUSES = ['PENDING_SETUP', 'AUTHORITY_PENDING', 'PAYMENT_PENDING', 'NOT_SERVICEABLE', 'ACTIVE', 'ENDED'] as const
export const OWNERSHIP_STATUSES = ['NOT_CHECKED', 'PROOF_REQUESTED', 'VERIFIED', 'ACCEPTED_LIMITED'] as const
export const MONITORING_SOURCES = ['OWNER_REQUEST', 'SUPPORT_CREATED', 'ADMIN_ACTIVATED'] as const
export const VISIT_FREQUENCIES = ['MONTHLY', 'QUARTERLY', 'HALF_YEARLY'] as const

export type MonitoringSubscription = {
  id: string
  listingId: string
  ownerUserId: string
  source: (typeof MONITORING_SOURCES)[number]
  planName: string
  visitFrequency: (typeof VISIT_FREQUENCIES)[number]
  status: (typeof MONITORING_STATUSES)[number]
  ownershipStatus: (typeof OWNERSHIP_STATUSES)[number]
  serviceable: boolean
  limited: boolean
  limitationNote: string
  opsOwnerId: string
  paidServiceOrderId: string
  startDate: string
  endedReason: string
  createdAt: string
  requestedBy: string
  planId: string
  ownershipReason: string
  ownershipDecidedBy: string
  capacityConfirmedAt: string
  capacityNote: string
  scopeAckVersion: string
  scopeAckAt: string
  activatedBy: string
  activatedAt: string
  endedAt: string
  updatedAt: string
}

export const monitoringSubscriptionSpec: EntitySpec = {
  listingId: { label: 'Property', required: true },
  planName: { label: 'Plan', required: true, min: 3, max: 60 },
  visitFrequency: { label: 'Visit frequency', required: true, enum: VISIT_FREQUENCIES },
  limitationNote: { label: 'Limitation note', max: 500 },
  endedReason: { label: 'End reason', max: 500 },
  requestedBy: { label: "Requested by" },
  planId: { label: "Plan" },
  ownershipReason: { label: "Ownership reason" },
  ownershipDecidedBy: { label: "Ownership decided by" },
  capacityConfirmedAt: { label: "Capacity confirmed at" },
  capacityNote: { label: "Capacity note" },
  scopeAckVersion: { label: "Scope ack version" },
  scopeAckAt: { label: "Scope ack at" },
  activatedBy: { label: "Activated by" },
  activatedAt: { label: "Activated at" },
  endedAt: { label: "Ended at" },
  updatedAt: { label: "Updated at" },
  id: { label: 'Id', required: true },
  ownerUserId: { label: 'Owner user' },
  source: { label: 'Source', enum: MONITORING_SOURCES },
  status: { label: 'Status', enum: MONITORING_STATUSES },
  ownershipStatus: { label: 'Ownership status', enum: OWNERSHIP_STATUSES },
  serviceable: { label: 'Serviceable' },
  limited: { label: 'Limited' },
  opsOwnerId: { label: 'Ops owner' },
  paidServiceOrderId: { label: 'Paid service order' },
  startDate: { label: 'Start date', type: 'date' },
  createdAt: { label: 'Created at', type: 'date' },
}

const OPS = ['ADMIN', 'SUPPORT'] as const

export const monitoringSubscriptionMeta: EntityMeta = {
  key: 'monitoringSubscription',
  table: 'MonitoringSubscription',
  label: 'Monitoring subscription',
  labelPlural: 'Monitoring subscriptions',
  titleField: 'listingId',
  statusField: 'status',
  spec: monitoringSubscriptionSpec,
  fields: [
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'ownerUserId', input: 'ref', ref: 'account' },
    { key: 'source', input: 'select', options: MONITORING_SOURCES },
    { key: 'planName', input: 'text' },
    { key: 'visitFrequency', input: 'select', options: VISIT_FREQUENCIES },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'ownershipStatus', input: 'select', options: OWNERSHIP_STATUSES, staffOnly: true },
    { key: 'serviceable', input: 'checkbox', staffOnly: true },
    { key: 'limited', input: 'checkbox', staffOnly: true },
    { key: 'limitationNote', input: 'textarea' },
    { key: 'opsOwnerId', input: 'ref', ref: 'employee', staffOnly: true },
    { key: 'paidServiceOrderId', input: 'ref', ref: 'paidServiceOrder', locked: true },
    { key: 'startDate', input: 'date', locked: true },
    { key: 'endedReason', input: 'textarea', locked: true },
    { key: 'requestedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'planId', input: 'text', locked: true },
    { key: 'ownershipReason', input: 'textarea', locked: true },
    { key: 'ownershipDecidedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'capacityConfirmedAt', input: 'datetime', locked: true },
    { key: 'capacityNote', input: 'textarea', locked: true },
    { key: 'scopeAckVersion', input: 'text', locked: true },
    { key: 'scopeAckAt', input: 'datetime', locked: true },
    { key: 'activatedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'activatedAt', input: 'datetime', locked: true },
    { key: 'endedAt', input: 'datetime', locked: true },
    { key: 'updatedAt', input: 'datetime', locked: true },
  ],
  transitions: [
    { action: 'confirm_capacity', label: 'Confirm a team is free', from: ['PENDING_SETUP', 'AUTHORITY_PENDING', 'PAYMENT_PENDING'], to: { field: 'status' }, actors: ['ADMIN', 'SUPPORT'], inputs: ['opsOwnerId', 'capacityNote'], guards: [{ field: 'opsOwnerId', op: 'truthy', message: 'Pick who looks after this plan' }], set: { capacityConfirmedAt: { now: true } }, prdRef: 'Monitoring TR-008' },
    { action: 'ownership_limited', label: 'Accept with limits', from: ['PENDING_SETUP', 'AUTHORITY_PENDING'], to: { field: 'status' }, actors: ['ADMIN'], inputs: ['ownershipReason', 'limitationNote'], guards: [{ field: 'ownershipReason', op: 'minLength', value: 10, message: 'Write what you checked (at least 10 characters)' }, { field: 'limitationNote', op: 'minLength', value: 10, message: 'Write what we cannot promise (at least 10 characters)' }], set: { ownershipStatus: { literal: 'ACCEPTED_LIMITED' }, limited: { literal: true }, ownershipDecidedBy: { field: '_actorId' } }, prdRef: 'Monitoring TR-002' },
    { action: 'ownership_ok', label: 'Ownership checked', from: ['PENDING_SETUP', 'AUTHORITY_PENDING'], to: { field: 'status' }, actors: ['ADMIN'], inputs: ['ownershipReason'], guards: [{ field: 'ownershipReason', op: 'minLength', value: 10, message: 'Write what you checked (at least 10 characters)' }], set: { ownershipStatus: { literal: 'VERIFIED' }, ownershipDecidedBy: { field: '_actorId' } }, prdRef: 'Monitoring TR-002' },
    { action: 'request_authority', label: 'Ask for ownership proof', from: ['PENDING_SETUP'], to: 'AUTHORITY_PENDING', actors: ['ADMIN'], inputs: ['ownershipReason'], guards: [{ field: 'ownershipReason', op: 'minLength', value: 10, message: 'Write what is missing (at least 10 characters)' }], set: { ownershipDecidedBy: { field: '_actorId' }, ownershipStatus: { literal: 'PROOF_REQUESTED' } }, prdRef: 'Remote Monitoring §17', effects: [{ kind: 'create', entity: 'notification', when: [{ field: 'ownerUserId', op: 'truthy' }], values: { recipientAccountId: { field: 'ownerUserId' }, title: { literal: 'We need proof that the land is yours' }, body: { literal: 'Open monitoring and add a sale deed or mutation record.' }, link: { literal: '/buyer/monitoring' }, read: { literal: false } } }] },
    { action: 'mark_unserviceable', label: 'Area not serviceable', from: ['PENDING_SETUP', 'AUTHORITY_PENDING'], to: 'NOT_SERVICEABLE', actors: OPS, tone: 'danger', prdRef: 'Remote Monitoring §17', effects: [{ kind: 'create', entity: 'notification', when: [{ field: 'ownerUserId', op: 'truthy' }], values: { recipientAccountId: { field: 'ownerUserId' }, title: { literal: 'Monitoring is not available in your area yet' }, body: { literal: 'We will tell you when it starts there.' }, link: { literal: '/buyer/monitoring' }, read: { literal: false } } }] },
    { action: 'await_payment', label: 'Ownership OK — await payment', from: ['AUTHORITY_PENDING', 'PENDING_SETUP'], to: 'PAYMENT_PENDING', actors: ['ADMIN'], guards: [{ field: 'ownershipStatus', op: 'in', value: ['VERIFIED', 'ACCEPTED_LIMITED'], message: 'Decide ownership first (verified or accepted with limits)' }, { field: 'serviceable', op: 'truthy', message: 'The area check must pass' }], prdRef: 'Remote Monitoring §17' },
    { action: 'activate', label: 'Activate monitoring', from: ['PAYMENT_PENDING'], to: 'ACTIVE', actors: ['ADMIN'], guards: [{ field: 'serviceable', op: 'truthy', message: 'The area check must pass' }, { field: 'scopeAckAt', op: 'truthy', message: 'The owner has not accepted what monitoring covers' }, { field: 'capacityConfirmedAt', op: 'truthy', message: 'Confirm a team is free first' }, { field: 'opsOwnerId', op: 'truthy', message: 'Assign an ops owner' }], set: { activatedBy: { field: '_actorId' }, activatedAt: { now: true }, startDate: { now: true } }, tone: 'primary', prdRef: 'Remote Monitoring summary', related: [{ entity: 'paidServiceOrder', foreignKey: 'id', localKey: 'paidServiceOrderId', where: [{ field: 'paymentBasis', op: 'in', value: ['PAID', 'WAIVED'] }], expect: 'some', message: 'The plan is not paid or waived yet' }], effects: [{ kind: 'create', entity: 'monitoringFieldTask', values: { subscriptionId: { field: 'id' }, listingId: { field: 'listingId' }, kind: { literal: 'SETUP_WALK' }, dueDate: { daysFromNow: 7 }, assignedTo: { literal: '' }, status: { literal: 'SCHEDULED' }, requestedByOwner: { literal: false }, createdBy: { field: '_actorId' } } }, { kind: 'create', entity: 'monitoringFieldTask', values: { subscriptionId: { field: 'id' }, listingId: { field: 'listingId' }, kind: { literal: 'ROUTINE' }, dueDate: { daysFromNow: 90 }, assignedTo: { literal: '' }, status: { literal: 'SCHEDULED' }, requestedByOwner: { literal: false }, createdBy: { field: '_actorId' } } }, { kind: 'create', entity: 'notification', when: [{ field: 'ownerUserId', op: 'truthy' }], values: { recipientAccountId: { field: 'ownerUserId' }, title: { literal: 'Monitoring of your land has started' }, body: { literal: 'The first visit is within 7 days.' }, link: { literal: '/buyer/monitoring' }, read: { literal: false } } }] },
    { action: 'end', label: 'End monitoring', from: ['ACTIVE'], to: 'ENDED', actors: ['ADMIN'], inputs: ['endedReason'], guards: [{ field: 'endedReason', op: 'minLength', value: 5, message: 'Give an end reason' }], tone: 'danger', prdRef: 'Remote Monitoring §17', effects: [{ kind: 'create', entity: 'notification', when: [{ field: 'ownerUserId', op: 'truthy' }], values: { recipientAccountId: { field: 'ownerUserId' }, title: { literal: 'Monitoring of your land has ended' }, body: { template: '{endedReason}' }, link: { literal: '/buyer/monitoring' }, read: { literal: false } } }], set: { endedAt: { now: true } } },
  ],
  rules: [
    { kind: 'compute', id: 'mon-next', field: 'nextStep', label: 'What happens next', cases: [
      { when: [{ field: 'status', op: 'eq', value: 'PENDING_SETUP' }], value: { literal: "We check the area, the ownership and a free field person." } },
      { when: [{ field: 'status', op: 'eq', value: 'AUTHORITY_PENDING' }], value: { literal: "Please add a paper that shows the land is yours." } },
      { when: [{ field: 'status', op: 'eq', value: 'PAYMENT_PENDING' }], value: { literal: "Pay the fee to start the visits." } },
      { when: [{ field: 'status', op: 'eq', value: 'ACTIVE' }], value: { literal: "The next visit report comes here after our team has checked it." } },
      { when: [{ field: 'status', op: 'eq', value: 'NOT_SERVICEABLE' }], value: { literal: "We do not serve this area yet. We saved your interest." } },
    ], otherwise: { literal: "Monitoring has ended. You can ask for it again." }, prdRef: 'Monitoring TR-017' },
  ],
  prd: ['admin-remote-monitoring-ops', 'buyer-monitoring-reports'],
  idPrefix: 'mon',
}

export const monitoringSubscriptions: MonitoringSubscription[] = [
  { id: 'mon-001', listingId: 'lst-001', ownerUserId: 'acc-001', source: 'OWNER_REQUEST', planName: 'Standard field monitoring', visitFrequency: 'QUARTERLY', status: 'ACTIVE', ownershipStatus: 'VERIFIED', serviceable: true, limited: false, limitationNote: '', opsOwnerId: 'emp-007', paidServiceOrderId: 'pso-004', startDate: '2026-11-15T00:00:00.000Z', endedReason: '', createdAt: '2026-11-10T06:00:00.000Z', requestedBy: "acc-001", planId: "", ownershipReason: "Checked against the ROR and seller documents.", ownershipDecidedBy: "acc-001", capacityConfirmedAt: "2026-11-28T05:30:00.000Z", capacityNote: "Called the buyer; will visit on Saturday.", scopeAckVersion: "v1", scopeAckAt: "2026-11-28T05:30:00.000Z", activatedBy: "acc-001", activatedAt: "2026-11-28T05:30:00.000Z", endedAt: "2026-11-28T05:30:00.000Z", updatedAt: "2026-11-10T06:00:00.000Z" },
  { id: 'mon-002', listingId: 'lst-003', ownerUserId: 'acc-004', source: 'SUPPORT_CREATED', planName: 'Standard field monitoring', visitFrequency: 'MONTHLY', status: 'AUTHORITY_PENDING', ownershipStatus: 'PROOF_REQUESTED', serviceable: true, limited: false, limitationNote: '', opsOwnerId: '', paidServiceOrderId: '', startDate: '', endedReason: '', createdAt: '2026-12-08T06:00:00.000Z', requestedBy: "acc-002", planId: "", ownershipReason: "Duplicate of an earlier entry; merged.", ownershipDecidedBy: "acc-002", capacityConfirmedAt: "2026-12-04T09:15:00.000Z", capacityNote: "Owner confirmed boundary stones on the north side.", scopeAckVersion: "v1", scopeAckAt: "2026-12-04T09:15:00.000Z", activatedBy: "acc-002", activatedAt: "2026-12-04T09:15:00.000Z", endedAt: "2026-12-04T09:15:00.000Z", updatedAt: "2026-12-08T06:00:00.000Z" },
  { id: 'mon-003', listingId: 'lst-020', ownerUserId: 'acc-009', source: 'OWNER_REQUEST', planName: 'Standard field monitoring', visitFrequency: 'QUARTERLY', status: 'ACTIVE', ownershipStatus: 'VERIFIED', serviceable: true, limited: false, limitationNote: '', opsOwnerId: 'emp-007', paidServiceOrderId: '', startDate: '2026-11-08T06:00:00.000Z', endedReason: '', createdAt: '2026-11-03T06:00:00.000Z', requestedBy: "acc-003", planId: "", ownershipReason: "Customer asked by phone; recorded by support.", ownershipDecidedBy: "acc-003", capacityConfirmedAt: "", capacityNote: "Waiting for the clear scan from the seller.", scopeAckVersion: "v1", scopeAckAt: "", activatedBy: "acc-003", activatedAt: "", endedAt: "", updatedAt: "2026-11-03T06:00:00.000Z" },
  { id: 'mon-004', listingId: 'lst-011', ownerUserId: 'acc-010', source: 'OWNER_REQUEST', planName: 'Standard field monitoring', visitFrequency: 'QUARTERLY', status: 'ACTIVE', ownershipStatus: 'VERIFIED', serviceable: true, limited: false, limitationNote: '', opsOwnerId: 'emp-007', paidServiceOrderId: '', startDate: '2026-11-08T06:00:00.000Z', endedReason: '', createdAt: '2026-11-03T06:00:00.000Z', requestedBy: "acc-004", planId: "", ownershipReason: "Documents did not match the listing details.", ownershipDecidedBy: "acc-004", capacityConfirmedAt: "2026-12-16T07:05:00.000Z", capacityNote: "Escalated to the verification lead.", scopeAckVersion: "v1", scopeAckAt: "2026-12-16T07:05:00.000Z", activatedBy: "acc-004", activatedAt: "2026-12-16T07:05:00.000Z", endedAt: "2026-12-16T07:05:00.000Z", updatedAt: "2026-11-03T06:00:00.000Z" },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in monitoringSubscriptionMeta.rules. */
export const monitoringSubscriptionRules: BusinessRule[] = [
  {
    id: 'mon-limited-note',
    type: 'guard',
    entity: 'monitoringSubscription',
    description: 'MonitoringSubscription.limitation_note',
    priority: 100,
    when: { any: [{ not: { field: 'limited', op: 'truthy' } }, { field: 'limitationNote', op: 'matches', value: '^\\s*\\S[\\s\\S]{8,}\\S\\s*$' }] },
    field: 'limitationNote',
    message: 'A limited subscription needs a limitation note',
    tests: [
      { input: { limited: true, limitationNote: '' }, expectErrors: ['limitationNote'] },
      { input: { limited: true, limitationNote: 'aaaaaaaaaa' } },
    ],
  },
]

export const entity: Entity<MonitoringSubscription> = {
  name: 'monitoringSubscription',
  rows: monitoringSubscriptions,
  spec: monitoringSubscriptionSpec,
  rules: monitoringSubscriptionRules,
  relations: [
    { field: 'listingId', to: 'listing' },
    { field: 'ownerUserId', to: 'account' },
    { field: 'opsOwnerId', to: 'employee' },
    { field: 'paidServiceOrderId', to: 'paidServiceOrder' },
    { field: 'requestedBy', to: 'account' },
    { field: 'ownershipDecidedBy', to: 'account' },
    { field: 'activatedBy', to: 'account' },
    { field: 'planId', to: 'monitoringPlan' },
  ],
}
