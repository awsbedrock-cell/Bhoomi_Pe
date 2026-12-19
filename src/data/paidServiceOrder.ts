/** PaidServiceOrder — a paid service (document package, monitoring) delivered only when payment, permission and readiness are in place (Paid Services, Payments and Refunds). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

export const ORDER_STATUSES = ['AWAITING_PAYMENT', 'PENDING_PERMISSION', 'READY_TO_DELIVER', 'DELIVERED', 'REFUND_REVIEW', 'ESCALATION', 'REFUNDED', 'CANCELLED'] as const
export const SERVICE_TYPES = ['DOCUMENT_PACKAGE', 'MONITORING_PLAN'] as const
export const PAYMENT_BASES = ['NONE', 'PAID', 'WAIVED'] as const

export type PaidServiceOrder = {
  id: string
  buyerId: string
  serviceType: (typeof SERVICE_TYPES)[number]
  packageName: string
  listingId: string
  amountInr: number
  /** What the buyer was shown, kept as a snapshot (FR-001). */
  inclusionsSnapshot: string
  status: (typeof ORDER_STATUSES)[number]
  statusBeforeReview: string
  paymentBasis: (typeof PAYMENT_BASES)[number]
  termsAccepted: boolean
  waiverReason: string
  paidAt: string
  deliveredAt: string
  createdAt: string
}

export const paidServiceOrderSpec: EntitySpec = {
  buyerId: { label: 'Buyer', required: true },
  serviceType: { label: 'Service', required: true, enum: SERVICE_TYPES },
  packageName: { label: 'Package', required: true, min: 3, max: 80 },
  amountInr: { label: 'Amount (INR)', required: true, type: 'number', min: 1 },
  waiverReason: { label: 'Waiver reason', max: 1000 },
  termsAccepted: { label: 'I have read the fee, what is included and the terms, and I accept them' },
  inclusionsSnapshot: { label: 'What is included' },
}

export const paidServiceOrderMeta: EntityMeta = {
  key: 'paidServiceOrder',
  label: 'Paid service order',
  labelPlural: 'Paid service orders',
  titleField: 'packageName',
  statusField: 'status',
  spec: paidServiceOrderSpec,
  fields: [
    { key: 'buyerId', input: 'ref', ref: 'account' },
    { key: 'serviceType', input: 'select', options: SERVICE_TYPES },
    { key: 'packageName', input: 'text' },
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'amountInr', input: 'money' },
    { key: 'inclusionsSnapshot', input: 'readonly', locked: true },
    { key: 'termsAccepted', input: 'checkbox' },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'paymentBasis', input: 'readonly', locked: true },
    { key: 'waiverReason', input: 'textarea', staffOnly: true, locked: true },
    { key: 'paidAt', input: 'readonly', locked: true },
    { key: 'deliveredAt', input: 'readonly', locked: true },
  ],
  transitions: [
    { action: 'pay', label: 'Accept terms & pay', from: ['AWAITING_PAYMENT'], to: 'PENDING_PERMISSION', actors: ['BUYER', 'SELLER', 'BROKER'], inputs: ['termsAccepted'], guards: [{ field: 'termsAccepted', op: 'truthy', message: 'Accept the fee and terms before paying (FR-001)' }], set: { paymentBasis: { literal: 'PAID' }, paidAt: { now: true } }, effects: [
      { kind: 'create', entity: 'paymentTransaction', values: { orderId: { field: 'id' }, gatewayRef: { template: 'PAY_{id}' }, amountInr: { field: 'amountInr' }, status: { literal: 'SUCCESS' }, duplicateOf: { literal: '' } } },
      { kind: 'update', entity: 'documentAccessRequest', foreignKey: 'paidServiceOrderId', where: [{ field: 'status', op: 'eq', value: 'PENDING_PAYMENT' }], values: { status: { literal: 'UNDER_REVIEW' } } },
    ], tone: 'primary', prdRef: 'Paid Services FR-001, FR-002, FR-003 (demo gateway: success)' },
    { action: 'payment_success', label: 'Payment succeeded', from: ['AWAITING_PAYMENT'], to: 'PENDING_PERMISSION', actors: ['SYSTEM', 'FINANCE'], guards: [{ field: 'termsAccepted', op: 'truthy', message: 'The buyer must accept the terms before paying' }], set: { paymentBasis: { literal: 'PAID' }, paidAt: { now: true } }, prdRef: 'Paid Services §17' },
    { action: 'waive', label: 'Waive payment', from: ['AWAITING_PAYMENT'], to: 'PENDING_PERMISSION', actors: ['ADMIN'], inputs: ['waiverReason'], guards: [{ field: 'waiverReason', op: 'minLength', value: 20, message: 'A waiver needs a reason of at least 20 characters' }], set: { paymentBasis: { literal: 'WAIVED' } }, prdRef: 'PaidServiceOrder.waiver_reason' },
    { action: 'permission_ready', label: 'Permission & readiness confirmed', from: ['PENDING_PERMISSION'], to: 'READY_TO_DELIVER', actors: ['ADMIN', 'SUPPORT', 'VERIFIER'], prdRef: 'Paid Services summary' },
    { action: 'deliver', label: 'Mark delivered', from: ['READY_TO_DELIVER'], to: 'DELIVERED', actors: ['ADMIN', 'SUPPORT', 'SYSTEM'], guards: [{ field: 'paymentBasis', op: 'in', value: ['PAID', 'WAIVED'], message: 'A service is delivered only after payment succeeded or was waived' }], set: { deliveredAt: { now: true } }, tone: 'primary', prdRef: 'Paid Services summary' },
    { action: 'refund_review', label: 'Open refund review', from: ['PENDING_PERMISSION', 'READY_TO_DELIVER', 'DELIVERED'], to: 'REFUND_REVIEW', actors: ['FINANCE', 'SUPPORT', 'ADMIN'], set: { statusBeforeReview: { field: 'status' } }, prdRef: 'Paid Services §17' },
    { action: 'refund_denied', label: 'Refund denied (restore)', from: ['REFUND_REVIEW'], to: { field: 'statusBeforeReview' }, actors: ['FINANCE'], prdRef: 'status_before_review: where a denied refund returns the order' },
    { action: 'refunded', label: 'Refunded', from: ['REFUND_REVIEW'], to: 'REFUNDED', actors: ['FINANCE'], prdRef: 'Paid Services §17' },
    { action: 'escalate', label: 'Escalate', from: ['REFUND_REVIEW'], to: 'ESCALATION', actors: ['FINANCE', 'ADMIN'], prdRef: 'Paid Services §17' },
    { action: 'cancel', label: 'Cancel order', from: ['AWAITING_PAYMENT'], to: 'CANCELLED', actors: ['BUYER', 'ADMIN', 'SYSTEM'], tone: 'danger', prdRef: 'Paid Services §17' },
  ],
  rules: [
    { kind: 'guard', id: 'pso-pay-before-deliver', when: [{ field: 'status', op: 'in', value: ['READY_TO_DELIVER', 'DELIVERED'] }], require: [{ field: 'paymentBasis', op: 'in', value: ['PAID', 'WAIVED'] }], message: 'Ready to Deliver needs a successful or waived payment (FR-004)', prdRef: 'Paid Services FR-004' },
    { kind: 'compute', id: 'pso-amount', field: 'amountDisplay', label: 'Amount', cases: [], otherwise: { format: 'inr', field: 'amountInr' }, prdRef: 'amount snapshot' },
  ],
  prd: ['admin-payments-refunds'],
  idPrefix: 'pso',
}

/** TODO(real): package prices are not set in the PRD — demo amounts. */
export const paidServiceOrders: PaidServiceOrder[] = [
  { id: 'pso-001', buyerId: 'acc-002', serviceType: 'DOCUMENT_PACKAGE', packageName: 'Document access package', listingId: 'lst-001', amountInr: 999, inclusionsSnapshot: 'Watermarked access to the requested document for 30 days after approval.', status: 'PENDING_PERMISSION', statusBeforeReview: '', paymentBasis: 'PAID', termsAccepted: true, waiverReason: '', paidAt: '2026-12-03T10:06:00.000Z', deliveredAt: '', createdAt: '2026-12-03T10:05:00.000Z' },
  { id: 'pso-002', buyerId: 'acc-005', serviceType: 'DOCUMENT_PACKAGE', packageName: 'Document access package', listingId: 'lst-002', amountInr: 999, inclusionsSnapshot: 'Watermarked access to the requested document for 30 days after approval.', status: 'DELIVERED', statusBeforeReview: '', paymentBasis: 'PAID', termsAccepted: true, waiverReason: '', paidAt: '2026-11-26T09:01:00.000Z', deliveredAt: '2026-11-27T05:00:00.000Z', createdAt: '2026-11-26T09:00:00.000Z' },
  { id: 'pso-003', buyerId: 'acc-005', serviceType: 'DOCUMENT_PACKAGE', packageName: 'Document access package', listingId: 'lst-001', amountInr: 999, inclusionsSnapshot: 'Watermarked access to the requested document for 30 days after approval.', status: 'AWAITING_PAYMENT', statusBeforeReview: '', paymentBasis: 'NONE', termsAccepted: false, waiverReason: '', paidAt: '', deliveredAt: '', createdAt: '2026-12-17T09:00:00.000Z' },
  { id: 'pso-004', buyerId: 'acc-001', serviceType: 'MONITORING_PLAN', packageName: 'Standard field monitoring (1 year)', listingId: 'lst-001', amountInr: 4800, inclusionsSnapshot: 'Quarterly geo-tagged field visits with an admin-reviewed report after each visit.', status: 'DELIVERED', statusBeforeReview: '', paymentBasis: 'PAID', termsAccepted: true, waiverReason: '', paidAt: '2026-11-12T06:00:00.000Z', deliveredAt: '2026-11-15T00:00:00.000Z', createdAt: '2026-11-12T05:50:00.000Z' },
  { id: 'pso-005', buyerId: 'acc-020', serviceType: 'DOCUMENT_PACKAGE', packageName: 'Document access package', listingId: 'lst-016', amountInr: 999, inclusionsSnapshot: 'Watermarked access to the requested document for 30 days after approval.', status: 'DELIVERED', statusBeforeReview: '', paymentBasis: 'PAID', termsAccepted: true, waiverReason: '', paidAt: '2026-12-09T06:00:00.000Z', deliveredAt: '2026-12-11T06:00:00.000Z', createdAt: '2026-12-09T06:00:00.000Z' },
  { id: 'pso-006', buyerId: 'acc-021', serviceType: 'DOCUMENT_PACKAGE', packageName: 'Document access package', listingId: 'lst-017', amountInr: 999, inclusionsSnapshot: 'Watermarked access to the requested document for 30 days after approval.', status: 'PENDING_PERMISSION', statusBeforeReview: '', paymentBasis: 'PAID', termsAccepted: true, waiverReason: '', paidAt: '2026-12-10T06:00:00.000Z', deliveredAt: '', createdAt: '2026-12-10T06:00:00.000Z' },
  { id: 'pso-007', buyerId: 'acc-022', serviceType: 'DOCUMENT_PACKAGE', packageName: 'Document access package', listingId: 'lst-018', amountInr: 999, inclusionsSnapshot: 'Watermarked access to the requested document for 30 days after approval.', status: 'AWAITING_PAYMENT', statusBeforeReview: '', paymentBasis: 'PAID', termsAccepted: true, waiverReason: '', paidAt: '', deliveredAt: '', createdAt: '2026-12-11T06:00:00.000Z' },
  { id: 'pso-008', buyerId: 'acc-023', serviceType: 'DOCUMENT_PACKAGE', packageName: 'Document access package', listingId: 'lst-019', amountInr: 999, inclusionsSnapshot: 'Watermarked access to the requested document for 30 days after approval.', status: 'REFUND_REVIEW', statusBeforeReview: '', paymentBasis: 'PAID', termsAccepted: true, waiverReason: '', paidAt: '2026-12-12T06:00:00.000Z', deliveredAt: '', createdAt: '2026-12-12T06:00:00.000Z' },
  { id: 'pso-009', buyerId: 'acc-002', serviceType: 'DOCUMENT_PACKAGE', packageName: 'Document access package', listingId: 'lst-020', amountInr: 999, inclusionsSnapshot: 'Watermarked access to the requested document for 30 days after approval.', status: 'DELIVERED', statusBeforeReview: '', paymentBasis: 'PAID', termsAccepted: true, waiverReason: '', paidAt: '2026-12-13T06:00:00.000Z', deliveredAt: '2026-12-14T06:00:00.000Z', createdAt: '2026-12-13T06:00:00.000Z' },
]
