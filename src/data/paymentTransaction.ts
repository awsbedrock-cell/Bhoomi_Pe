/** PaymentTransaction — every payment attempt with a transaction ID and a result (Paid Services FR-002, FR-003, FR-005). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const TXN_STATUSES = ['CREATED', 'PENDING', 'SUCCESS', 'FAILED'] as const

export type PaymentTransaction = {
  id: string
  orderId: string
  gatewayRef: string
  amountInr: number
  status: (typeof TXN_STATUSES)[number]
  duplicateOf: string
  createdAt: string
  attemptNo: number
  amountMinor: number
  currency: string
  gateway: string
  gatewayOrderId: string
  gatewayPaymentId: string
  idempotencyKey: string
  failureCode: string
  flags: string
  isDuplicate: boolean
  disputeStatus: string
  refundedMinor: number
  initiatedAt: string
  completedAt: string
  lastCheckedAt: string
}

export const paymentTransactionSpec: EntitySpec = {
  orderId: { label: 'Order', required: true },
  gatewayRef: { label: 'Gateway reference', required: true, pattern: /^[A-Z0-9_-]{6,40}$/, patternName: 'must be 6–40 letters, digits, _ or -' },
  amountInr: { label: 'Amount (INR)', required: true, type: 'number', min: 1 },
  attemptNo: { label: "Attempt no", type: 'number' },
  amountMinor: { label: "Amount minor", type: 'number' },
  currency: { label: "Currency" },
  gateway: { label: "Gateway" },
  gatewayOrderId: { label: "Gateway order" },
  gatewayPaymentId: { label: "Gateway payment" },
  idempotencyKey: { label: "Idempotency key" },
  failureCode: { label: "Failure code" },
  flags: { label: "Flags" },
  isDuplicate: { label: "Is duplicate" },
  disputeStatus: { label: "Dispute status" },
  refundedMinor: { label: "Refunded minor", type: 'number' },
  initiatedAt: { label: "Initiated at" },
  completedAt: { label: "Completed at" },
  lastCheckedAt: { label: "Last checked at" },
  id: { label: 'Id', required: true },
  status: { label: 'Status', enum: TXN_STATUSES },
  duplicateOf: { label: 'Duplicate of' },
  createdAt: { label: 'Created at', type: 'date' },
}

export const paymentTransactionMeta: EntityMeta = {
  key: 'paymentTransaction',
  table: 'PaymentTransaction',
  label: 'Payment transaction',
  labelPlural: 'Payment transactions',
  titleField: 'gatewayRef',
  statusField: 'status',
  spec: paymentTransactionSpec,
  fields: [
    { key: 'orderId', input: 'ref', ref: 'paidServiceOrder' },
    { key: 'gatewayRef', input: 'text' },
    { key: 'amountInr', input: 'money' },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'duplicateOf', input: 'ref', ref: 'paymentTransaction', locked: true },
    { key: 'attemptNo', input: 'number', locked: true },
    { key: 'amountMinor', input: 'number', locked: true },
    { key: 'currency', input: 'text', locked: true },
    { key: 'gateway', input: 'text', locked: true },
    { key: 'gatewayOrderId', input: 'text', locked: true },
    { key: 'gatewayPaymentId', input: 'text', locked: true },
    { key: 'idempotencyKey', input: 'text', locked: true },
    { key: 'failureCode', input: 'text', locked: true },
    { key: 'flags', input: 'readonly', locked: true },
    { key: 'isDuplicate', input: 'checkbox', locked: true },
    { key: 'disputeStatus', input: 'text', locked: true },
    { key: 'refundedMinor', input: 'number', locked: true },
    { key: 'initiatedAt', input: 'datetime', locked: true },
    { key: 'completedAt', input: 'datetime', locked: true },
    { key: 'lastCheckedAt', input: 'datetime', locked: true },
  ],
  transitions: [
    { action: 'confirm', label: 'Gateway: success', from: ['CREATED', 'PENDING'], to: 'SUCCESS', actors: ['SYSTEM', 'FINANCE'], prdRef: 'Paid Services FR-002' },
    { action: 'pend', label: 'Gateway: pending', from: ['CREATED'], to: 'PENDING', actors: ['SYSTEM', 'FINANCE'], prdRef: 'Paid Services FR-002' },
    { action: 'fail', label: 'Gateway: failed', from: ['CREATED', 'PENDING'], to: 'FAILED', actors: ['SYSTEM', 'FINANCE'], tone: 'danger', prdRef: 'Paid Services FR-002' },
  ],
  rules: [],
  prd: ['admin-payments-refunds'],
  idPrefix: 'txn',
}

export const paymentTransactions: PaymentTransaction[] = [
  { id: 'txn-001', orderId: 'pso-001', gatewayRef: 'PAY_8H2K1Q9', amountInr: 999, status: 'SUCCESS', duplicateOf: '', createdAt: '2026-12-03T10:06:00.000Z', attemptNo: 1, amountMinor: 99900, currency: "INR", gateway: "Payment transaction gateway 1", gatewayOrderId: "Payment transaction gateway order id 1", gatewayPaymentId: "", idempotencyKey: "txn-001-idempo", failureCode: "PAY-01", flags: "[]", isDuplicate: false, disputeStatus: "NONE", refundedMinor: 99900, initiatedAt: "2026-11-28T05:30:00.000Z", completedAt: "2026-11-28T05:30:00.000Z", lastCheckedAt: "2026-11-28T05:30:00.000Z" },
  { id: 'txn-002', orderId: 'pso-002', gatewayRef: 'PAY_7Z1M4C2', amountInr: 999, status: 'SUCCESS', duplicateOf: '', createdAt: '2026-11-26T09:01:00.000Z', attemptNo: 2, amountMinor: 99900, currency: "INR", gateway: "Payment transaction gateway 2", gatewayOrderId: "Payment transaction gateway order id 2", gatewayPaymentId: "", idempotencyKey: "txn-002-idempo", failureCode: "PAY-02", flags: "[]", isDuplicate: true, disputeStatus: "OPENED", refundedMinor: 99900, initiatedAt: "2026-12-04T09:15:00.000Z", completedAt: "2026-12-04T09:15:00.000Z", lastCheckedAt: "2026-12-04T09:15:00.000Z" },
  { id: 'txn-003', orderId: 'pso-002', gatewayRef: 'PAY_7Z1M4C3', amountInr: 999, status: 'SUCCESS', duplicateOf: 'txn-002', createdAt: '2026-11-26T09:01:30.000Z', attemptNo: 0, amountMinor: 99900, currency: "INR", gateway: "Payment transaction gateway 3", gatewayOrderId: "Payment transaction gateway order id 3", gatewayPaymentId: "", idempotencyKey: "txn-003-idempo", failureCode: "PAY-03", flags: "[]", isDuplicate: false, disputeStatus: "WON", refundedMinor: 99900, initiatedAt: "2026-12-11T11:40:00.000Z", completedAt: "", lastCheckedAt: "" },
  { id: 'txn-004', orderId: 'pso-004', gatewayRef: 'PAY_5R8D2W7', amountInr: 4800, status: 'SUCCESS', duplicateOf: '', createdAt: '2026-11-12T06:00:00.000Z', attemptNo: 1, amountMinor: 480000, currency: "INR", gateway: "Payment transaction gateway 4", gatewayOrderId: "Payment transaction gateway order id 4", gatewayPaymentId: "", idempotencyKey: "txn-004-idempo", failureCode: "PAY-04", flags: "[]", isDuplicate: true, disputeStatus: "LOST", refundedMinor: 480000, initiatedAt: "2026-12-16T07:05:00.000Z", completedAt: "2026-12-16T07:05:00.000Z", lastCheckedAt: "2026-12-16T07:05:00.000Z" },
]

export const entity: Entity<PaymentTransaction> = {
  name: 'paymentTransaction',
  rows: paymentTransactions,
  spec: paymentTransactionSpec,
  rules: [],
  relations: [
    { field: 'orderId', to: 'paidServiceOrder' },
    { field: 'duplicateOf', to: 'paymentTransaction' },
  ],
}
