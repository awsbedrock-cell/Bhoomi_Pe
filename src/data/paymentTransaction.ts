/** PaymentTransaction — every payment attempt with a transaction ID and a result (Paid Services FR-002, FR-003, FR-005). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

export const TXN_STATUSES = ['CREATED', 'PENDING', 'SUCCESS', 'FAILED'] as const

export type PaymentTransaction = {
  id: string
  orderId: string
  gatewayRef: string
  amountInr: number
  status: (typeof TXN_STATUSES)[number]
  duplicateOf: string
  createdAt: string
}

export const paymentTransactionSpec: EntitySpec = {
  orderId: { label: 'Order', required: true },
  gatewayRef: { label: 'Gateway reference', required: true, pattern: /^[A-Z0-9_-]{6,40}$/, patternName: 'must be 6–40 letters, digits, _ or -' },
  amountInr: { label: 'Amount (INR)', required: true, type: 'number', min: 1 },
}

export const paymentTransactionMeta: EntityMeta = {
  key: 'paymentTransaction',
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
  { id: 'txn-001', orderId: 'pso-001', gatewayRef: 'PAY_8H2K1Q9', amountInr: 999, status: 'SUCCESS', duplicateOf: '', createdAt: '2026-12-03T10:06:00.000Z' },
  { id: 'txn-002', orderId: 'pso-002', gatewayRef: 'PAY_7Z1M4C2', amountInr: 999, status: 'SUCCESS', duplicateOf: '', createdAt: '2026-11-26T09:01:00.000Z' },
  { id: 'txn-003', orderId: 'pso-002', gatewayRef: 'PAY_7Z1M4C3', amountInr: 999, status: 'SUCCESS', duplicateOf: 'txn-002', createdAt: '2026-11-26T09:01:30.000Z' },
  { id: 'txn-004', orderId: 'pso-004', gatewayRef: 'PAY_5R8D2W7', amountInr: 4800, status: 'SUCCESS', duplicateOf: '', createdAt: '2026-11-12T06:00:00.000Z' },
]
