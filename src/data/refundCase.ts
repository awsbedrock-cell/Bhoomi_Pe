/** RefundCase — a refund with maker-checker: the person who executes is not the person who decided (Paid Services, Payments and Refunds). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const REFUND_STATUSES = ['REQUESTED', 'UNDER_REVIEW', 'APPROVED', 'DENIED', 'PROCESSING', 'REFUNDED', 'FAILED'] as const
export const REFUND_REASONS = ['DUPLICATE_PAYMENT', 'SERVICE_NOT_DELIVERABLE', 'PACKAGE_ISSUE', 'COMPLAINT_REQUEST'] as const

export type RefundCase = {
  id: string
  orderId: string
  reason: (typeof REFUND_REASONS)[number]
  complaintRef: string
  amountInr: number
  status: (typeof REFUND_STATUSES)[number]
  accessStatus: 'NOT_ACCESSED' | 'ACCESSED' | 'UNKNOWN'
  decidedBy: string
  decisionReason: string
  executedBy: string
  failureCode: string
  createdAt: string
  transactionId: string
  source: string
  amountMinor: number
  requestedBy: string
  decidedAt: string
  executedAt: string
  refundIdempotencyKey: string
  gatewayRefundId: string
  updatedAt: string
}

export const refundCaseSpec: EntitySpec = {
  orderId: { label: 'Order', required: true },
  reason: { label: 'Reason', required: true, enum: REFUND_REASONS },
  amountInr: { label: 'Amount (INR)', required: true, type: 'number', min: 1 },
  decisionReason: { label: 'Decision reason', max: 2000 },
  transactionId: { label: "Transaction" },
  source: { label: "Source" },
  amountMinor: { label: "Amount minor", type: 'number' },
  requestedBy: { label: "Requested by" },
  decidedAt: { label: "Decided at" },
  executedAt: { label: "Executed at" },
  refundIdempotencyKey: { label: "Refundempotency key" },
  gatewayRefundId: { label: "Gateway refund" },
  updatedAt: { label: "Updated at" },
  id: { label: 'Id', required: true },
  complaintRef: { label: 'Complaint ref' },
  status: { label: 'Status', enum: REFUND_STATUSES },
  accessStatus: { label: 'Access status' },
  decidedBy: { label: 'Decided by' },
  executedBy: { label: 'Executed by' },
  failureCode: { label: 'Failure code' },
  createdAt: { label: 'Created at', type: 'date' },
}

export const refundCaseMeta: EntityMeta = {
  key: 'refundCase',
  table: 'RefundCase',
  label: 'Refund case',
  labelPlural: 'Refund cases',
  titleField: 'orderId',
  statusField: 'status',
  spec: refundCaseSpec,
  fields: [
    { key: 'orderId', input: 'ref', ref: 'paidServiceOrder' },
    { key: 'reason', input: 'select', options: REFUND_REASONS },
    { key: 'complaintRef', input: 'ref', ref: 'complaint' },
    { key: 'amountInr', input: 'money' },
    { key: 'accessStatus', input: 'select', options: ['NOT_ACCESSED', 'ACCESSED', 'UNKNOWN'] },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'decidedBy', input: 'ref', ref: 'employee', locked: true },
    { key: 'decisionReason', input: 'textarea', locked: true },
    { key: 'executedBy', input: 'ref', ref: 'employee', locked: true },
    { key: 'failureCode', input: 'readonly', locked: true },
    { key: 'transactionId', input: 'ref', ref: 'paymentTransaction', locked: true },
    { key: 'source', input: 'text', locked: true },
    { key: 'amountMinor', input: 'number', locked: true },
    { key: 'requestedBy', input: 'ref', ref: 'employee', locked: true },
    { key: 'decidedAt', input: 'datetime', locked: true },
    { key: 'executedAt', input: 'datetime', locked: true },
    { key: 'refundIdempotencyKey', input: 'text', locked: true },
    { key: 'gatewayRefundId', input: 'text', locked: true },
    { key: 'updatedAt', input: 'datetime', locked: true },
  ],
  transitions: [
    { action: 'review', label: 'Start review', from: ['REQUESTED'], to: 'UNDER_REVIEW', actors: ['FINANCE'], prdRef: 'Refunds §17', effects: [{ kind: 'update', entity: 'paidServiceOrder', foreignKey: 'id', localKey: 'orderId', where: [{ field: 'status', op: 'in', value: ['PENDING_PERMISSION', 'READY_TO_DELIVER', 'DELIVERED'] }], copy: { statusBeforeReview: 'status' }, values: { status: { literal: 'REFUND_REVIEW' } } }] },
    { action: 'approve', label: 'Approve refund', from: ['UNDER_REVIEW'], to: 'APPROVED', actors: ['FINANCE', 'ADMIN'], inputs: ['decisionReason'], guards: [{ field: 'decisionReason', op: 'minLength', value: 20, message: 'A decision needs a reason of at least 20 characters' }], prdRef: 'RefundCase.decision_reason', set: { decidedBy: { field: '_actorId' }, decidedAt: { now: true } } },
    { action: 'deny', label: 'Deny refund', from: ['UNDER_REVIEW'], to: 'DENIED', actors: ['FINANCE', 'ADMIN'], inputs: ['decisionReason'], guards: [{ field: 'decisionReason', op: 'minLength', value: 20, message: 'A decision needs a reason of at least 20 characters' }], tone: 'danger', prdRef: 'RefundCase.decision_reason', effects: [{ kind: 'update', entity: 'paidServiceOrder', foreignKey: 'id', localKey: 'orderId', where: [{ field: 'status', op: 'eq', value: 'REFUND_REVIEW' }], copy: { status: 'statusBeforeReview' }, values: { updatedAt: { now: true } } }], set: { decidedBy: { field: '_actorId' }, decidedAt: { now: true } } },
    { action: 'execute', label: 'Execute refund', from: ['APPROVED', 'FAILED'], to: 'PROCESSING', actors: ['FINANCE'], guards: [{ field: 'decidedBy', op: 'neqField', other: '_actorId', message: 'The person who executes must be different from the person who decided' }], prdRef: 'RefundCase.executed_by different from decided_by', set: { executedBy: { field: '_actorId' }, executedAt: { now: true } } },
    { action: 'confirm', label: 'Gateway confirmed', from: ['PROCESSING'], to: 'REFUNDED', actors: ['SYSTEM', 'FINANCE'], tone: 'primary', prdRef: 'Refunds §17', effects: [{ kind: 'update', entity: 'paidServiceOrder', foreignKey: 'id', localKey: 'orderId', values: { status: { literal: 'REFUNDED' }, updatedAt: { now: true } } }, { kind: 'update', entity: 'documentAccessRequest', foreignKey: 'paidServiceOrderId', localKey: 'orderId', where: [{ field: 'status', op: 'in', value: ['APPROVED', 'UNDER_REVIEW'] }], values: { status: { literal: 'EXPIRED' } } }] },
    { action: 'fail', label: 'Gateway failed', from: ['PROCESSING'], to: 'FAILED', actors: ['SYSTEM', 'FINANCE'], set: { failureCode: { literal: 'GATEWAY_TIMEOUT' } }, tone: 'danger', prdRef: 'Refunds §17' },
  ],
  rules: [],
  prd: ['admin-payments-refunds'],
  idPrefix: 'ref',
}

export const refundCases: RefundCase[] = [
  { id: 'ref-001', orderId: 'pso-002', reason: 'DUPLICATE_PAYMENT', complaintRef: 'cmp-003', amountInr: 999, status: 'REFUNDED', accessStatus: 'ACCESSED', decidedBy: 'emp-008', decisionReason: 'Duplicate capture confirmed in the gateway report.', executedBy: 'emp-001', failureCode: '', createdAt: '2026-12-01T10:30:00.000Z', transactionId: "txn-001", source: "SYSTEM_DUPLICATE", amountMinor: 99900, requestedBy: "emp-001", decidedAt: "2026-11-28T05:30:00.000Z", executedAt: "2026-11-28T05:30:00.000Z", refundIdempotencyKey: "ref-001-refund", gatewayRefundId: "", updatedAt: "2026-12-01T10:30:00.000Z" },
  { id: 'ref-002', orderId: 'pso-001', reason: 'SERVICE_NOT_DELIVERABLE', complaintRef: '', amountInr: 999, status: 'REQUESTED', accessStatus: 'NOT_ACCESSED', decidedBy: '', decisionReason: '', executedBy: '', failureCode: '', createdAt: '2026-12-17T11:00:00.000Z', transactionId: "txn-002", source: "STAFF", amountMinor: 99900, requestedBy: "emp-002", decidedAt: "2026-12-04T09:15:00.000Z", executedAt: "2026-12-04T09:15:00.000Z", refundIdempotencyKey: "ref-002-refund", gatewayRefundId: "", updatedAt: "2026-12-17T11:00:00.000Z" },
]

export const entity: Entity<RefundCase> = {
  name: 'refundCase',
  rows: refundCases,
  spec: refundCaseSpec,
  rules: [],
  relations: [
    { field: 'orderId', to: 'paidServiceOrder' },
    { field: 'complaintRef', to: 'complaint' },
    { field: 'decidedBy', to: 'employee' },
    { field: 'executedBy', to: 'employee' },
    { field: 'transactionId', to: 'paymentTransaction' },
    { field: 'requestedBy', to: 'employee' },
  ],
}
