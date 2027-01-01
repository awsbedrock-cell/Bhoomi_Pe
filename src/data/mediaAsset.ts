/** MediaAsset — listing photos and videos; only APPROVED assets reach buyers (Boundary, Geometry & Media Validation BR-003). */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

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
  hasGeoTag: boolean
  reviewedBy: string
  reviewedAt: string
  rejectionReason: string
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
  hasGeoTag: { label: "Has geo tag" },
  reviewedBy: { label: "Reviewed by" },
  reviewedAt: { label: "Reviewed at" },
  rejectionReason: { label: "Rejection reason" },
  id: { label: 'Id', required: true },
  thumbSrc: { label: 'Thumb src' },
  reviewStatus: { label: 'Review status', enum: MEDIA_REVIEW_STATUSES },
  uploadedAt: { label: 'Uploaded at', type: 'date' },
}

export const mediaAssetMeta: EntityMeta = {
  key: 'mediaAsset',
  table: 'MediaAsset',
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
    { key: 'hasGeoTag', input: 'checkbox', locked: true },
    { key: 'reviewedBy', input: 'ref', ref: 'employee', locked: true },
    { key: 'reviewedAt', input: 'datetime', locked: true },
    { key: 'rejectionReason', input: 'textarea', locked: true },
  ],
  transitions: [
    { action: 'approve', label: 'Approve', from: ['PENDING', 'REJECTED'], to: 'APPROVED', actors: ['VERIFIER', 'VERIFICATION_LEAD', 'ADMIN'], prdRef: 'Boundary Validation (approve media)' },
    { action: 'reject', label: 'Reject', from: ['PENDING', 'APPROVED'], to: 'REJECTED', actors: ['VERIFIER', 'VERIFICATION_LEAD', 'ADMIN'], inputs: ['rejectReason'], guards: [{ field: 'rejectReason', op: 'minLength', value: 5, message: 'Give a reason' }], tone: 'danger', prdRef: 'Boundary Validation BR-003' },
  ],
  rules: [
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
  { id: 'med-001', listingId: 'lst-001', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Aerial view of the farmland', ...img('farm-1'), planX: 48, planY: 46, capturedAt: '2026-10-21T07:15:00.000Z', geoLat: 20.171, geoLng: 85.709, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-21T07:30:00.000Z', hasGeoTag: false, reviewedBy: "emp-001", reviewedAt: "2026-11-28T05:30:00.000Z", rejectionReason: "Checked against the ROR and seller documents." },
  { id: 'med-002', listingId: 'lst-001', mediaType: 'PHOTO', view: 'WATER_SOURCE', caption: 'Borewell and pond on the east edge', ...img('farm-2'), planX: 72, planY: 38, capturedAt: '2026-10-21T07:18:00.000Z', geoLat: 20.1712, geoLng: 85.7102, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-21T07:31:00.000Z', hasGeoTag: false, reviewedBy: "emp-002", reviewedAt: "2026-12-04T09:15:00.000Z", rejectionReason: "Duplicate of an earlier entry; merged." },
  { id: 'med-003', listingId: 'lst-001', mediaType: 'PHOTO', view: 'BOUNDARY', caption: 'Field boundaries from the north', ...img('farm-4'), planX: 30, planY: 22, capturedAt: '2026-10-21T07:24:00.000Z', geoLat: 20.1716, geoLng: 85.7088, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-21T07:32:00.000Z', hasGeoTag: false, reviewedBy: "emp-003", reviewedAt: "", rejectionReason: "Customer asked by phone; recorded by support." },
  { id: 'med-004', listingId: 'lst-002', mediaType: 'PHOTO', view: 'SURROUNDINGS', caption: 'Plot and neighbourhood from above', ...img('urban-1'), planX: 52, planY: 55, capturedAt: '2026-10-27T06:40:00.000Z', geoLat: 20.353, geoLng: 85.819, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-27T07:30:00.000Z', hasGeoTag: false, reviewedBy: "emp-004", reviewedAt: "2026-12-16T07:05:00.000Z", rejectionReason: "Documents did not match the listing details." },
  { id: 'med-005', listingId: 'lst-003', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Orchard canopy and access track', ...img('wooded-1'), planX: 44, planY: 50, capturedAt: '2026-11-11T05:55:00.000Z', geoLat: 20.112, geoLng: 85.831, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-11T07:30:00.000Z', hasGeoTag: false, reviewedBy: "emp-005", reviewedAt: "2026-11-28T05:30:00.000Z", rejectionReason: "Checked against the ROR and seller documents." },
  { id: 'med-006', listingId: 'lst-003', mediaType: 'PHOTO', view: 'SURROUNDINGS', caption: 'Neighbour house in frame', ...img('farm-3'), planX: 70, planY: 70, capturedAt: '2026-11-11T06:02:00.000Z', geoLat: 20.1118, geoLng: 85.8318, reviewStatus: 'REJECTED', rejectReason: 'Shows a neighbour’s house number', uploadedAt: '2026-11-11T07:31:00.000Z', hasGeoTag: false, reviewedBy: "emp-006", reviewedAt: "2026-12-04T09:15:00.000Z", rejectionReason: "Duplicate of an earlier entry; merged." },
  { id: 'med-007', listingId: 'lst-004', mediaType: 'PHOTO', view: 'ACCESS_ROAD', caption: 'Highway frontage and surroundings', ...img('commercial-1'), planX: 40, planY: 60, capturedAt: '2026-11-14T06:20:00.000Z', geoLat: 20.371, geoLng: 85.531, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-14T07:30:00.000Z', hasGeoTag: false, reviewedBy: "emp-007", reviewedAt: "2026-12-11T11:40:00.000Z", rejectionReason: "Customer asked by phone; recorded by support." },
  { id: 'med-008', listingId: 'lst-005', mediaType: 'VIDEO', view: 'AERIAL', caption: 'Coconut grove from above', ...img('farm-3'), planX: 50, planY: 50, capturedAt: '2026-12-09T06:50:00.000Z', geoLat: 19.889, geoLng: 86.091, reviewStatus: 'PENDING', rejectReason: '', uploadedAt: '2026-12-09T07:30:00.000Z', hasGeoTag: false, reviewedBy: "emp-008", reviewedAt: "2026-12-16T07:05:00.000Z", rejectionReason: "Documents did not match the listing details." },
  { id: 'med-009', listingId: 'lst-011', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Aerial view of the land', ...img('farm-1'), planX: 20, planY: 30, capturedAt: '2026-10-18T04:00:00.000Z', geoLat: 12.07, geoLng: 76.69, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-18T05:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-009", reviewedAt: "2026-11-28T05:30:00.000Z", rejectionReason: "Checked against the ROR and seller documents." },
  { id: 'med-010', listingId: 'lst-011', mediaType: 'PHOTO', view: 'BOUNDARY', caption: 'Boundary stone, north-east corner', ...img('farm-2'), planX: 48, planY: 47, capturedAt: '2026-10-18T05:00:00.000Z', geoLat: 12.071, geoLng: 76.691, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-18T06:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-010", reviewedAt: "2026-12-04T09:15:00.000Z", rejectionReason: "Duplicate of an earlier entry; merged." },
  { id: 'med-011', listingId: 'lst-011', mediaType: 'PHOTO', view: 'ACCESS_ROAD', caption: 'Access road at the gate', ...img('farm-3'), planX: 76, planY: 64, capturedAt: '2026-10-18T06:00:00.000Z', geoLat: 12.072, geoLng: 76.692, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-18T07:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-001", reviewedAt: "2026-12-11T11:40:00.000Z", rejectionReason: "Customer asked by phone; recorded by support." },
  { id: 'med-012', listingId: 'lst-012', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Aerial view of the land', ...img('farm-1'), planX: 20, planY: 30, capturedAt: '2026-10-20T04:00:00.000Z', geoLat: 12.31, geoLng: 76.36, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-20T05:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-002", reviewedAt: "2026-12-16T07:05:00.000Z", rejectionReason: "Documents did not match the listing details." },
  { id: 'med-013', listingId: 'lst-012', mediaType: 'PHOTO', view: 'BOUNDARY', caption: 'Boundary stone, north-east corner', ...img('farm-2'), planX: 48, planY: 47, capturedAt: '2026-10-20T05:00:00.000Z', geoLat: 12.311, geoLng: 76.361, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-20T06:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-003", reviewedAt: "2026-11-28T05:30:00.000Z", rejectionReason: "Checked against the ROR and seller documents." },
  { id: 'med-014', listingId: 'lst-012', mediaType: 'PHOTO', view: 'ACCESS_ROAD', caption: 'Access road at the gate', ...img('farm-3'), planX: 76, planY: 64, capturedAt: '2026-10-20T06:00:00.000Z', geoLat: 12.312, geoLng: 76.362, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-20T07:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-004", reviewedAt: "2026-12-04T09:15:00.000Z", rejectionReason: "Duplicate of an earlier entry; merged." },
  { id: 'med-015', listingId: 'lst-013', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Aerial view of the land', ...img('urban-1'), planX: 20, planY: 30, capturedAt: '2026-10-22T04:00:00.000Z', geoLat: 13.31, geoLng: 76.92, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-22T05:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-005", reviewedAt: "2026-12-11T11:40:00.000Z", rejectionReason: "Customer asked by phone; recorded by support." },
  { id: 'med-016', listingId: 'lst-013', mediaType: 'PHOTO', view: 'BOUNDARY', caption: 'Boundary stone, north-east corner', ...img('farm-4'), planX: 48, planY: 47, capturedAt: '2026-10-22T05:00:00.000Z', geoLat: 13.311, geoLng: 76.921, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-22T06:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-006", reviewedAt: "2026-12-16T07:05:00.000Z", rejectionReason: "Documents did not match the listing details." },
  { id: 'med-017', listingId: 'lst-013', mediaType: 'PHOTO', view: 'ACCESS_ROAD', caption: 'Access road at the gate', ...img('urban-1'), planX: 76, planY: 64, capturedAt: '2026-10-22T06:00:00.000Z', geoLat: 13.312, geoLng: 76.922, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-22T07:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-007", reviewedAt: "2026-11-28T05:30:00.000Z", rejectionReason: "Checked against the ROR and seller documents." },
  { id: 'med-018', listingId: 'lst-014', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Aerial view of the land', ...img('wooded-1'), planX: 20, planY: 30, capturedAt: '2026-10-24T04:00:00.000Z', geoLat: 16.43, geoLng: 80.53, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-24T05:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-008", reviewedAt: "2026-12-04T09:15:00.000Z", rejectionReason: "Duplicate of an earlier entry; merged." },
  { id: 'med-019', listingId: 'lst-014', mediaType: 'PHOTO', view: 'BOUNDARY', caption: 'Boundary stone, north-east corner', ...img('farm-2'), planX: 48, planY: 47, capturedAt: '2026-10-24T05:00:00.000Z', geoLat: 16.431, geoLng: 80.531, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-24T06:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-009", reviewedAt: "2026-12-11T11:40:00.000Z", rejectionReason: "Customer asked by phone; recorded by support." },
  { id: 'med-020', listingId: 'lst-014', mediaType: 'PHOTO', view: 'ACCESS_ROAD', caption: 'Access road at the gate', ...img('wooded-1'), planX: 76, planY: 64, capturedAt: '2026-10-24T06:00:00.000Z', geoLat: 16.432, geoLng: 80.532, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-24T07:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-010", reviewedAt: "2026-12-16T07:05:00.000Z", rejectionReason: "Documents did not match the listing details." },
  { id: 'med-021', listingId: 'lst-015', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Aerial view of the land', ...img('farm-1'), planX: 20, planY: 30, capturedAt: '2026-10-26T04:00:00.000Z', geoLat: 16.27, geoLng: 80.62, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-26T05:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-001", reviewedAt: "2026-11-28T05:30:00.000Z", rejectionReason: "Checked against the ROR and seller documents." },
  { id: 'med-022', listingId: 'lst-015', mediaType: 'PHOTO', view: 'BOUNDARY', caption: 'Boundary stone, north-east corner', ...img('farm-2'), planX: 48, planY: 47, capturedAt: '2026-10-26T05:00:00.000Z', geoLat: 16.271, geoLng: 80.621, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-26T06:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-002", reviewedAt: "2026-12-04T09:15:00.000Z", rejectionReason: "Duplicate of an earlier entry; merged." },
  { id: 'med-023', listingId: 'lst-015', mediaType: 'PHOTO', view: 'ACCESS_ROAD', caption: 'Access road at the gate', ...img('farm-3'), planX: 76, planY: 64, capturedAt: '2026-10-26T06:00:00.000Z', geoLat: 16.272, geoLng: 80.622, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-26T07:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-003", reviewedAt: "2026-12-11T11:40:00.000Z", rejectionReason: "Customer asked by phone; recorded by support." },
  { id: 'med-024', listingId: 'lst-016', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Aerial view of the land', ...img('commercial-1'), planX: 20, planY: 30, capturedAt: '2026-10-28T04:00:00.000Z', geoLat: 17.15, geoLng: 78.3, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-28T05:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-004", reviewedAt: "2026-12-16T07:05:00.000Z", rejectionReason: "Documents did not match the listing details." },
  { id: 'med-025', listingId: 'lst-016', mediaType: 'PHOTO', view: 'BOUNDARY', caption: 'Boundary stone, north-east corner', ...img('urban-1'), planX: 48, planY: 47, capturedAt: '2026-10-28T05:00:00.000Z', geoLat: 17.151, geoLng: 78.301, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-28T06:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-005", reviewedAt: "2026-11-28T05:30:00.000Z", rejectionReason: "Checked against the ROR and seller documents." },
  { id: 'med-026', listingId: 'lst-016', mediaType: 'PHOTO', view: 'ACCESS_ROAD', caption: 'Access road at the gate', ...img('commercial-1'), planX: 76, planY: 64, capturedAt: '2026-10-28T06:00:00.000Z', geoLat: 17.152, geoLng: 78.302, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-28T07:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-006", reviewedAt: "2026-12-04T09:15:00.000Z", rejectionReason: "Duplicate of an earlier entry; merged." },
  { id: 'med-027', listingId: 'lst-017', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Aerial view of the land', ...img('farm-1'), planX: 20, planY: 30, capturedAt: '2026-10-30T04:00:00.000Z', geoLat: 17.32, geoLng: 78.13, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-30T05:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-007", reviewedAt: "2026-12-11T11:40:00.000Z", rejectionReason: "Customer asked by phone; recorded by support." },
  { id: 'med-028', listingId: 'lst-017', mediaType: 'PHOTO', view: 'BOUNDARY', caption: 'Boundary stone, north-east corner', ...img('farm-2'), planX: 48, planY: 47, capturedAt: '2026-10-30T05:00:00.000Z', geoLat: 17.321, geoLng: 78.131, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-30T06:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-008", reviewedAt: "2026-12-16T07:05:00.000Z", rejectionReason: "Documents did not match the listing details." },
  { id: 'med-029', listingId: 'lst-017', mediaType: 'PHOTO', view: 'ACCESS_ROAD', caption: 'Access road at the gate', ...img('farm-3'), planX: 76, planY: 64, capturedAt: '2026-10-30T06:00:00.000Z', geoLat: 17.322, geoLng: 78.132, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-10-30T07:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-009", reviewedAt: "2026-11-28T05:30:00.000Z", rejectionReason: "Checked against the ROR and seller documents." },
  { id: 'med-030', listingId: 'lst-018', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Aerial view of the land', ...img('farm-1'), planX: 20, planY: 30, capturedAt: '2026-11-01T04:00:00.000Z', geoLat: 10.82, geoLng: 77.02, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-01T05:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-010", reviewedAt: "2026-12-04T09:15:00.000Z", rejectionReason: "Duplicate of an earlier entry; merged." },
  { id: 'med-031', listingId: 'lst-018', mediaType: 'PHOTO', view: 'BOUNDARY', caption: 'Boundary stone, north-east corner', ...img('farm-2'), planX: 48, planY: 47, capturedAt: '2026-11-01T05:00:00.000Z', geoLat: 10.821, geoLng: 77.021, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-01T06:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-001", reviewedAt: "2026-12-11T11:40:00.000Z", rejectionReason: "Customer asked by phone; recorded by support." },
  { id: 'med-032', listingId: 'lst-018', mediaType: 'PHOTO', view: 'ACCESS_ROAD', caption: 'Access road at the gate', ...img('farm-3'), planX: 76, planY: 64, capturedAt: '2026-11-01T06:00:00.000Z', geoLat: 10.822, geoLng: 77.022, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-01T07:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-002", reviewedAt: "2026-12-16T07:05:00.000Z", rejectionReason: "Documents did not match the listing details." },
  { id: 'med-033', listingId: 'lst-019', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Aerial view of the land', ...img('urban-1'), planX: 20, planY: 30, capturedAt: '2026-11-03T04:00:00.000Z', geoLat: 11.24, geoLng: 76.96, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-03T05:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-003", reviewedAt: "2026-11-28T05:30:00.000Z", rejectionReason: "Checked against the ROR and seller documents." },
  { id: 'med-034', listingId: 'lst-019', mediaType: 'PHOTO', view: 'BOUNDARY', caption: 'Boundary stone, north-east corner', ...img('farm-4'), planX: 48, planY: 47, capturedAt: '2026-11-03T05:00:00.000Z', geoLat: 11.241, geoLng: 76.961, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-03T06:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-004", reviewedAt: "2026-12-04T09:15:00.000Z", rejectionReason: "Duplicate of an earlier entry; merged." },
  { id: 'med-035', listingId: 'lst-019', mediaType: 'PHOTO', view: 'ACCESS_ROAD', caption: 'Access road at the gate', ...img('urban-1'), planX: 76, planY: 64, capturedAt: '2026-11-03T06:00:00.000Z', geoLat: 11.242, geoLng: 76.962, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-03T07:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-005", reviewedAt: "2026-12-11T11:40:00.000Z", rejectionReason: "Customer asked by phone; recorded by support." },
  { id: 'med-036', listingId: 'lst-020', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Aerial view of the land', ...img('wooded-1'), planX: 20, planY: 30, capturedAt: '2026-11-05T04:00:00.000Z', geoLat: 20.16, geoLng: 85.7, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-05T05:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-006", reviewedAt: "2026-12-16T07:05:00.000Z", rejectionReason: "Documents did not match the listing details." },
  { id: 'med-037', listingId: 'lst-020', mediaType: 'PHOTO', view: 'BOUNDARY', caption: 'Boundary stone, north-east corner', ...img('farm-2'), planX: 48, planY: 47, capturedAt: '2026-11-05T05:00:00.000Z', geoLat: 20.161, geoLng: 85.701, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-05T06:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-007", reviewedAt: "2026-11-28T05:30:00.000Z", rejectionReason: "Checked against the ROR and seller documents." },
  { id: 'med-038', listingId: 'lst-020', mediaType: 'PHOTO', view: 'ACCESS_ROAD', caption: 'Access road at the gate', ...img('wooded-1'), planX: 76, planY: 64, capturedAt: '2026-11-05T06:00:00.000Z', geoLat: 20.162, geoLng: 85.702, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-05T07:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-008", reviewedAt: "2026-12-04T09:15:00.000Z", rejectionReason: "Duplicate of an earlier entry; merged." },
  { id: 'med-039', listingId: 'lst-021', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Aerial view of the land', ...img('farm-1'), planX: 20, planY: 30, capturedAt: '2026-11-07T04:00:00.000Z', geoLat: 20.52, geoLng: 85.63, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-07T05:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-009", reviewedAt: "2026-12-11T11:40:00.000Z", rejectionReason: "Customer asked by phone; recorded by support." },
  { id: 'med-040', listingId: 'lst-021', mediaType: 'PHOTO', view: 'BOUNDARY', caption: 'Boundary stone, north-east corner', ...img('farm-2'), planX: 48, planY: 47, capturedAt: '2026-11-07T05:00:00.000Z', geoLat: 20.521, geoLng: 85.631, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-07T06:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-010", reviewedAt: "2026-12-16T07:05:00.000Z", rejectionReason: "Documents did not match the listing details." },
  { id: 'med-041', listingId: 'lst-021', mediaType: 'PHOTO', view: 'ACCESS_ROAD', caption: 'Access road at the gate', ...img('farm-3'), planX: 76, planY: 64, capturedAt: '2026-11-07T06:00:00.000Z', geoLat: 20.522, geoLng: 85.632, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-07T07:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-001", reviewedAt: "2026-11-28T05:30:00.000Z", rejectionReason: "Checked against the ROR and seller documents." },
  { id: 'med-042', listingId: 'lst-022', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Aerial view of the land', ...img('commercial-1'), planX: 20, planY: 30, capturedAt: '2026-11-09T04:00:00.000Z', geoLat: 19.96, geoLng: 85.82, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-09T05:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-002", reviewedAt: "2026-12-04T09:15:00.000Z", rejectionReason: "Duplicate of an earlier entry; merged." },
  { id: 'med-043', listingId: 'lst-022', mediaType: 'PHOTO', view: 'BOUNDARY', caption: 'Boundary stone, north-east corner', ...img('urban-1'), planX: 48, planY: 47, capturedAt: '2026-11-09T05:00:00.000Z', geoLat: 19.961, geoLng: 85.821, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-09T06:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-003", reviewedAt: "2026-12-11T11:40:00.000Z", rejectionReason: "Customer asked by phone; recorded by support." },
  { id: 'med-044', listingId: 'lst-022', mediaType: 'PHOTO', view: 'ACCESS_ROAD', caption: 'Access road at the gate', ...img('commercial-1'), planX: 76, planY: 64, capturedAt: '2026-11-09T06:00:00.000Z', geoLat: 19.962, geoLng: 85.822, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-09T07:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-004", reviewedAt: "2026-12-16T07:05:00.000Z", rejectionReason: "Documents did not match the listing details." },
  { id: 'med-045', listingId: 'lst-023', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Aerial view of the land', ...img('farm-1'), planX: 20, planY: 30, capturedAt: '2026-11-11T04:00:00.000Z', geoLat: 12.07, geoLng: 76.69, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-11T05:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-005", reviewedAt: "2026-11-28T05:30:00.000Z", rejectionReason: "Checked against the ROR and seller documents." },
  { id: 'med-046', listingId: 'lst-023', mediaType: 'PHOTO', view: 'BOUNDARY', caption: 'Boundary stone, north-east corner', ...img('farm-2'), planX: 48, planY: 47, capturedAt: '2026-11-11T05:00:00.000Z', geoLat: 12.071, geoLng: 76.691, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-11T06:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-006", reviewedAt: "2026-12-04T09:15:00.000Z", rejectionReason: "Duplicate of an earlier entry; merged." },
  { id: 'med-047', listingId: 'lst-023', mediaType: 'PHOTO', view: 'ACCESS_ROAD', caption: 'Access road at the gate', ...img('farm-3'), planX: 76, planY: 64, capturedAt: '2026-11-11T06:00:00.000Z', geoLat: 12.072, geoLng: 76.692, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-11T07:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-007", reviewedAt: "2026-12-11T11:40:00.000Z", rejectionReason: "Customer asked by phone; recorded by support." },
  { id: 'med-048', listingId: 'lst-024', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Aerial view of the land', ...img('farm-1'), planX: 20, planY: 30, capturedAt: '2026-11-13T04:00:00.000Z', geoLat: 12.31, geoLng: 76.36, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-13T05:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-008", reviewedAt: "2026-12-16T07:05:00.000Z", rejectionReason: "Documents did not match the listing details." },
  { id: 'med-049', listingId: 'lst-024', mediaType: 'PHOTO', view: 'BOUNDARY', caption: 'Boundary stone, north-east corner', ...img('farm-2'), planX: 48, planY: 47, capturedAt: '2026-11-13T05:00:00.000Z', geoLat: 12.311, geoLng: 76.361, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-13T06:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-009", reviewedAt: "2026-11-28T05:30:00.000Z", rejectionReason: "Checked against the ROR and seller documents." },
  { id: 'med-050', listingId: 'lst-024', mediaType: 'PHOTO', view: 'ACCESS_ROAD', caption: 'Access road at the gate', ...img('farm-3'), planX: 76, planY: 64, capturedAt: '2026-11-13T06:00:00.000Z', geoLat: 12.312, geoLng: 76.362, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-13T07:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-010", reviewedAt: "2026-12-04T09:15:00.000Z", rejectionReason: "Duplicate of an earlier entry; merged." },
  { id: 'med-051', listingId: 'lst-025', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Aerial view of the land', ...img('urban-1'), planX: 20, planY: 30, capturedAt: '2026-11-15T04:00:00.000Z', geoLat: 13.31, geoLng: 76.92, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-15T05:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-001", reviewedAt: "2026-12-11T11:40:00.000Z", rejectionReason: "Customer asked by phone; recorded by support." },
  { id: 'med-052', listingId: 'lst-025', mediaType: 'PHOTO', view: 'BOUNDARY', caption: 'Boundary stone, north-east corner', ...img('farm-4'), planX: 48, planY: 47, capturedAt: '2026-11-15T05:00:00.000Z', geoLat: 13.311, geoLng: 76.921, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-15T06:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-002", reviewedAt: "2026-12-16T07:05:00.000Z", rejectionReason: "Documents did not match the listing details." },
  { id: 'med-053', listingId: 'lst-025', mediaType: 'PHOTO', view: 'ACCESS_ROAD', caption: 'Access road at the gate', ...img('urban-1'), planX: 76, planY: 64, capturedAt: '2026-11-15T06:00:00.000Z', geoLat: 13.312, geoLng: 76.922, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-15T07:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-003", reviewedAt: "2026-11-28T05:30:00.000Z", rejectionReason: "Checked against the ROR and seller documents." },
  { id: 'med-054', listingId: 'lst-026', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Aerial view of the land', ...img('wooded-1'), planX: 20, planY: 30, capturedAt: '2026-11-17T04:00:00.000Z', geoLat: 16.43, geoLng: 80.53, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-17T05:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-004", reviewedAt: "2026-12-04T09:15:00.000Z", rejectionReason: "Duplicate of an earlier entry; merged." },
  { id: 'med-055', listingId: 'lst-026', mediaType: 'PHOTO', view: 'BOUNDARY', caption: 'Boundary stone, north-east corner', ...img('farm-2'), planX: 48, planY: 47, capturedAt: '2026-11-17T05:00:00.000Z', geoLat: 16.431, geoLng: 80.531, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-17T06:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-005", reviewedAt: "2026-12-11T11:40:00.000Z", rejectionReason: "Customer asked by phone; recorded by support." },
  { id: 'med-056', listingId: 'lst-026', mediaType: 'PHOTO', view: 'ACCESS_ROAD', caption: 'Access road at the gate', ...img('wooded-1'), planX: 76, planY: 64, capturedAt: '2026-11-17T06:00:00.000Z', geoLat: 16.432, geoLng: 80.532, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-17T07:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-006", reviewedAt: "2026-12-16T07:05:00.000Z", rejectionReason: "Documents did not match the listing details." },
  { id: 'med-057', listingId: 'lst-027', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Aerial view of the land', ...img('farm-1'), planX: 20, planY: 30, capturedAt: '2026-11-19T04:00:00.000Z', geoLat: 16.27, geoLng: 80.62, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-19T05:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-007", reviewedAt: "2026-11-28T05:30:00.000Z", rejectionReason: "Checked against the ROR and seller documents." },
  { id: 'med-058', listingId: 'lst-027', mediaType: 'PHOTO', view: 'BOUNDARY', caption: 'Boundary stone, north-east corner', ...img('farm-2'), planX: 48, planY: 47, capturedAt: '2026-11-19T05:00:00.000Z', geoLat: 16.271, geoLng: 80.621, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-19T06:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-008", reviewedAt: "2026-12-04T09:15:00.000Z", rejectionReason: "Duplicate of an earlier entry; merged." },
  { id: 'med-059', listingId: 'lst-027', mediaType: 'PHOTO', view: 'ACCESS_ROAD', caption: 'Access road at the gate', ...img('farm-3'), planX: 76, planY: 64, capturedAt: '2026-11-19T06:00:00.000Z', geoLat: 16.272, geoLng: 80.622, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-19T07:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-009", reviewedAt: "2026-12-11T11:40:00.000Z", rejectionReason: "Customer asked by phone; recorded by support." },
  { id: 'med-060', listingId: 'lst-028', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Aerial view of the land', ...img('commercial-1'), planX: 20, planY: 30, capturedAt: '2026-11-21T04:00:00.000Z', geoLat: 17.15, geoLng: 78.3, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-21T05:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-010", reviewedAt: "2026-12-16T07:05:00.000Z", rejectionReason: "Documents did not match the listing details." },
  { id: 'med-061', listingId: 'lst-028', mediaType: 'PHOTO', view: 'BOUNDARY', caption: 'Boundary stone, north-east corner', ...img('urban-1'), planX: 48, planY: 47, capturedAt: '2026-11-21T05:00:00.000Z', geoLat: 17.151, geoLng: 78.301, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-21T06:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-001", reviewedAt: "2026-11-28T05:30:00.000Z", rejectionReason: "Checked against the ROR and seller documents." },
  { id: 'med-062', listingId: 'lst-028', mediaType: 'PHOTO', view: 'ACCESS_ROAD', caption: 'Access road at the gate', ...img('commercial-1'), planX: 76, planY: 64, capturedAt: '2026-11-21T06:00:00.000Z', geoLat: 17.152, geoLng: 78.302, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-21T07:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-002", reviewedAt: "2026-12-04T09:15:00.000Z", rejectionReason: "Duplicate of an earlier entry; merged." },
  { id: 'med-063', listingId: 'lst-029', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Aerial view of the land', ...img('farm-1'), planX: 20, planY: 30, capturedAt: '2026-11-23T04:00:00.000Z', geoLat: 17.32, geoLng: 78.13, reviewStatus: 'PENDING', rejectReason: '', uploadedAt: '2026-11-23T05:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-003", reviewedAt: "2026-12-11T11:40:00.000Z", rejectionReason: "Customer asked by phone; recorded by support." },
  { id: 'med-064', listingId: 'lst-030', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Aerial view of the land', ...img('farm-1'), planX: 20, planY: 30, capturedAt: '2026-11-25T04:00:00.000Z', geoLat: 10.82, geoLng: 77.02, reviewStatus: 'PENDING', rejectReason: '', uploadedAt: '2026-11-25T05:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-004", reviewedAt: "2026-12-16T07:05:00.000Z", rejectionReason: "Documents did not match the listing details." },
  { id: 'med-065', listingId: 'lst-031', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Aerial view of the land', ...img('urban-1'), planX: 20, planY: 30, capturedAt: '2026-11-27T04:00:00.000Z', geoLat: 11.24, geoLng: 76.96, reviewStatus: 'PENDING', rejectReason: '', uploadedAt: '2026-11-27T05:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-005", reviewedAt: "2026-11-28T05:30:00.000Z", rejectionReason: "Checked against the ROR and seller documents." },
  { id: 'med-066', listingId: 'lst-032', mediaType: 'PHOTO', view: 'AERIAL', caption: 'Aerial view of the land', ...img('wooded-1'), planX: 20, planY: 30, capturedAt: '2026-11-29T04:00:00.000Z', geoLat: 20.16, geoLng: 85.7, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-29T05:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-006", reviewedAt: "2026-12-04T09:15:00.000Z", rejectionReason: "Duplicate of an earlier entry; merged." },
  { id: 'med-067', listingId: 'lst-032', mediaType: 'PHOTO', view: 'BOUNDARY', caption: 'Boundary stone, north-east corner', ...img('farm-2'), planX: 48, planY: 47, capturedAt: '2026-11-29T05:00:00.000Z', geoLat: 20.161, geoLng: 85.701, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-29T06:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-007", reviewedAt: "2026-12-11T11:40:00.000Z", rejectionReason: "Customer asked by phone; recorded by support." },
  { id: 'med-068', listingId: 'lst-032', mediaType: 'PHOTO', view: 'ACCESS_ROAD', caption: 'Access road at the gate', ...img('wooded-1'), planX: 76, planY: 64, capturedAt: '2026-11-29T06:00:00.000Z', geoLat: 20.162, geoLng: 85.702, reviewStatus: 'APPROVED', rejectReason: '', uploadedAt: '2026-11-29T07:00:00.000Z', hasGeoTag: false, reviewedBy: "emp-008", reviewedAt: "2026-12-16T07:05:00.000Z", rejectionReason: "Documents did not match the listing details." },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in mediaAssetMeta.rules. */
export const mediaAssetRules: BusinessRule[] = [
  {
    id: 'media-thumb',
    type: 'set',
    entity: 'mediaAsset',
    description: 'Display: thumbnail falls back to the full image',
    priority: 10,
    when: { field: 'thumbSrc', op: 'empty' },
    field: 'thumbSrc',
    formula: 'src',
    tests: [
      { input: { thumbSrc: '', src: 'x' }, expectPatch: { thumbSrc: 'x' } },
    ],
  },
]

export const entity: Entity<MediaAsset> = {
  name: 'mediaAsset',
  rows: mediaAssets,
  spec: mediaAssetSpec,
  rules: mediaAssetRules,
  relations: [
    { field: 'listingId', to: 'listing' },
    { field: 'reviewedBy', to: 'employee' },
  ],
}
