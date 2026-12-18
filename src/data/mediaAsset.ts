/** MediaAsset — listing photos and videos; only APPROVED assets reach buyers (Boundary, Geometry & Media Validation BR-003). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

export const MEDIA_REVIEW_STATUSES = ['PENDING', 'APPROVED', 'REJECTED'] as const
export const MEDIA_TYPES = ['PHOTO', 'VIDEO'] as const
export const MEDIA_VIEWS = ['AERIAL', 'BOUNDARY', 'ACCESS_ROAD', 'WATER_SOURCE', 'SURROUNDINGS'] as const

export type MediaAsset = {
  id: string
  listingId: string
  mediaType: (typeof MEDIA_TYPES)[number]
  view: (typeof MEDIA_VIEWS)[number]
  caption: string
  /** Image file served with the site (public/images). */
  src: string
  thumbSrc: string
  /** Where the photo was taken, as a position (0–100) on the listing's aerial photo plan. */
  planX: number
  planY: number
  capturedAt: string
  geoLat: number | null
  geoLng: number | null
  /** Image licence / source line shown with the photo. */
  credit: string
  reviewStatus: (typeof MEDIA_REVIEW_STATUSES)[number]
  rejectReason: string
  uploadedAt: string
}

export const mediaAssetSpec: EntitySpec = {
  listingId: { label: 'Listing', required: true },
  mediaType: { label: 'Media type', required: true, enum: MEDIA_TYPES },
  view: { label: 'View', required: true, enum: MEDIA_VIEWS },
  caption: { label: 'Caption', required: true, min: 3, max: 120 },
  src: { label: 'Image file', required: true, pattern: /\.(jpg|jpeg|png|webp)$/i, patternName: 'must be a JPG, PNG or WebP file' },
  planX: { label: 'Photo plan X', type: 'number', min: 0, max: 100 },
  planY: { label: 'Photo plan Y', type: 'number', min: 0, max: 100 },
  capturedAt: { label: 'Captured at', type: 'date' },
  geoLat: { label: 'Latitude', type: 'number', min: 6, max: 38 },
  geoLng: { label: 'Longitude', type: 'number', min: 68, max: 98 },
  credit: { label: 'Image credit', max: 200 },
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
    { key: 'view', input: 'select', options: MEDIA_VIEWS },
    { key: 'caption', input: 'text' },
    { key: 'src', input: 'text' },
    { key: 'thumbSrc', input: 'text' },
    { key: 'planX', input: 'number' },
    { key: 'planY', input: 'number' },
    { key: 'capturedAt', input: 'datetime' },
    { key: 'geoLat', input: 'number' },
    { key: 'geoLng', input: 'number' },
    { key: 'credit', input: 'text' },
    { key: 'reviewStatus', input: 'readonly', locked: true },
    { key: 'rejectReason', input: 'textarea', staffOnly: true, locked: true },
  ],
  transitions: [
    { action: 'approve', label: 'Approve', from: ['PENDING', 'REJECTED'], to: 'APPROVED', actors: ['VERIFIER', 'VERIFICATION_LEAD', 'ADMIN'], prdRef: 'Boundary Validation (approve media)' },
    { action: 'reject', label: 'Reject', from: ['PENDING', 'APPROVED'], to: 'REJECTED', actors: ['VERIFIER', 'VERIFICATION_LEAD', 'ADMIN'], inputs: ['rejectReason'], guards: [{ field: 'rejectReason', op: 'minLength', value: 5, message: 'Give a reason' }], tone: 'danger', prdRef: 'Boundary Validation BR-003' },
  ],
  rules: [
    { kind: 'set', id: 'media-thumb', when: [{ field: 'thumbSrc', op: 'falsy' }], set: { thumbSrc: { field: 'src' } }, prdRef: 'Display: thumbnail falls back to the full image' },
  ],
  prd: ['admin-boundary-validation', 'buyer-pdp', 'admin-remote-monitoring-ops'],
  idPrefix: 'med',
}

/**
 * Demo media: real aerial photographs from the USDA National Agriculture Imagery Program (NAIP, public domain),
 * used as stand-ins until owners and field agents upload photos of the actual plots.
 * TODO(real): replace with the listing's own approved photos.
 */
const NAIP = 'Sample aerial imagery · USDA NAIP (public domain) — stand-in until the plot’s own photos are uploaded'
const img = (name: string) => ({ src: `images/${name}.jpg`, thumbSrc: `images/${name}-thumb.jpg`, credit: NAIP })

export const mediaAssets: MediaAsset[] = [
  { id: 'med-001', listingId: 'lst-001', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Aerial view of the farmland', ...img('farm-1'), planX: 48, planY: 46, capturedAt: '2026-10-21T07:15:00.000Z', geoLat: 20.171, geoLng: 85.709, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-21T07:30:00.000Z' },
  { id: 'med-002', listingId: 'lst-001', mediaType: 'PHOTO', view: 'WATER_SOURCE', caption: 'Borewell and pond on the east edge', ...img('farm-2'), planX: 72, planY: 38, capturedAt: '2026-10-21T07:18:00.000Z', geoLat: 20.1712, geoLng: 85.7102, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-21T07:31:00.000Z' },
  { id: 'med-003', listingId: 'lst-001', mediaType: 'PHOTO', view: 'BOUNDARY', caption: 'Field boundaries from the north', ...img('farm-4'), planX: 30, planY: 22, capturedAt: '2026-10-21T07:24:00.000Z', geoLat: 20.1716, geoLng: 85.7088, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-21T07:32:00.000Z' },
  { id: 'med-004', listingId: 'lst-002', mediaType: 'PHOTO', view: 'SURROUNDINGS', caption: 'Plot and neighbourhood from above', ...img('urban-1'), planX: 52, planY: 55, capturedAt: '2026-10-27T06:40:00.000Z', geoLat: 20.353, geoLng: 85.819, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-27T07:30:00.000Z' },
  { id: 'med-005', listingId: 'lst-003', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Orchard canopy and access track', ...img('wooded-1'), planX: 44, planY: 50, capturedAt: '2026-11-11T05:55:00.000Z', geoLat: 20.112, geoLng: 85.831, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-11T07:30:00.000Z' },
  { id: 'med-006', listingId: 'lst-003', mediaType: 'PHOTO', view: 'SURROUNDINGS', caption: 'Neighbour house in frame', ...img('farm-3'), planX: 70, planY: 70, capturedAt: '2026-11-11T06:02:00.000Z', geoLat: 20.1118, geoLng: 85.8318, reviewStatus: 'REJECTED', rejectReason: 'Shows a neighbour’s house number', uploadedAt: '2026-11-11T07:31:00.000Z' },
  { id: 'med-007', listingId: 'lst-004', mediaType: 'PHOTO', view: 'ACCESS_ROAD', caption: 'Highway frontage and surroundings', ...img('commercial-1'), planX: 40, planY: 60, capturedAt: '2026-11-14T06:20:00.000Z', geoLat: 20.371, geoLng: 85.531, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-14T07:30:00.000Z' },
  { id: 'med-008', listingId: 'lst-005', mediaType: 'VIDEO', view: 'AERIAL', caption: 'Coconut grove from above', ...img('farm-3'), planX: 50, planY: 50, capturedAt: '2026-12-09T06:50:00.000Z', geoLat: 19.889, geoLng: 86.091, reviewStatus: 'PENDING', rejectReason: '', uploadedAt: '2026-12-09T07:30:00.000Z' },
]
