/** MonitoringSubscription — remote monitoring for one property; activated by Admin after ownership, area and payment checks (Remote Monitoring Operations). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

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
}

export const monitoringSubscriptionSpec: EntitySpec = {
  listingId: { label: 'Property', required: true },
  planName: { label: 'Plan', required: true, min: 3, max: 60 },
  visitFrequency: { label: 'Visit frequency', required: true, enum: VISIT_FREQUENCIES },
  limitationNote: { label: 'Limitation note', max: 500 },
  endedReason: { label: 'End reason', max: 500 },
}

const OPS = ['ADMIN', 'FIELD_AGENT'] as const

export const monitoringSubscriptionMeta: EntityMeta = {
  key: 'monitoringSubscription',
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
    { key: 'limitationNote', input: 'textarea', staffOnly: true },
    { key: 'opsOwnerId', input: 'ref', ref: 'employee', staffOnly: true },
    { key: 'paidServiceOrderId', input: 'ref', ref: 'paidServiceOrder', locked: true },
    { key: 'startDate', input: 'date', locked: true },
    { key: 'endedReason', input: 'textarea', locked: true },
  ],
  transitions: [
    { action: 'request_authority', label: 'Request ownership proof', from: ['PENDING_SETUP'], to: 'AUTHORITY_PENDING', actors: OPS, set: { ownershipStatus: { literal: 'PROOF_REQUESTED' } }, prdRef: 'Remote Monitoring §17' },
    { action: 'mark_unserviceable', label: 'Area not serviceable', from: ['PENDING_SETUP', 'AUTHORITY_PENDING'], to: 'NOT_SERVICEABLE', actors: OPS, tone: 'danger', prdRef: 'Remote Monitoring §17' },
    { action: 'await_payment', label: 'Ownership OK — await payment', from: ['AUTHORITY_PENDING', 'PENDING_SETUP'], to: 'PAYMENT_PENDING', actors: ['ADMIN'], guards: [{ field: 'ownershipStatus', op: 'in', value: ['VERIFIED', 'ACCEPTED_LIMITED'], message: 'Decide ownership first (verified or accepted with limits)' }, { field: 'serviceable', op: 'truthy', message: 'The area check must pass' }], prdRef: 'Remote Monitoring §17' },
    { action: 'activate', label: 'Activate monitoring', from: ['PAYMENT_PENDING'], to: 'ACTIVE', actors: ['ADMIN'], guards: [{ field: 'paidServiceOrderId', op: 'truthy', message: 'A paid service order must exist (Paid Services)' }, { field: 'opsOwnerId', op: 'truthy', message: 'Assign an ops owner' }], set: { startDate: { now: true } }, tone: 'primary', prdRef: 'Remote Monitoring summary' },
    { action: 'end', label: 'End monitoring', from: ['ACTIVE'], to: 'ENDED', actors: ['ADMIN'], inputs: ['endedReason'], guards: [{ field: 'endedReason', op: 'minLength', value: 5, message: 'Give an end reason' }], tone: 'danger', prdRef: 'Remote Monitoring §17' },
  ],
  rules: [
    { kind: 'guard', id: 'mon-limited-note', when: [{ field: 'limited', op: 'truthy' }], require: [{ field: 'limitationNote', op: 'minLength', value: 10 }], message: 'A limited subscription needs a limitation note', prdRef: 'MonitoringSubscription.limitation_note' },
  ],
  prd: ['admin-remote-monitoring-ops', 'buyer-monitoring-reports'],
  idPrefix: 'mon',
}

export const monitoringSubscriptions: MonitoringSubscription[] = [
  { id: 'mon-001', listingId: 'lst-001', ownerUserId: 'acc-001', source: 'OWNER_REQUEST', planName: 'Standard field monitoring', visitFrequency: 'QUARTERLY', status: 'ACTIVE', ownershipStatus: 'VERIFIED', serviceable: true, limited: false, limitationNote: '', opsOwnerId: 'emp-007', paidServiceOrderId: 'pso-004', startDate: '2026-11-15T00:00:00.000Z', endedReason: '', createdAt: '2026-11-10T06:00:00.000Z' },
  { id: 'mon-002', listingId: 'lst-003', ownerUserId: 'acc-004', source: 'SUPPORT_CREATED', planName: 'Standard field monitoring', visitFrequency: 'MONTHLY', status: 'AUTHORITY_PENDING', ownershipStatus: 'PROOF_REQUESTED', serviceable: true, limited: false, limitationNote: '', opsOwnerId: '', paidServiceOrderId: '', startDate: '', endedReason: '', createdAt: '2026-12-08T06:00:00.000Z' },
  { id: 'mon-003', listingId: 'lst-011', ownerUserId: 'acc-009', source: 'OWNER_REQUEST', planName: 'Standard field monitoring', visitFrequency: 'QUARTERLY', status: 'ACTIVE', ownershipStatus: 'VERIFIED', serviceable: true, limited: false, limitationNote: '', opsOwnerId: 'emp-007', paidServiceOrderId: '', startDate: '2026-11-08T06:00:00.000Z', endedReason: '', createdAt: '2026-11-03T06:00:00.000Z' },
  { id: 'mon-004', listingId: 'lst-012', ownerUserId: 'acc-010', source: 'OWNER_REQUEST', planName: 'Standard field monitoring', visitFrequency: 'QUARTERLY', status: 'ACTIVE', ownershipStatus: 'VERIFIED', serviceable: true, limited: false, limitationNote: '', opsOwnerId: 'emp-007', paidServiceOrderId: '', startDate: '2026-11-08T06:00:00.000Z', endedReason: '', createdAt: '2026-11-03T06:00:00.000Z' },
]
