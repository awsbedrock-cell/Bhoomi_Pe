/**
 * RecheckRequest — An owner asking for another check.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Post-Purchase Monitoring Reports).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const RECHECK_REQUEST_STATUSES = ['SUBMITTED', 'SCHEDULED', 'COMPLETED', 'CANCELLED'] as const

export type RecheckRequest = {
  id: string
  listingId: string
  ownerId: string
  note: string
  status: (typeof RECHECK_REQUEST_STATUSES)[number]
  createdAt: string
  updatedAt: string
}

export const recheckRequestSpec: EntitySpec = {
  listingId: { label: "Listing", required: true },
  ownerId: { label: "Owner", required: true },
  note: { label: "Note", max: 500 },
  status: { label: "Status", required: true, enum: RECHECK_REQUEST_STATUSES },
  createdAt: { label: "Created at", required: true },
  updatedAt: { label: "Updated at", required: true },
  id: { label: 'Id', required: true },
}

export const recheckRequestMeta: EntityMeta = {
  key: 'recheckRequest',
  table: 'RecheckRequest',
  label: "Recheck request",
  labelPlural: "Recheck requests",
  titleField: 'status',
  statusField: 'status',
  spec: recheckRequestSpec,
  fields: [
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'ownerId', input: 'ref', ref: 'account' },
    { key: 'note', input: 'textarea' },
    { key: 'status', input: 'select', options: RECHECK_REQUEST_STATUSES, locked: true },
    { key: 'createdAt', input: 'datetime', locked: true },
    { key: 'updatedAt', input: 'datetime', locked: true },
  ],
  transitions: [
    { action: 'cancel', label: 'Cancel', from: ['SUBMITTED', 'SCHEDULED'], to: 'CANCELLED', actors: ['SUPPORT', 'ADMIN'], set: { updatedAt: { now: true } }, tone: 'danger', prdRef: 'Monitoring US-004' },
    { action: 'plan', label: 'Plan the visit', from: ['SUBMITTED'], to: 'SCHEDULED', actors: ['SUPPORT', 'ADMIN'], set: { updatedAt: { now: true } }, effects: [{ kind: 'create', entity: 'notification', values: { recipientAccountId: { field: 'ownerId' }, title: { literal: 'Your extra visit is planned' }, body: { literal: 'We will send a report after the visit.' }, link: { literal: '/buyer/monitoring' }, read: { literal: false } } }], tone: 'primary', prdRef: 'Monitoring US-004' },
  ],
  rules: [],
  prd: ['post-purchase-monitoring-reports'],
  idPrefix: 'rre',
}

export const recheckRequests: RecheckRequest[] = [
  { id: "rre-001", listingId: "lst-001", ownerId: "acc-001", note: "Called the buyer; will visit on Saturday.", status: "SUBMITTED", createdAt: "2026-11-28T05:30:00.000Z", updatedAt: "2026-11-28T05:30:00.000Z" },
  { id: "rre-002", listingId: "lst-003", ownerId: "acc-004", note: "Owner confirmed boundary stones on the north side.", status: "SCHEDULED", createdAt: "2026-12-04T09:15:00.000Z", updatedAt: "2026-12-04T09:15:00.000Z" },
  { id: "rre-003", listingId: "lst-020", ownerId: "acc-009", note: "Waiting for the clear scan from the seller.", status: "COMPLETED", createdAt: "2026-12-11T11:40:00.000Z", updatedAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<RecheckRequest> = {
  name: 'recheckRequest',
  rows: recheckRequests,
  spec: recheckRequestSpec,
  rules: [],
  relations: [
    { field: 'listingId', to: 'listing' },
    { field: 'ownerId', to: 'account' },
  ],
}
