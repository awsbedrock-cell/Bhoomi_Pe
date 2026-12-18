/** RefundCase — a refund with maker-checker: the person who executes is not the person who decided (Paid Services, Payments and Refunds). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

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
}

export const refundCaseSpec: EntitySpec = {
  orderId: { label: 'Order', required: true },
  reason: { label: 'Reason', required: true, enum: REFUND_REASONS },
  amountInr: { label: 'Amount (INR)', required: true, type: 'number', min: 1 },
  decisionReason: { label: 'Decision reason', max: 2000 },
}

export const refundCaseMeta: EntityMeta = {
  key: 'refundCase',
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
  ],
  transitions: [
    { action: 'review', label: 'Start review', from: ['REQUESTED'], to: 'UNDER_REVIEW', actors: ['FINANCE'], prdRef: 'Refunds §17' },
    { action: 'approve', label: 'Approve refund', from: ['UNDER_REVIEW'], to: 'APPROVED', actors: ['FINANCE', 'ADMIN'], inputs: ['decidedBy', 'decisionReason'], guards: [{ field: 'decidedBy', op: 'truthy', message: 'Record who decided' }, { field: 'decisionReason', op: 'minLength', value: 20, message: 'A decision needs a reason of at least 20 characters' }], prdRef: 'RefundCase.decision_reason' },
    { action: 'deny', label: 'Deny refund', from: ['UNDER_REVIEW'], to: 'DENIED', actors: ['FINANCE', 'ADMIN'], inputs: ['decidedBy', 'decisionReason'], guards: [{ field: 'decidedBy', op: 'truthy', message: 'Record who decided' }, { field: 'decisionReason', op: 'minLength', value: 20, message: 'A decision needs a reason of at least 20 characters' }], tone: 'danger', prdRef: 'RefundCase.decision_reason' },
    { action: 'execute', label: 'Execute refund', from: ['APPROVED', 'FAILED'], to: 'PROCESSING', actors: ['FINANCE'], inputs: ['executedBy'], guards: [{ field: 'executedBy', op: 'truthy', message: 'Record who executes' }, { field: 'executedBy', op: 'neqField', other: 'decidedBy', message: 'The person who executes must be different from the person who decided' }], prdRef: 'RefundCase.executed_by different from decided_by' },
    { action: 'confirm', label: 'Gateway confirmed', from: ['PROCESSING'], to: 'REFUNDED', actors: ['SYSTEM', 'FINANCE'], tone: 'primary', prdRef: 'Refunds §17' },
    { action: 'fail', label: 'Gateway failed', from: ['PROCESSING'], to: 'FAILED', actors: ['SYSTEM', 'FINANCE'], set: { failureCode: { literal: 'GATEWAY_TIMEOUT' } }, tone: 'danger', prdRef: 'Refunds §17' },
  ],
  rules: [],
  prd: ['admin-payments-refunds'],
  idPrefix: 'ref',
}

export const refundCases: RefundCase[] = [
  { id: 'ref-001', orderId: 'pso-002', reason: 'DUPLICATE_PAYMENT', complaintRef: 'cmp-003', amountInr: 999, status: 'REFUNDED', accessStatus: 'ACCESSED', decidedBy: 'emp-008', decisionReason: 'Duplicate capture confirmed in the gateway report.', executedBy: 'emp-001', failureCode: '', createdAt: '2026-12-01T10:30:00.000Z' },
  { id: 'ref-002', orderId: 'pso-001', reason: 'SERVICE_NOT_DELIVERABLE', complaintRef: '', amountInr: 999, status: 'REQUESTED', accessStatus: 'NOT_ACCESSED', decidedBy: '', decisionReason: '', executedBy: '', failureCode: '', createdAt: '2026-12-17T11:00:00.000Z' },
]
