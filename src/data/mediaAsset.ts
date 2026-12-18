/** MediaAsset — listing photos and videos; only APPROVED assets reach buyers (Boundary, Geometry & Media Validation BR-003). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

export const MEDIA_REVIEW_STATUSES = ['PENDING', 'APPROVED', 'REJECTED'] as const
export const MEDIA_TYPES = ['PHOTO', 'VIDEO'] as const

export type MediaAsset = {
  id: string
  listingId: string
  mediaType: (typeof MEDIA_TYPES)[number]
  caption: string
  reviewStatus: (typeof MEDIA_REVIEW_STATUSES)[number]
  rejectReason: string
  /** Visual placeholder tone in the gallery until real media storage exists. */
  tone: 'land' | 'road' | 'water'
  uploadedAt: string
}

export const mediaAssetSpec: EntitySpec = {
  listingId: { label: 'Listing', required: true },
  mediaType: { label: 'Media type', required: true, enum: MEDIA_TYPES },
  caption: { label: 'Caption', required: true, min: 3, max: 120 },
  rejectReason: { label: 'Reject reason', max: 500 },
}

export const mediaAssetMeta: EntityMeta = {
  key: 'mediaAsset',
  label: 'Media asset',
  labelPlural: 'Media assets',
  titleField: 'caption',
  statusField: 'reviewStatus',
  spec: mediaAssetSpec,
  fields: [
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'mediaType', input: 'select', options: MEDIA_TYPES },
    { key: 'caption', input: 'text' },
    { key: 'tone', input: 'select', options: ['land', 'road', 'water'] },
    { key: 'reviewStatus', input: 'readonly', locked: true },
    { key: 'rejectReason', input: 'textarea', staffOnly: true, locked: true },
  ],
  transitions: [
    { action: 'approve', label: 'Approve', from: ['PENDING', 'REJECTED'], to: 'APPROVED', actors: ['VERIFIER', 'VERIFICATION_LEAD', 'ADMIN'], prdRef: 'Boundary Validation (approve media)' },
    { action: 'reject', label: 'Reject', from: ['PENDING', 'APPROVED'], to: 'REJECTED', actors: ['VERIFIER', 'VERIFICATION_LEAD', 'ADMIN'], inputs: ['rejectReason'], guards: [{ field: 'rejectReason', op: 'minLength', value: 5, message: 'Give a reason' }], tone: 'danger', prdRef: 'Boundary Validation BR-003' },
  ],
  rules: [],
  prd: ['admin-boundary-validation', 'buyer-pdp'],
  idPrefix: 'med',
}

export const mediaAssets: MediaAsset[] = [
  { id: 'med-001', listingId: 'lst-001', mediaType: 'PHOTO', caption: 'Field from the east corner', reviewStatus: 'APPROVED', rejectReason: '', tone: 'land', uploadedAt: '2026-10-21T07:30:00.000Z' },
  { id: 'med-002', listingId: 'lst-001', mediaType: 'PHOTO', caption: 'Borewell and pump house', reviewStatus: 'APPROVED', rejectReason: '', tone: 'water', uploadedAt: '2026-10-21T07:31:00.000Z' },
  { id: 'med-003', listingId: 'lst-001', mediaType: 'PHOTO', caption: 'Approach road', reviewStatus: 'APPROVED', rejectReason: '', tone: 'road', uploadedAt: '2026-10-21T07:32:00.000Z' },
  { id: 'med-004', listingId: 'lst-002', mediaType: 'PHOTO', caption: 'Corner frontage', reviewStatus: 'APPROVED', rejectReason: '', tone: 'road', uploadedAt: '2026-10-27T07:30:00.000Z' },
  { id: 'med-005', listingId: 'lst-003', mediaType: 'PHOTO', caption: 'Mango trees in bloom', reviewStatus: 'APPROVED', rejectReason: '', tone: 'land', uploadedAt: '2026-11-11T07:30:00.000Z' },
  { id: 'med-006', listingId: 'lst-003', mediaType: 'PHOTO', caption: 'Neighbour house in frame', reviewStatus: 'REJECTED', rejectReason: 'Shows a neighbour’s house number', tone: 'land', uploadedAt: '2026-11-11T07:31:00.000Z' },
  { id: 'med-007', listingId: 'lst-004', mediaType: 'PHOTO', caption: 'Highway frontage', reviewStatus: 'APPROVED', rejectReason: '', tone: 'road', uploadedAt: '2026-11-14T07:30:00.000Z' },
  { id: 'med-008', listingId: 'lst-005', mediaType: 'VIDEO', caption: 'Coconut grove walk', reviewStatus: 'PENDING', rejectReason: '', tone: 'land', uploadedAt: '2026-12-09T07:30:00.000Z' },
]
