/**
 * PartnerReview — The review of a partner.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Closed Partner Panel).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const PARTNER_REVIEW_OUTCOMES = ['APPROVED', 'REJECTED'] as const

export type PartnerReview = {
  id: string
  partnerId: string
  categoriesReviewed: string[]
  checklist: string
  outcome: (typeof PARTNER_REVIEW_OUTCOMES)[number]
  notes: string
  recordedBy: string
  approvedBy: string
  approvedAt: string
  recordedAt: string
}

export const partnerReviewSpec: EntitySpec = {
  partnerId: { label: "Partner", required: true },
  categoriesReviewed: { label: "Categories reviewed" },
  checklist: { label: "Checklist" },
  outcome: { label: "Outcome", required: true, enum: PARTNER_REVIEW_OUTCOMES },
  notes: { label: "Notes" },
  recordedBy: { label: "Recorded by", required: true },
  approvedBy: { label: "Approved by" },
  approvedAt: { label: "Approved at" },
  recordedAt: { label: "Recorded at", required: true },
  id: { label: 'Id', required: true },
}

export const partnerReviewMeta: EntityMeta = {
  key: 'partnerReview',
  table: 'PartnerReview',
  label: "Partner review",
  labelPlural: "Partner reviews",
  titleField: 'id',
  spec: partnerReviewSpec,
  fields: [
    { key: 'partnerId', input: 'ref', ref: 'partner' },
    { key: 'categoriesReviewed', input: 'readonly', locked: true },
    { key: 'checklist', input: 'readonly', locked: true },
    { key: 'outcome', input: 'select', options: PARTNER_REVIEW_OUTCOMES },
    { key: 'notes', input: 'textarea', staffOnly: true },
    { key: 'recordedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'approvedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'approvedAt', input: 'datetime', locked: true },
    { key: 'recordedAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['closed-partner-panel'],
  idPrefix: 'pra',
}

export const partnerReviews: PartnerReview[] = [
  { id: "pra-001", partnerId: "ptn-001", categoriesReviewed: [], checklist: "{}", outcome: "APPROVED", notes: "Called the buyer; will visit on Saturday.", recordedBy: "acc-001", approvedBy: "acc-001", approvedAt: "2026-11-28T05:30:00.000Z", recordedAt: "2026-11-28T05:30:00.000Z" },
  { id: "pra-002", partnerId: "ptn-002", categoriesReviewed: [], checklist: "{}", outcome: "REJECTED", notes: "Owner confirmed boundary stones on the north side.", recordedBy: "acc-002", approvedBy: "acc-002", approvedAt: "2026-12-04T09:15:00.000Z", recordedAt: "2026-12-04T09:15:00.000Z" },
  { id: "pra-003", partnerId: "ptn-003", categoriesReviewed: [], checklist: "{}", outcome: "APPROVED", notes: "Waiting for the clear scan from the seller.", recordedBy: "acc-003", approvedBy: "acc-003", approvedAt: "", recordedAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<PartnerReview> = {
  name: 'partnerReview',
  rows: partnerReviews,
  spec: partnerReviewSpec,
  rules: [],
  relations: [
    { field: 'partnerId', to: 'partner' },
    { field: 'recordedBy', to: 'account' },
    { field: 'approvedBy', to: 'account' },
  ],
}
