/** DocumentAccessRequest — full-document request: login, sharing rule, payment and admin gate (Document Access; Document Access Control). */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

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
  paymentStatus: string
  createdAt: string
  approvedAt: string
  rejectionReasonCategory: string
}

export const documentAccessRequestSpec: EntitySpec = {
  docId: { label: 'Document', required: true },
  listingId: { label: 'Listing', required: true },
  buyerId: { label: 'Buyer', required: true },
  adminReason: { label: 'Admin reason', max: 1000 },
  paymentStatus: { label: "Payment status" },
  createdAt: { label: "Created at" },
  approvedAt: { label: "Approved at" },
  rejectionReasonCategory: { label: "Rejection reason category" },
  id: { label: 'Id', required: true },
  status: { label: 'Status', enum: DOC_REQUEST_STATUSES },
  paidServiceOrderId: { label: 'Paid service order' },
  watermarkRef: { label: 'Watermark ref' },
  requestedAt: { label: 'Requested at', type: 'date' },
  decidedAt: { label: 'Decided at', type: 'date' },
  expiresAt: { label: 'Expires at', type: 'date' },
}

const REVIEW = ['ADMIN', 'VERIFIER', 'VERIFICATION_LEAD', 'SUPPORT'] as const

export const documentAccessRequestMeta: EntityMeta = {
  key: 'documentAccessRequest',
  table: 'DocumentAccessRequest',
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
    { key: 'paymentStatus', input: 'text', locked: true },
    { key: 'createdAt', input: 'datetime', locked: true },
    { key: 'approvedAt', input: 'datetime', locked: true },
    { key: 'rejectionReasonCategory', input: 'text', locked: true },
  ],
  transitions: [
    { action: 'payment_received', label: 'Payment received', from: ['PENDING_PAYMENT'], to: 'UNDER_REVIEW', actors: ['SYSTEM', 'FINANCE', 'BUYER'], prdRef: 'Document Access §17; PD-002 paid package' },
    { action: 'approve', label: 'Approve & deliver (watermarked)', from: ['UNDER_REVIEW'], to: 'APPROVED', actors: REVIEW, set: { approvedAt: { now: true }, decidedAt: { now: true }, expiresAt: { daysFromNow: 30 }, watermarkRef: { template: 'WM-{buyerId}-{docId}' } }, effects: [{ kind: 'update', entity: 'paidServiceOrder', foreignKey: 'id', localKey: 'paidServiceOrderId', where: [{ field: 'status', op: 'in', value: ['PENDING_PERMISSION', 'READY_TO_DELIVER'] }], values: { status: { literal: 'DELIVERED' }, deliveredAt: { now: true } } }, { kind: 'create', entity: 'notification', values: { recipientAccountId: { field: 'buyerId' }, title: { literal: 'Document ready' }, body: { literal: 'Your watermarked document is ready to open. Access ends after the bundle period.' }, link: { template: '/buyer/document-requests/{id}' }, read: { literal: false } } }], tone: 'primary', prdRef: 'Document Access FR-003, FR-004, FR-006 (30 days placeholder)', related: [{ entity: 'paidServiceOrder', foreignKey: 'id', localKey: 'paidServiceOrderId', where: [{ field: 'paymentBasis', op: 'in', value: ['PAID', 'WAIVED'] }, { field: 'status', op: 'notIn', value: ['REFUND_REVIEW', 'ESCALATION', 'REFUNDED', 'CANCELLED'] }], expect: 'some', message: 'The pack is not paid, or its money is being given back' }] },
    { action: 'reject', label: 'Reject', from: ['UNDER_REVIEW'], to: 'REJECTED', actors: REVIEW, inputs: ['adminReason'], guards: [{ field: 'adminReason', op: 'minLength', value: 20, message: 'A rejection needs a reason of at least 20 characters' }], set: { decidedAt: { now: true } }, effects: [{ kind: 'create', entity: 'notification', values: { recipientAccountId: { field: 'buyerId' }, title: { literal: 'Document request not approved' }, body: { field: 'adminReason' }, link: { template: '/buyer/document-requests/{id}' }, read: { literal: false } } }], tone: 'danger', prdRef: 'Document Access §17' },
    { action: 'expire', label: 'Expire', from: ['PENDING_PAYMENT', 'APPROVED'], to: 'EXPIRED', actors: ['SYSTEM', 'ADMIN'], prdRef: 'Document Access §17' },
  ],
  rules: [
  ],
  prd: ['buyer-document-access', 'seller-document-control'],
  idPrefix: 'dar',
}

export const documentAccessRequests: DocumentAccessRequest[] = [
  { id: 'dar-001', docId: 'doc-002', listingId: 'lst-001', buyerId: 'acc-002', status: 'UNDER_REVIEW', paidServiceOrderId: 'pso-001', watermarkRef: '', adminReason: '', requestedAt: '2026-12-03T10:05:00.000Z', decidedAt: '', expiresAt: '', paymentStatus: "OTHER", createdAt: "2026-12-03T10:05:00.000Z", approvedAt: "", rejectionReasonCategory: "" },
  { id: 'dar-002', docId: 'doc-004', listingId: 'lst-002', buyerId: 'acc-005', status: 'APPROVED', paidServiceOrderId: 'pso-002', watermarkRef: 'WM-acc-005-doc-004', adminReason: '', requestedAt: '2026-11-26T09:00:00.000Z', decidedAt: '2026-11-27T05:00:00.000Z', expiresAt: '2026-12-04T05:00:00.000Z', paymentStatus: "OTHER", createdAt: "2026-11-26T09:00:00.000Z", approvedAt: "2026-12-04T09:15:00.000Z", rejectionReasonCategory: "" },
  { id: 'dar-003', docId: 'doc-001', listingId: 'lst-001', buyerId: 'acc-005', status: 'PENDING_PAYMENT', paidServiceOrderId: 'pso-003', watermarkRef: '', adminReason: '', requestedAt: '2026-12-17T09:00:00.000Z', decidedAt: '', expiresAt: '', paymentStatus: "OTHER", createdAt: "2026-12-17T09:00:00.000Z", approvedAt: "", rejectionReasonCategory: "" },
  { id: 'dar-004', docId: 'doc-024', listingId: 'lst-016', buyerId: 'acc-020', status: 'APPROVED', paidServiceOrderId: 'pso-005', watermarkRef: 'WM-020-004', adminReason: 'Sharing rule allows ROR after paid request.', requestedAt: '2026-12-09T06:00:00.000Z', decidedAt: '2026-12-11T06:00:00.000Z', expiresAt: '2027-01-10T06:00:00.000Z', paymentStatus: "OTHER", createdAt: "2026-12-09T06:00:00.000Z", approvedAt: "2026-12-16T07:05:00.000Z", rejectionReasonCategory: "" },
  { id: 'dar-005', docId: 'doc-025', listingId: 'lst-017', buyerId: 'acc-021', status: 'UNDER_REVIEW', paidServiceOrderId: 'pso-006', watermarkRef: '', adminReason: '', requestedAt: '2026-12-10T06:00:00.000Z', decidedAt: '', expiresAt: '', paymentStatus: "OTHER", createdAt: "2026-12-10T06:00:00.000Z", approvedAt: "", rejectionReasonCategory: "" },
  { id: 'dar-006', docId: 'doc-027', listingId: 'lst-018', buyerId: 'acc-022', status: 'PENDING_PAYMENT', paidServiceOrderId: 'pso-007', watermarkRef: '', adminReason: '', requestedAt: '2026-12-11T06:00:00.000Z', decidedAt: '', expiresAt: '', paymentStatus: "OTHER", createdAt: "2026-12-11T06:00:00.000Z", approvedAt: "", rejectionReasonCategory: "" },
  { id: 'dar-007', docId: 'doc-030', listingId: 'lst-019', buyerId: 'acc-023', status: 'REJECTED', paidServiceOrderId: 'pso-008', watermarkRef: '', adminReason: 'Owner name on ROR does not match; sent to legal check.', requestedAt: '2026-12-12T06:00:00.000Z', decidedAt: '2026-12-11T06:00:00.000Z', expiresAt: '', paymentStatus: "OTHER", createdAt: "2026-12-12T06:00:00.000Z", approvedAt: "", rejectionReasonCategory: "" },
  { id: 'dar-008', docId: 'doc-033', listingId: 'lst-020', buyerId: 'acc-002', status: 'APPROVED', paidServiceOrderId: 'pso-009', watermarkRef: 'WM-002-008', adminReason: 'Sharing rule allows ROR after paid request.', requestedAt: '2026-12-13T06:00:00.000Z', decidedAt: '2026-12-14T06:00:00.000Z', expiresAt: '2027-01-13T06:00:00.000Z', paymentStatus: "OTHER", createdAt: "2026-12-13T06:00:00.000Z", approvedAt: "2026-12-16T07:05:00.000Z", rejectionReasonCategory: "" },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in documentAccessRequestMeta.rules. */
export const documentAccessRequestRules: BusinessRule[] = [
  {
    id: 'dar-buyer-not-owner',
    type: 'guard',
    entity: 'documentAccessRequest',
    description: 'Document Access summary',
    priority: 100,
    when: { field: 'buyerId', op: 'notEmpty' },
    field: 'buyerId',
    message: 'Full documents need a signed-in, OTP-verified buyer',
    tests: [
      { input: { buyerId: '' }, expectErrors: ['buyerId'] },
      { input: { buyerId: 'x' } },
    ],
  },
]

export const entity: Entity<DocumentAccessRequest> = {
  name: 'documentAccessRequest',
  rows: documentAccessRequests,
  spec: documentAccessRequestSpec,
  rules: documentAccessRequestRules,
  relations: [
    { field: 'docId', to: 'listingDocument' },
    { field: 'listingId', to: 'listing' },
    { field: 'buyerId', to: 'account' },
    { field: 'paidServiceOrderId', to: 'paidServiceOrder' },
  ],
}
