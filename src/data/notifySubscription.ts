/** NotifySubscription — a buyer asks to be told when an under-review document becomes available (Document Access FR-005). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

export type NotifySubscription = {
  id: string
  docId: string
  listingId: string
  accountId: string
  sessionId: string
  status: 'ACTIVE' | 'SENT'
  createdAt: string
}

export const notifySubscriptionSpec: EntitySpec = {
  docId: { label: 'Document', required: true },
  listingId: { label: 'Listing', required: true },
}

export const notifySubscriptionMeta: EntityMeta = {
  key: 'notifySubscription',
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
  ],
  transitions: [],
  rules: [],
  prd: ['buyer-document-access'],
  idPrefix: 'nsb',
}

export const notifySubscriptions: NotifySubscription[] = [
  { id: 'nsb-001', docId: 'doc-003', listingId: 'lst-001', accountId: 'acc-002', sessionId: '', status: 'ACTIVE', createdAt: '2026-12-04T06:00:00.000Z' },
]
