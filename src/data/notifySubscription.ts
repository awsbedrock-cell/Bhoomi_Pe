/** NotifySubscription — a buyer asks to be told when an under-review document becomes available (Document Access FR-005). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type NotifySubscription = {
  id: string
  docId: string
  listingId: string
  accountId: string
  sessionId: string
  status: 'ACTIVE' | 'SENT'
  createdAt: string
  buyerId: string
  documentType: string
  subscribedAt: string
}

export const notifySubscriptionSpec: EntitySpec = {
  docId: { label: 'Document', required: true },
  listingId: { label: 'Listing', required: true },
  buyerId: { label: "Buyer" },
  documentType: { label: "Document type" },
  subscribedAt: { label: "Subscribed at" },
  id: { label: 'Id', required: true },
  accountId: { label: 'Account' },
  sessionId: { label: 'Session' },
  status: { label: 'Status' },
  createdAt: { label: 'Created at', type: 'date' },
}

export const notifySubscriptionMeta: EntityMeta = {
  key: 'notifySubscription',
  table: 'DocumentNotifySubscription',
  label: 'Notify-me request',
  labelPlural: 'Notify-me requests',
  titleField: 'docId',
  statusField: 'status',
  spec: notifySubscriptionSpec,
  fields: [
    { key: 'docId', input: 'ref', ref: 'listingDocument' },
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'accountId', input: 'ref', ref: 'account' },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'buyerId', input: 'ref', ref: 'account', locked: true },
    { key: 'documentType', input: 'text', locked: true },
    { key: 'subscribedAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['buyer-document-access'],
  idPrefix: 'nsb',
}

export const notifySubscriptions: NotifySubscription[] = [
  { id: 'nsb-001', docId: 'doc-003', listingId: 'lst-001', accountId: 'acc-002', sessionId: '', status: 'ACTIVE', createdAt: '2026-12-04T06:00:00.000Z', buyerId: "acc-002", documentType: "OTHER", subscribedAt: "2026-12-04T06:00:00.000Z" },
]

export const entity: Entity<NotifySubscription> = {
  name: 'notifySubscription',
  rows: notifySubscriptions,
  spec: notifySubscriptionSpec,
  rules: [],
  relations: [
    { field: 'docId', to: 'listingDocument' },
    { field: 'listingId', to: 'listing' },
    { field: 'accountId', to: 'account' },
    { field: 'buyerId', to: 'account' },
  ],
}
