/** Partner — a reviewed partner on the closed panel (finance, legal, document help) (Closed Partner Panel). */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const PARTNER_CATEGORIES = ['FINANCE', 'LEGAL', 'DOCUMENT_HELP'] as const
export const PARTNER_STATUSES = ['PENDING_REVIEW', 'REVIEWED', 'SUSPENDED', 'REMOVED'] as const

export type Partner = {
  id: string
  legalName: string
  categories: (typeof PARTNER_CATEGORIES)[number][]
  districts: string[]
  status: (typeof PARTNER_STATUSES)[number]
  agreementRef: string
  agreementValidUntil: string
  contactName: string
  contactMobile: string
  suspendedReason: string
  createdBy: string
  agreementSignedAt: string
  reviewedUntil: string
  suspendedBy: string
  suspendedAt: string
  createdAt: string
}

export const partnerSpec: EntitySpec = {
  legalName: { label: 'Legal name', required: true, min: 3, max: 120 },
  agreementRef: { label: 'Data agreement ref', max: 60 },
  agreementValidUntil: { label: 'Agreement valid until', type: 'date' },
  contactName: { label: 'Contact name', required: true, min: 2, max: 100 },
  contactMobile: { label: 'Contact mobile', required: true, type: 'phone' },
  suspendedReason: { label: 'Suspension reason', max: 1000 },
  agreementSignedAt: { label: "Agreement signed at" },
  reviewedUntil: { label: "Reviewed until" },
  suspendedBy: { label: "Suspended by" },
  suspendedAt: { label: "Suspended at" },
  createdAt: { label: "Created at" },
  id: { label: 'Id', required: true },
  categories: { label: 'Categories' },
  districts: { label: 'Districts' },
  status: { label: 'Status', enum: PARTNER_STATUSES },
  createdBy: { label: 'Created by' },
}

export const partnerMeta: EntityMeta = {
  key: 'partner',
  table: 'Partner',
  label: 'Partner',
  labelPlural: 'Partners',
  titleField: 'legalName',
  statusField: 'status',
  spec: partnerSpec,
  fields: [
    { key: 'legalName', input: 'text' },
    { key: 'categories', input: 'multiselect', options: PARTNER_CATEGORIES },
    { key: 'districts', input: 'multiselect', ref: 'geography', refFilter: { type: 'DISTRICT' } },
    { key: 'agreementRef', input: 'text' },
    { key: 'agreementValidUntil', input: 'date' },
    { key: 'contactName', input: 'text' },
    { key: 'contactMobile', input: 'phone' },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'suspendedReason', input: 'textarea', locked: true },
    { key: 'agreementSignedAt', input: 'datetime', locked: true },
    { key: 'reviewedUntil', input: 'date', locked: true },
    { key: 'suspendedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'suspendedAt', input: 'datetime', locked: true },
    { key: 'createdAt', input: 'datetime', locked: true },
  ],
  transitions: [
    { action: 'record_review', label: 'Record a review', from: ['PENDING_REVIEW'], to: { field: 'status' }, actors: ['ADMIN'], ask: [{ key: '_outcome', label: 'Result', input: 'select', options: ['APPROVED', 'REJECTED'] }, { key: '_notes', label: 'What you checked', input: 'textarea' }], guards: [{ field: '_outcome', op: 'truthy', message: 'Pick the result' }, { field: '_notes', op: 'minLength', value: 20, message: 'Write what you checked (at least 20 characters)' }], effects: [{ kind: 'create', entity: 'partnerReview', values: { partnerId: { field: 'id' }, categoriesReviewed: { field: 'categories' }, checklist: { field: '_notes' }, outcome: { field: '_outcome' }, notes: { field: '_notes' }, recordedBy: { field: '_actorId' }, approvedBy: { literal: '' }, approvedAt: { literal: '' }, recordedAt: { now: true } } }], prdRef: 'Partner Panel TR-015' },
    { action: 'review', label: 'Approve as second Admin', from: ['PENDING_REVIEW'], to: 'REVIEWED', actors: ['ADMIN'], guards: [{ field: 'agreementRef', op: 'truthy', message: 'A signed data agreement is required before a partner joins the panel' }, { field: 'agreementValidUntil', op: 'future', message: 'The data agreement must still be valid' }], tone: 'primary', prdRef: 'Partner Panel BR-001', related: [{ entity: 'partnerReview', foreignKey: 'partnerId', where: [{ field: 'outcome', op: 'eq', value: 'APPROVED' }], notByActor: 'recordedBy', expect: 'some', message: 'Another Admin must first record a review that passed' }], effects: [{ kind: 'update', entity: 'partnerReview', foreignKey: 'partnerId', where: [{ field: 'approvedBy', op: 'falsy' }], values: { approvedBy: { field: '_actorId' }, approvedAt: { now: true } } }], set: { reviewedUntil: { daysFromNow: 365 } } },
    { action: 'suspend', label: 'Suspend', from: ['REVIEWED'], to: 'SUSPENDED', actors: ['ADMIN'], inputs: ['suspendedReason'], guards: [{ field: 'suspendedReason', op: 'minLength', value: 20, message: 'Give a reason of at least 20 characters' }], tone: 'danger', prdRef: 'Partner Panel §17', set: { suspendedBy: { field: '_actorId' }, suspendedAt: { now: true } } },
    { action: 'reinstate', label: 'Send back to review', from: ['SUSPENDED'], to: 'PENDING_REVIEW', actors: ['ADMIN'], prdRef: 'Partner Panel §17' },
    { action: 'remove', label: 'Remove from panel', from: ['PENDING_REVIEW', 'REVIEWED', 'SUSPENDED'], to: 'REMOVED', actors: ['ADMIN'], tone: 'danger', prdRef: 'Partner Panel §17' },
  ],
  rules: [
  ],
  prd: ['admin-partner-panel'],
  idPrefix: 'ptn',
}

export const partners: Partner[] = [
  { id: 'ptn-001', legalName: 'Kalinga Rural Finance Pvt Ltd', categories: ['FINANCE'], districts: ['geo-khordha', 'geo-cuttack', 'geo-puri'], status: 'REVIEWED', agreementRef: 'DA-2026-014', agreementValidUntil: '2027-10-31', contactName: 'Prakash Dash', contactMobile: '9437550011', suspendedReason: '', createdBy: 'emp-001', agreementSignedAt: "2026-11-28T05:30:00.000Z", reviewedUntil: "2026-11-28", suspendedBy: "acc-001", suspendedAt: "2026-11-28T05:30:00.000Z", createdAt: "2026-11-28T05:30:00.000Z" },
  { id: 'ptn-002', legalName: 'Mohanty & Associates (Advocates)', categories: ['LEGAL', 'DOCUMENT_HELP'], districts: ['geo-khordha', 'geo-cuttack'], status: 'REVIEWED', agreementRef: 'DA-2026-015', agreementValidUntil: '2027-10-31', contactName: 'Adv. Rashmi Mohanty', contactMobile: '9861550022', suspendedReason: '', createdBy: 'emp-001', agreementSignedAt: "2026-12-04T09:15:00.000Z", reviewedUntil: "2026-12-04", suspendedBy: "acc-002", suspendedAt: "2026-12-04T09:15:00.000Z", createdAt: "2026-12-04T09:15:00.000Z" },
  { id: 'ptn-003', legalName: 'Utkal Land Records Services', categories: ['DOCUMENT_HELP'], districts: ['geo-puri'], status: 'PENDING_REVIEW', agreementRef: '', agreementValidUntil: '', contactName: 'Sibani Jena', contactMobile: '7008550033', suspendedReason: '', createdBy: 'emp-002', agreementSignedAt: "", reviewedUntil: "2026-12-11", suspendedBy: "acc-003", suspendedAt: "", createdAt: "2026-12-11T11:40:00.000Z" },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in partnerMeta.rules. */
export const partnerRules: BusinessRule[] = [
  {
    id: 'ptn-category',
    type: 'guard',
    entity: 'partner',
    description: 'Partner.categories',
    priority: 100,
    when: { field: 'categories', op: 'notEmpty' },
    field: 'categories',
    message: 'Pick at least one category',
    tests: [
      { input: { categories: '' }, expectErrors: ['categories'] },
      { input: { categories: 'x' } },
    ],
  },
]

export const entity: Entity<Partner> = {
  name: 'partner',
  rows: partners,
  spec: partnerSpec,
  rules: partnerRules,
  relations: [
    { field: 'districts', to: 'geography' },
    { field: 'suspendedBy', to: 'account' },
  ],
}
