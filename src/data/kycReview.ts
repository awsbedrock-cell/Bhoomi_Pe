/**
 * KycReview — The decision on a seller's Aadhaar check.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Seller Onboarding & Identity Verification).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const KYC_REVIEW_DECISIONS = ['APPROVED', 'REJECTED', 'MORE_INFO'] as const

/** TODO(real): the hub gives no values for seller_reason_category — free text until engineering fixes the enum. */
export type KycReview = {
  id: string
  sellerId: string
  reviewerId: string
  decision: (typeof KYC_REVIEW_DECISIONS)[number]
  internalReason: string
  sellerReasonCategory: string
  aadhaarMaskedReference: string
  decidedAt: string
}

export const kycReviewSpec: EntitySpec = {
  sellerId: { label: "Seller", required: true },
  reviewerId: { label: "Reviewer", required: true },
  decision: { label: "Decision", required: true, enum: KYC_REVIEW_DECISIONS },
  internalReason: { label: "Internal reason" },
  sellerReasonCategory: { label: "Seller reason category" },
  aadhaarMaskedReference: { label: "Aadhaar masked reference" },
  decidedAt: { label: "Decided at", required: true },
  id: { label: 'Id', required: true },
}

export const kycReviewMeta: EntityMeta = {
  key: 'kycReview',
  table: 'KycReview',
  label: "KYC review",
  labelPlural: "KYC reviews",
  titleField: 'decision',
  spec: kycReviewSpec,
  fields: [
    { key: 'sellerId', input: 'ref', ref: 'seller' },
    { key: 'reviewerId', input: 'ref', ref: 'employee' },
    { key: 'decision', input: 'select', options: KYC_REVIEW_DECISIONS },
    { key: 'internalReason', input: 'textarea', staffOnly: true },
    { key: 'sellerReasonCategory', input: 'text' },
    { key: 'aadhaarMaskedReference', input: 'text' },
    { key: 'decidedAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['seller-onboarding-and-identity-verification'],
  idPrefix: 'kry',
}

export const kycReviews: KycReview[] = [
  { id: "kry-001", sellerId: "sel-001", reviewerId: "emp-001", decision: "APPROVED", internalReason: "Checked against the ROR and seller documents.", sellerReasonCategory: "", aadhaarMaskedReference: "XXXX-XXXX-4821", decidedAt: "2026-11-28T05:30:00.000Z" },
  { id: "kry-002", sellerId: "sel-002", reviewerId: "emp-002", decision: "REJECTED", internalReason: "Duplicate of an earlier entry; merged.", sellerReasonCategory: "", aadhaarMaskedReference: "XXXX-XXXX-1934", decidedAt: "2026-12-04T09:15:00.000Z" },
  { id: "kry-003", sellerId: "sel-003", reviewerId: "emp-003", decision: "MORE_INFO", internalReason: "Customer asked by phone; recorded by support.", sellerReasonCategory: "", aadhaarMaskedReference: "XXXX-XXXX-7706", decidedAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<KycReview> = {
  name: 'kycReview',
  rows: kycReviews,
  spec: kycReviewSpec,
  rules: [],
  relations: [
    { field: 'sellerId', to: 'seller' },
    { field: 'reviewerId', to: 'employee' },
  ],
}
