/** DocumentAccessRequest — full-document request: login, sharing rule, payment and admin gate (Document Access; Document Access Control). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

export const DOC_REQUEST_STATUSES = ['PENDING_PAYMENT', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'EXPIRED'] as const

export type DocumentAccessRequest = {
  id: string
  docId: string
  listingId: string
  buyerId: string
  status: (typeof DOC_REQUEST_STATUSES)[number]
  paidServiceOrderId: string
  watermarkRef: string
  adminReason: string
  requestedAt: string
  decidedAt: string
  expiresAt: string
}

export const documentAccessRequestSpec: EntitySpec = {
  docId: { label: 'Document', required: true },
  listingId: { label: 'Listing', required: true },
  buyerId: { label: 'Buyer', required: true },
  adminReason: { label: 'Admin reason', max: 1000 },
}

const REVIEW = ['ADMIN', 'VERIFIER', 'VERIFICATION_LEAD', 'SUPPORT'] as const

export const documentAccessRequestMeta: EntityMeta = {
  key: 'documentAccessRequest',
  label: 'Document access request',
  labelPlural: 'Document access requests',
  titleField: 'docId',
  statusField: 'status',
  spec: documentAccessRequestSpec,
  fields: [
    { key: 'docId', input: 'ref', ref: 'listingDocument' },
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'buyerId', input: 'ref', ref: 'account' },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'paidServiceOrderId', input: 'ref', ref: 'paidServiceOrder', locked: true },
    { key: 'watermarkRef', input: 'readonly', locked: true },
    { key: 'adminReason', input: 'textarea', staffOnly: true, locked: true },
    { key: 'expiresAt', input: 'readonly', locked: true },
  ],
  transitions: [
    { action: 'payment_received', label: 'Payment received', from: ['PENDING_PAYMENT'], to: 'UNDER_REVIEW', actors: ['SYSTEM', 'FINANCE', 'BUYER'], prdRef: 'Document Access §17; PD-002 paid package' },
    { action: 'approve', label: 'Approve & deliver (watermarked)', from: ['UNDER_REVIEW'], to: 'APPROVED', actors: REVIEW, set: { decidedAt: { now: true }, expiresAt: { daysFromNow: 30 }, watermarkRef: { template: 'WM-{buyerId}-{docId}' } }, effects: [{ kind: 'create', entity: 'notification', values: { recipientAccountId: { field: 'buyerId' }, title: { literal: 'Document ready' }, body: { literal: 'Your watermarked document is ready to open. Access ends after the bundle period.' }, link: { literal: '/buyer/requests' }, read: { literal: false } } }], tone: 'primary', prdRef: 'Document Access FR-003, FR-004, FR-006 (30 days placeholder)' },
    { action: 'reject', label: 'Reject', from: ['UNDER_REVIEW'], to: 'REJECTED', actors: REVIEW, inputs: ['adminReason'], guards: [{ field: 'adminReason', op: 'minLength', value: 20, message: 'A rejection needs a reason of at least 20 characters' }], set: { decidedAt: { now: true } }, effects: [{ kind: 'create', entity: 'notification', values: { recipientAccountId: { field: 'buyerId' }, title: { literal: 'Document request not approved' }, body: { field: 'adminReason' }, link: { literal: '/buyer/requests' }, read: { literal: false } } }], tone: 'danger', prdRef: 'Document Access §17' },
    { action: 'expire', label: 'Expire', from: ['PENDING_PAYMENT', 'APPROVED'], to: 'EXPIRED', actors: ['SYSTEM', 'ADMIN'], prdRef: 'Document Access §17' },
  ],
  rules: [
    { kind: 'guard', id: 'dar-buyer-not-owner', require: [{ field: 'buyerId', op: 'truthy' }], message: 'Full documents need a signed-in, OTP-verified buyer', prdRef: 'Document Access summary' },
  ],
  prd: ['buyer-document-access', 'seller-document-control'],
  idPrefix: 'dar',
}

export const documentAccessRequests: DocumentAccessRequest[] = [
  { id: 'dar-001', docId: 'doc-002', listingId: 'lst-001', buyerId: 'acc-002', status: 'UNDER_REVIEW', paidServiceOrderId: 'pso-001', watermarkRef: '', adminReason: '', requestedAt: '2026-12-03T10:05:00.000Z', decidedAt: '', expiresAt: '' },
  { id: 'dar-002', docId: 'doc-004', listingId: 'lst-002', buyerId: 'acc-005', status: 'APPROVED', paidServiceOrderId: 'pso-002', watermarkRef: 'WM-acc-005-doc-004', adminReason: '', requestedAt: '2026-11-26T09:00:00.000Z', decidedAt: '2026-11-27T05:00:00.000Z', expiresAt: '2026-12-04T05:00:00.000Z' },
  { id: 'dar-003', docId: 'doc-001', listingId: 'lst-001', buyerId: 'acc-005', status: 'PENDING_PAYMENT', paidServiceOrderId: 'pso-003', watermarkRef: '', adminReason: '', requestedAt: '2026-12-17T09:00:00.000Z', decidedAt: '', expiresAt: '' },
]
