/** CommissionPayout — one payout record; Finance approves and pays by hand in Phase 1 (Broker Commission & Payout Model PD-004, PD-005). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const PAYOUT_STATUSES = ['NOT_YET_ELIGIBLE', 'UNDER_REVIEW', 'ON_HOLD', 'APPROVED', 'REJECTED', 'PAID'] as const

export type CommissionPayout = {
  id: string
  brokerId: string
  dealId: string
  claimId: string
  ruleId: string
  saleValueInr: number | null
  amountInr: number | null
  status: (typeof PAYOUT_STATUSES)[number]
  claimValid: boolean
  brokerVerified: boolean
  financeNote: string
  paymentReference: string
  approvedBy: string
  paidAt: string
}

export const commissionPayoutSpec: EntitySpec = {
  brokerId: { label: 'Broker', required: true },
  dealId: { label: 'Deal', required: true },
  saleValueInr: { label: 'Sale value (INR)', type: 'number', min: 0 },
  amountInr: { label: 'Payout amount (INR)', type: 'number', min: 0 },
  financeNote: { label: 'Finance note', max: 1000 },
  paymentReference: { label: 'Payment reference (UTR)', pattern: /^([A-Z0-9]{10,22})?$/, patternName: 'must be 10–22 letters or digits' },
  id: { label: 'Id', required: true },
  claimId: { label: 'Claim' },
  ruleId: { label: 'Rule' },
  status: { label: 'Status', enum: PAYOUT_STATUSES },
  claimValid: { label: 'Claim valid' },
  brokerVerified: { label: 'Broker verified' },
  approvedBy: { label: 'Approved by' },
  paidAt: { label: 'Paid at', type: 'date' },
}

export const commissionPayoutMeta: EntityMeta = {
  key: 'commissionPayout',
  table: '',
  label: 'Commission payout',
  labelPlural: 'Commission payouts',
  titleField: 'dealId',
  statusField: 'status',
  spec: commissionPayoutSpec,
  fields: [
    { key: 'brokerId', input: 'ref', ref: 'broker', locked: true },
    { key: 'dealId', input: 'ref', ref: 'deal', locked: true },
    { key: 'claimId', input: 'ref', ref: 'attributionClaim', locked: true },
    { key: 'ruleId', input: 'ref', ref: 'commissionRule', staffOnly: true },
    { key: 'saleValueInr', input: 'money', staffOnly: true },
    { key: 'amountInr', input: 'money' },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'claimValid', input: 'checkbox', locked: true },
    { key: 'brokerVerified', input: 'checkbox', locked: true },
    { key: 'financeNote', input: 'textarea', staffOnly: true },
    { key: 'paymentReference', input: 'text', staffOnly: true, locked: true },
    { key: 'approvedBy', input: 'ref', ref: 'employee', staffOnly: true, locked: true },
  ],
  transitions: [
    { action: 'start_review', label: 'Start Finance review', from: ['NOT_YET_ELIGIBLE'], to: 'UNDER_REVIEW', actors: ['FINANCE', 'ADMIN'], guards: [{ field: 'claimValid', op: 'truthy', message: 'A payout needs a valid attribution claim' }, { field: 'brokerVerified', op: 'truthy', message: 'A payout needs a verified broker' }], related: [{ entity: 'attributionDispute', foreignKey: 'claimIds', localKey: 'claimId', match: 'contains', where: [{ field: 'status', op: 'in', value: ['OPEN', 'PENDING', 'ESCALATED', 'APPEALED'] }], expect: 'none', message: 'The claim is in an open dispute — not payout-eligible until it is resolved' }], prdRef: 'PD-004, Dispute FR-006' },
    { action: 'hold', label: 'Hold (disputed claim)', from: ['UNDER_REVIEW', 'APPROVED'], to: 'ON_HOLD', actors: ['FINANCE', 'ADMIN'], inputs: ['financeNote'], guards: [{ field: 'financeNote', op: 'minLength', value: 10, message: 'Say why the payout is on hold' }], prdRef: 'FR-004' },
    { action: 'release', label: 'Release hold', from: ['ON_HOLD'], to: 'UNDER_REVIEW', actors: ['FINANCE', 'ADMIN'], prdRef: 'FR-004' },
    { action: 'approve', label: 'Approve payout', from: ['UNDER_REVIEW'], to: 'APPROVED', actors: ['FINANCE'], inputs: ['ruleId', 'amountInr'], guards: [{ field: 'amountInr', op: 'gt', value: 0, message: 'Enter the payout amount' }], tone: 'primary', prdRef: 'PD-004 Finance approval', related: [{ entity: 'attributionClaim', foreignKey: 'id', localKey: 'claimId', where: [{ field: 'status', op: 'eq', value: 'VALID' }], expect: 'some', message: 'The claim behind this payout is not valid any more' }, { entity: 'broker', foreignKey: 'id', localKey: 'brokerId', where: [{ field: 'status', op: 'eq', value: 'KYC_APPROVED' }], expect: 'some', message: 'The broker is not approved at the moment' }, { entity: 'attributionDispute', foreignKey: 'claimIds', localKey: 'claimId', match: 'contains', where: [{ field: 'status', op: 'in', value: ['OPEN', 'PENDING', 'ESCALATED', 'APPEALED'] }], expect: 'none', message: 'The claim is in an open or appealed dispute' }, { entity: 'commissionRule', foreignKey: 'id', localKey: 'ruleId', where: [{ field: 'status', op: 'eq', value: 'ACTIVE' }, { field: 'termsVetted', op: 'truthy' }], expect: 'some', message: 'Pick an active commission rule that Legal has vetted' }], set: { approvedBy: { field: '_actorId' } } },
    { action: 'reject', label: 'Reject payout', from: ['UNDER_REVIEW', 'ON_HOLD'], to: 'REJECTED', actors: ['FINANCE'], inputs: ['financeNote'], guards: [{ field: 'financeNote', op: 'minLength', value: 10, message: 'Say why the payout is rejected' }], tone: 'danger', prdRef: 'FR-004' },
    { action: 'mark_paid', label: 'Mark paid (manual transfer)', from: ['APPROVED'], to: 'PAID', actors: ['FINANCE'], inputs: ['paymentReference'], guards: [{ field: 'paymentReference', op: 'minLength', value: 10, message: 'Every payout needs a money trail — enter the bank reference' }], set: { paidAt: { now: true } }, effects: [{ kind: 'update', entity: 'deal', foreignKey: 'id', localKey: 'dealId', values: { commissionStatus: { literal: 'PAID' } } }], prdRef: 'PD-005, BR-003' },
  ],
  rules: [],
  prd: ['broker-commission-payout', 'broker-deal-dashboard'],
  idPrefix: 'pay',
}

export const commissionPayouts: CommissionPayout[] = [
  { id: 'pay-001', brokerId: 'brk-001', dealId: 'del-001', claimId: 'clm-002', ruleId: 'cr-001', saleValueInr: null, amountInr: null, status: 'NOT_YET_ELIGIBLE', claimValid: true, brokerVerified: true, financeNote: 'Waiting for booking.', paymentReference: '', approvedBy: '', paidAt: '' },
  { id: 'pay-002', brokerId: 'brk-001', dealId: 'del-003', claimId: 'clm-004', ruleId: 'cr-001', saleValueInr: null, amountInr: null, status: 'ON_HOLD', claimValid: false, brokerVerified: true, financeNote: 'Claim is under dispute dsp-001.', paymentReference: '', approvedBy: '', paidAt: '' },
]

export const entity: Entity<CommissionPayout> = {
  name: 'commissionPayout',
  rows: commissionPayouts,
  spec: commissionPayoutSpec,
  rules: [],
  relations: [
    { field: 'brokerId', to: 'broker' },
    { field: 'dealId', to: 'deal' },
    { field: 'claimId', to: 'attributionClaim' },
    { field: 'ruleId', to: 'commissionRule' },
    { field: 'approvedBy', to: 'employee' },
  ],
}
