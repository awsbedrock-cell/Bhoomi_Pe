/** BrokerProfile — broker identity, KYC and service area (Broker Onboarding; Broker Service Area & Lead Routing). */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const BROKER_STATUSES = ['KYC_PENDING', 'MOBILE_VERIFIED', 'KYC_SUBMITTED', 'KYC_MORE_INFO', 'KYC_APPROVED', 'KYC_REJECTED', 'SUSPENDED', 'DUPLICATE_REVIEW'] as const

export type BrokerProfile = {
  id: string
  accountId: string
  name: string
  mobileNumber: string
  status: (typeof BROKER_STATUSES)[number]
  previousStatus: string
  isVerified: boolean
  isPayoutEligible: boolean
  languages: string[]
  operatingDistrict: string
  pincodes: string
  responseTimeHours: number
  closureRatePercent: number
  rating: number
  rejectionCount: number
  reapplyAllowedAt: string
  internalReason: string
  createdAt: string
  operatingDistricts: string
  dueAt: string
  extensionReason: string
  reasonCategory: string
  neededInfo: string
  assigneeId: string
  mergedIntoBrokerId: string
}

export const brokerSpec: EntitySpec = {
  name: { label: 'Name', required: true, min: 2, max: 100 },
  mobileNumber: { label: 'Mobile number', required: true, type: 'phone' },
  operatingDistrict: { label: 'Operating district', required: true },
  pincodes: { label: 'Pincodes', pattern: /^(\d{6})(,\s*\d{6})*$|^$/, patternName: 'must be comma-separated 6-digit pincodes' },
  responseTimeHours: { label: 'Avg response time (h)', type: 'number', min: 0 },
  closureRatePercent: { label: 'Closure rate %', type: 'number', min: 0, max: 100 },
  rating: { label: 'Rating', type: 'number', min: 0, max: 5 },
  internalReason: { label: 'Internal reason', max: 2000 },
  operatingDistricts: { label: "Operating districts" },
  id: { label: 'Id', required: true },
  accountId: { label: 'Account' },
  status: { label: 'Status', enum: BROKER_STATUSES },
  previousStatus: { label: 'Previous status' },
  isVerified: { label: 'Is verified' },
  isPayoutEligible: { label: 'Is payout eligible' },
  languages: { label: 'Languages' },
  rejectionCount: { label: 'Rejection count', type: 'number' },
  reapplyAllowedAt: { label: 'Reapply allowed at', type: 'date' },
  createdAt: { label: 'Created at', type: 'date' },
  dueAt: { label: 'Decision due', type: 'date' },
  extensionReason: { label: 'Why more time is needed' },
  reasonCategory: { label: 'Reason', enum: ['DETAILS_UNCLEAR', 'NAME_MISMATCH', 'DUPLICATE_PROFILE', 'AREA_NOT_SERVED', 'OTHER'] },
  neededInfo: { label: 'What is needed from the broker' },
  assigneeId: { label: 'Assigned to' },
  mergedIntoBrokerId: { label: 'Merged into' },
}

const OPS = ['ADMIN', 'BROKER_OPS'] as const

export const brokerMeta: EntityMeta = {
  key: 'broker',
  table: 'BrokerProfile',
  label: 'Broker',
  labelPlural: 'Brokers',
  titleField: 'name',
  statusField: 'status',
  spec: brokerSpec,
  fields: [
    { key: 'accountId', input: 'ref', ref: 'account' },
    { key: 'name', input: 'text' },
    { key: 'mobileNumber', input: 'phone' },
    { key: 'operatingDistrict', input: 'ref', ref: 'geography', refFilter: { type: 'DISTRICT' } },
    { key: 'pincodes', input: 'text' },
    { key: 'languages', input: 'multiselect', options: ['EN', 'HI', 'OD'] },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'isVerified', input: 'checkbox', locked: true },
    { key: 'isPayoutEligible', input: 'checkbox', locked: true },
    { key: 'responseTimeHours', input: 'number', locked: true },
    { key: 'closureRatePercent', input: 'number', locked: true },
    { key: 'rating', input: 'number', locked: true },
    { key: 'internalReason', input: 'textarea', staffOnly: true, locked: true },
    { key: 'operatingDistricts', input: 'readonly', locked: true },
    { key: 'dueAt', input: 'datetime', locked: true },
    { key: 'extensionReason', input: 'textarea', locked: true },
    { key: 'reasonCategory', input: 'select', options: ['DETAILS_UNCLEAR', 'NAME_MISMATCH', 'DUPLICATE_PROFILE', 'AREA_NOT_SERVED', 'OTHER'], locked: true },
    { key: 'neededInfo', input: 'textarea', locked: true },
    { key: 'assigneeId', input: 'ref', ref: 'employee', locked: true },
    { key: 'mergedIntoBrokerId', input: 'ref', ref: 'broker', locked: true },
  ],
  transitions: [
    { action: 'verify_phone', label: 'Verify phone with OTP', from: ['KYC_PENDING'], to: 'MOBILE_VERIFIED', actors: ['BROKER', 'SYSTEM'], prdRef: 'Broker Onboarding §17' },
    { action: 'submit_kyc', label: 'Upload KYC documents', from: ['MOBILE_VERIFIED'], to: 'KYC_SUBMITTED', actors: ['BROKER'], prdRef: 'Broker Onboarding §17' },
    { action: 'approve', label: 'Approve KYC', from: ['KYC_SUBMITTED'], to: 'KYC_APPROVED', actors: OPS, set: { isVerified: { literal: true }, isPayoutEligible: { literal: true } }, prdRef: 'is_verified / is_payout_eligible set only on KYC_SUBMITTED → KYC_APPROVED' },
    { action: 'reject', label: 'Reject KYC', from: ['KYC_SUBMITTED'], to: 'KYC_REJECTED', actors: OPS, inputs: ['internalReason'], guards: [{ field: 'internalReason', op: 'minLength', value: 20, message: 'Give an internal reason of at least 20 characters' }], set: { rejectionCount: { increment: 'rejectionCount' }, reapplyAllowedAt: { daysFromNow: 1 } }, tone: 'danger', prdRef: 'Broker Onboarding §17' },
    { action: 'more_info', label: 'Request more info', from: ['KYC_SUBMITTED'], to: 'KYC_MORE_INFO', actors: OPS, prdRef: 'Broker Onboarding §17' },
    { action: 'repeat_aadhaar', label: 'Repeat Aadhaar authentication', from: ['KYC_MORE_INFO'], to: 'KYC_SUBMITTED', actors: ['BROKER'], prdRef: 'Broker Onboarding §17' },
    { action: 'reapply', label: 'Reapply', from: ['KYC_REJECTED'], to: 'KYC_SUBMITTED', actors: ['BROKER'], guards: [{ field: 'rejectionCount', op: 'lt', value: 3, message: 'After three rejections only an Admin can allow another attempt (PD-007)' }, { field: 'reapplyAllowedAt', op: 'past', message: 'You can reapply 24 hours after a rejection (PD-007)' }], prdRef: 'PD-007' },
    { action: 'allow_attempt', label: 'Allow another attempt', from: ['KYC_REJECTED'], to: 'MOBILE_VERIFIED', actors: ['ADMIN'], guards: [{ field: 'rejectionCount', op: 'gte', value: 3, message: 'Needed only after three rejections' }], prdRef: 'PD-007' },
    { action: 'suspend', label: 'Suspend', from: ['KYC_APPROVED'], to: 'SUSPENDED', actors: ['ADMIN'], tone: 'danger', prdRef: 'Broker Onboarding §17' },
    { action: 'reinstate', label: 'Reinstate', from: ['SUSPENDED'], to: 'KYC_APPROVED', actors: ['ADMIN'], prdRef: 'Broker Onboarding §17' },
    { action: 'flag_duplicate', label: 'Flag possible duplicate', from: ['KYC_PENDING', 'MOBILE_VERIFIED', 'KYC_SUBMITTED', 'KYC_MORE_INFO', 'KYC_APPROVED'], to: 'DUPLICATE_REVIEW', actors: ['SYSTEM', 'BROKER_OPS', 'ADMIN'], set: { previousStatus: { field: 'status' } }, prdRef: 'Broker Onboarding §17' },
    { action: 'not_duplicate', label: 'Confirm different person', from: ['DUPLICATE_REVIEW'], to: { field: 'previousStatus' }, actors: OPS, prdRef: 'Broker Onboarding §17' },
    { action: 'reject_duplicate', label: 'Reject duplicate', from: ['DUPLICATE_REVIEW'], to: 'KYC_REJECTED', actors: OPS, tone: 'danger', prdRef: 'Broker Onboarding §17' },
  ],
  rules: [
    { kind: 'compute', id: 'broker-routing-score', field: 'routingScore', label: 'Routing score', cases: [{ when: [{ field: 'isVerified', op: 'falsy' }], value: { literal: 'Not routed — unverified' } }], otherwise: { template: '{closureRatePercent}% closure · {responseTimeHours}h response · {rating}★' }, prdRef: 'Broker Lead Routing summary' },
  ],
  prd: ['broker-onboarding', 'broker-lead-routing'],
  idPrefix: 'brk',
}

export const brokers: BrokerProfile[] = [
  { id: 'brk-001', accountId: 'acc-003', name: 'Sanjay Behera', mobileNumber: '7008034567', status: 'KYC_APPROVED', previousStatus: '', isVerified: true, isPayoutEligible: true, languages: ['OD', 'HI'], operatingDistrict: 'geo-khordha', pincodes: '751024, 752050', responseTimeHours: 2, closureRatePercent: 18, rating: 4.6, rejectionCount: 0, reapplyAllowedAt: '', internalReason: '', createdAt: '2026-10-25T11:30:00.000Z', operatingDistricts: "[]", dueAt: '', extensionReason: '', reasonCategory: '', neededInfo: '', assigneeId: '', mergedIntoBrokerId: '' },
  { id: 'brk-002', accountId: 'acc-006', name: 'Deepak Nayak', mobileNumber: '9776067890', status: 'KYC_SUBMITTED', previousStatus: '', isVerified: false, isPayoutEligible: false, languages: ['OD'], operatingDistrict: 'geo-puri', pincodes: '752104', responseTimeHours: 5, closureRatePercent: 0, rating: 0, rejectionCount: 0, reapplyAllowedAt: '', internalReason: '', createdAt: '2026-12-01T08:30:00.000Z', operatingDistricts: "[]", dueAt: '2026-12-22T12:30:00.000Z', extensionReason: '', reasonCategory: '', neededInfo: '', assigneeId: 'emp-006', mergedIntoBrokerId: '' },
  { id: 'brk-003', accountId: '', name: 'Manoj Sethi', mobileNumber: '9853001122', status: 'KYC_APPROVED', previousStatus: '', isVerified: true, isPayoutEligible: true, languages: ['OD', 'EN'], operatingDistrict: 'geo-khordha', pincodes: '751024', responseTimeHours: 4, closureRatePercent: 12, rating: 4.2, rejectionCount: 0, reapplyAllowedAt: '', internalReason: '', createdAt: '2026-10-28T09:00:00.000Z', operatingDistricts: "[]", dueAt: '', extensionReason: '', reasonCategory: '', neededInfo: '', assigneeId: '', mergedIntoBrokerId: '' },
  { id: 'brk-004', accountId: 'acc-015', name: 'Ravi Kumar Naidu', mobileNumber: '9938050122', status: 'KYC_APPROVED', previousStatus: '', isVerified: true, isPayoutEligible: true, languages: ['TE', 'EN'], operatingDistrict: 'geo-guntur', pincodes: '522503, 522301', responseTimeHours: 3, closureRatePercent: 22, rating: 4.4, rejectionCount: 0, reapplyAllowedAt: '', internalReason: '', createdAt: '2026-10-21T06:00:00.000Z', operatingDistricts: "[]", dueAt: '', extensionReason: '', reasonCategory: '', neededInfo: '', assigneeId: '', mergedIntoBrokerId: '' },
  { id: 'brk-005', accountId: 'acc-016', name: 'Basavaraj Patil', mobileNumber: '8895058041', status: 'KYC_APPROVED', previousStatus: '', isVerified: true, isPayoutEligible: true, languages: ['KN', 'EN'], operatingDistrict: 'geo-mysuru', pincodes: '571314, 571103', responseTimeHours: 2, closureRatePercent: 15, rating: 4.1, rejectionCount: 0, reapplyAllowedAt: '', internalReason: '', createdAt: '2026-10-26T06:00:00.000Z', operatingDistricts: "[]", dueAt: '', extensionReason: '', reasonCategory: '', neededInfo: '', assigneeId: '', mergedIntoBrokerId: '' },
  { id: 'brk-006', accountId: 'acc-017', name: 'Murugan Subramaniam', mobileNumber: '8895065960', status: 'KYC_APPROVED', previousStatus: '', isVerified: true, isPayoutEligible: true, languages: ['TA', 'EN'], operatingDistrict: 'geo-coimbatore', pincodes: '642109, 641104', responseTimeHours: 0, closureRatePercent: 0, rating: 0, rejectionCount: 0, reapplyAllowedAt: '', internalReason: '', createdAt: '2026-10-31T06:00:00.000Z', operatingDistricts: "[]", dueAt: '', extensionReason: '', reasonCategory: '', neededInfo: '', assigneeId: '', mergedIntoBrokerId: '' },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in brokerMeta.rules. */
export const brokerRules: BusinessRule[] = [
  {
    id: 'broker-verified-only-approved',
    type: 'guard',
    entity: 'broker',
    description: 'Broker Onboarding §17 danger note',
    priority: 100,
    when: { any: [{ not: { field: 'isVerified', op: 'truthy' } }, { field: 'status', op: 'in', value: ['KYC_APPROVED', 'SUSPENDED', 'DUPLICATE_REVIEW'] }] },
    field: 'status',
    message: 'Only an approved broker can carry the verified flag',
    tests: [
      { input: { isVerified: true, status: '_OTHER' }, expectErrors: ['status'] },
      { input: { isVerified: true, status: 'KYC_APPROVED' } },
    ],
  },
]

export const entity: Entity<BrokerProfile> = {
  name: 'broker',
  rows: brokers,
  spec: brokerSpec,
  rules: brokerRules,
  relations: [
    { field: 'accountId', to: 'account' },
    { field: 'operatingDistrict', to: 'geography' },
    { field: 'assigneeId', to: 'employee' },
    { field: 'mergedIntoBrokerId', to: 'broker' },
  ],
}
