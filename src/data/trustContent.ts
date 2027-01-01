/** TrustContent — walkthroughs, boundary reels and local-language clips; Draft → Under Review → Approved → Published (Trust Content). */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'
/** The same list as in data/listing.ts; a test keeps them equal. Copied because an entity file loads on its own. */
const LISTING_LANGUAGES = ['EN', 'HI', 'OD', 'KN', 'TE', 'TA'] as const

export const TRUST_STATUSES = ['DRAFT', 'UNDER_REVIEW', 'APPROVED', 'PUBLISHED', 'REJECTED', 'EDIT_REQUIRED', 'REMOVED'] as const
export const TRUST_CONTENT_TYPES = ['WALKTHROUGH_VIDEO', 'BOUNDARY_REEL', 'LOCAL_LANGUAGE_CLIP', 'PHOTO_GALLERY'] as const

export type TrustContent = {
  id: string
  listingId: string
  /** Area-level content used when the listing has none of its own (FR-003). */
  geographyId: string
  contentType: (typeof TRUST_CONTENT_TYPES)[number]
  title: string
  language: string
  durationSeconds: number
  /** Stored file location after upload. TODO(real): signed upload to storage + CDN URL (FR-004, FR-006). */
  mediaUrl: string
  status: (typeof TRUST_STATUSES)[number]
  sourceFlagged: boolean
  reviewNote: string
  createdBy: string
  createdAt: string
  storagePath: string
  createdDate: string
  sourceDescription: string
}

export const trustContentSpec: EntitySpec = {
  listingId: { label: 'Listing' },
  contentType: { label: 'Content type', required: true, enum: TRUST_CONTENT_TYPES },
  title: { label: 'Title', required: true, min: 4, max: 120 },
  /** Trust-content languages are open (Q-003); listings are in more regions than sign-up covers, so the listing languages are allowed (Marketing Assets PD-009). */
  language: { label: 'Language', required: true, enum: LISTING_LANGUAGES },
  durationSeconds: { label: 'Duration (s)', type: 'number', min: 0, max: 600 },
  mediaUrl: { label: 'Media file link', max: 500 },
  reviewNote: { label: 'Review note', max: 1000 },
  storagePath: { label: "Storage path" },
  createdDate: { label: "Created date" },
  sourceDescription: { label: "Source description" },
  id: { label: 'Id', required: true },
  geographyId: { label: 'Geography' },
  status: { label: 'Status', enum: TRUST_STATUSES },
  sourceFlagged: { label: 'Source flagged' },
  createdBy: { label: 'Created by' },
  createdAt: { label: 'Created at', type: 'date' },
}

const REVIEW = ['CONTENT_ADMIN', 'ADMIN'] as const

export const trustContentMeta: EntityMeta = {
  key: 'trustContent',
  table: 'TrustContent',
  label: 'Trust content',
  labelPlural: 'Trust content',
  titleField: 'title',
  statusField: 'status',
  spec: trustContentSpec,
  fields: [
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'geographyId', input: 'ref', ref: 'geography' },
    { key: 'contentType', input: 'select', options: TRUST_CONTENT_TYPES },
    { key: 'title', input: 'text' },
    { key: 'language', input: 'select', options: LISTING_LANGUAGES },
    { key: 'durationSeconds', input: 'number' },
    { key: 'mediaUrl', input: 'text' },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'sourceFlagged', input: 'checkbox', staffOnly: true, locked: true },
    { key: 'reviewNote', input: 'textarea', staffOnly: true, locked: true },
    { key: 'createdBy', input: 'ref', ref: 'employee', locked: true },
    { key: 'storagePath', input: 'text', staffOnly: true, locked: true },
    { key: 'createdDate', input: 'date' },
    { key: 'sourceDescription', input: 'text' },
  ],
  transitions: [
    { action: 'submit', label: 'Submit for review', from: ['DRAFT', 'EDIT_REQUIRED'], to: 'UNDER_REVIEW', actors: ['FIELD_AGENT', 'CONTENT_ADMIN', 'ADMIN'], prdRef: 'Trust Content §17' },
    { action: 'approve', label: 'Approve', from: ['UNDER_REVIEW'], to: 'APPROVED', actors: REVIEW, prdRef: 'Trust Content §17', guards: [{ field: 'createdDate', op: 'truthy', message: 'Add the date it was filmed or written' }, { field: 'sourceDescription', op: 'truthy', message: 'Add where it comes from' }] },
    { action: 'request_edit', label: 'Request edit', from: ['UNDER_REVIEW'], to: 'EDIT_REQUIRED', actors: REVIEW, inputs: ['reviewNote'], guards: [{ field: 'reviewNote', op: 'minLength', value: 10, message: 'Say what must change (at least 10 characters)' }], prdRef: 'Trust Content §17' },
    { action: 'reject', label: 'Reject', from: ['UNDER_REVIEW'], to: 'REJECTED', actors: REVIEW, inputs: ['reviewNote'], guards: [{ field: 'reviewNote', op: 'minLength', value: 10, message: 'Give a reason (at least 10 characters)' }], tone: 'danger', prdRef: 'Trust Content §17' },
    { action: 'publish', label: 'Publish to listing', from: ['APPROVED'], to: 'PUBLISHED', actors: REVIEW, tone: 'primary', prdRef: 'Trust Content §17' },
    { action: 'remove', label: 'Remove from listing', from: ['PUBLISHED'], to: 'REMOVED', actors: REVIEW, inputs: ['reviewNote'], guards: [{ field: 'reviewNote', op: 'minLength', value: 10, message: 'Give a reason (at least 10 characters)' }], set: { sourceFlagged: { literal: true } }, tone: 'danger', prdRef: 'Trust Content FR-009' },
  ],
  reviewOnEdit: { fields: ['listingId', 'geographyId', 'title', 'language', 'mediaUrl', 'contentType'], from: ['APPROVED', 'PUBLISHED', 'REJECTED', 'EDIT_REQUIRED'], to: 'UNDER_REVIEW' },
  rules: [
    { kind: 'compute', id: 'tc-buyer-visible', field: 'buyerVisible', label: 'Shown on property page', cases: [{ when: [{ field: 'status', op: 'eq', value: 'PUBLISHED' }], value: { literal: true } }], otherwise: { literal: false }, prdRef: 'Trust Content: only PUBLISHED reaches buyers' },
  ],
  prd: ['buyer-trust-content'],
  idPrefix: 'tc',
}

export const trustContents: TrustContent[] = [
  { id: 'tc-001', listingId: 'lst-001', geographyId: '', contentType: 'WALKTHROUGH_VIDEO', title: 'Walk around the Bentapur farmland', language: 'OD', durationSeconds: 95, mediaUrl: '', status: 'PUBLISHED', sourceFlagged: false, reviewNote: '', createdBy: 'emp-007', createdAt: '2026-11-02T06:00:00.000Z', storagePath: "gs://bhoomipe-private/trustcontent/tc-001.pdf", createdDate: "2026-11-28", sourceDescription: "Boundary stone missing near the road side." },
  { id: 'tc-002', listingId: 'lst-001', geographyId: '', contentType: 'BOUNDARY_REEL', title: 'Boundary stones, all four corners', language: 'OD', durationSeconds: 40, mediaUrl: '', status: 'PUBLISHED', sourceFlagged: false, reviewNote: '', createdBy: 'emp-007', createdAt: '2026-11-02T06:10:00.000Z', storagePath: "gs://bhoomipe-private/trustcontent/tc-002.pdf", createdDate: "2026-12-04", sourceDescription: "Buyer reported the plot size differs from the ROR." },
  { id: 'tc-003', listingId: 'lst-003', geographyId: '', contentType: 'LOCAL_LANGUAGE_CLIP', title: 'Owner explains the orchard (Odia)', language: 'OD', durationSeconds: 60, mediaUrl: '', status: 'UNDER_REVIEW', sourceFlagged: false, reviewNote: '', createdBy: 'emp-007', createdAt: '2026-11-27T06:00:00.000Z', storagePath: "gs://bhoomipe-private/trustcontent/tc-003.pdf", createdDate: "2026-12-11", sourceDescription: "Partner asked for documents outside the agreed list." },
  { id: 'tc-004', listingId: 'lst-002', geographyId: '', contentType: 'PHOTO_GALLERY', title: 'Patia plot — road and frontage', language: 'EN', durationSeconds: 0, mediaUrl: '', status: 'APPROVED', sourceFlagged: false, reviewNote: '', createdBy: 'emp-009', createdAt: '2026-11-13T06:00:00.000Z', storagePath: "gs://bhoomipe-private/trustcontent/tc-004.pdf", createdDate: "2026-12-16", sourceDescription: "Photo location is 2 km away from the pin." },
  { id: 'tc-005', listingId: '', geographyId: 'geo-puri', contentType: 'LOCAL_LANGUAGE_CLIP', title: 'Puri district: roads, water and land records explained (Odia)', language: 'OD', durationSeconds: 120, mediaUrl: '', status: 'PUBLISHED', sourceFlagged: false, reviewNote: '', createdBy: 'emp-009', createdAt: '2026-11-20T06:00:00.000Z', storagePath: "gs://bhoomipe-private/trustcontent/tc-005.pdf", createdDate: "2026-11-28", sourceDescription: "Boundary stone missing near the road side." },
  { id: 'tc-006', listingId: 'lst-011', geographyId: '', contentType: 'WALKTHROUGH_VIDEO', title: 'Walk around the land — Hullahalli', language: 'EN', durationSeconds: 90, mediaUrl: '', status: 'UNDER_REVIEW', sourceFlagged: false, reviewNote: '', createdBy: 'emp-009', createdAt: '2026-11-18T06:00:00.000Z', storagePath: "gs://bhoomipe-private/trustcontent/tc-006.pdf", createdDate: "2026-12-04", sourceDescription: "Buyer reported the plot size differs from the ROR." },
  { id: 'tc-007', listingId: 'lst-012', geographyId: '', contentType: 'BOUNDARY_REEL', title: 'Boundary stones, all corners — Bilikere', language: 'EN', durationSeconds: 40, mediaUrl: '', status: 'PUBLISHED', sourceFlagged: false, reviewNote: '', createdBy: 'emp-007', createdAt: '2026-11-19T06:00:00.000Z', storagePath: "gs://bhoomipe-private/trustcontent/tc-007.pdf", createdDate: "2026-12-11", sourceDescription: "Partner asked for documents outside the agreed list." },
  { id: 'tc-008', listingId: 'lst-013', geographyId: '', contentType: 'LOCAL_LANGUAGE_CLIP', title: 'Owner explains the land (Kannada) — Nittur', language: 'KN', durationSeconds: 60, mediaUrl: '', status: 'PUBLISHED', sourceFlagged: false, reviewNote: '', createdBy: 'emp-009', createdAt: '2026-11-20T06:00:00.000Z', storagePath: "gs://bhoomipe-private/trustcontent/tc-008.pdf", createdDate: "2026-12-16", sourceDescription: "Photo location is 2 km away from the pin." },
  { id: 'tc-009', listingId: 'lst-014', geographyId: '', contentType: 'PHOTO_GALLERY', title: 'Road, frontage and surroundings — Kaza', language: 'EN', durationSeconds: 0, mediaUrl: '', status: 'PUBLISHED', sourceFlagged: false, reviewNote: '', createdBy: 'emp-007', createdAt: '2026-11-21T06:00:00.000Z', storagePath: "gs://bhoomipe-private/trustcontent/tc-009.pdf", createdDate: "2026-11-28", sourceDescription: "Boundary stone missing near the road side." },
  { id: 'tc-010', listingId: 'lst-015', geographyId: '', contentType: 'WALKTHROUGH_VIDEO', title: 'Walk around the land — Kolakaluru', language: 'EN', durationSeconds: 90, mediaUrl: '', status: 'PUBLISHED', sourceFlagged: false, reviewNote: '', createdBy: 'emp-009', createdAt: '2026-11-22T06:00:00.000Z', storagePath: "gs://bhoomipe-private/trustcontent/tc-010.pdf", createdDate: "2026-12-04", sourceDescription: "Buyer reported the plot size differs from the ROR." },
  { id: 'tc-011', listingId: 'lst-016', geographyId: '', contentType: 'BOUNDARY_REEL', title: 'Boundary stones, all corners — Kothur', language: 'EN', durationSeconds: 40, mediaUrl: '', status: 'UNDER_REVIEW', sourceFlagged: false, reviewNote: '', createdBy: 'emp-007', createdAt: '2026-11-23T06:00:00.000Z', storagePath: "gs://bhoomipe-private/trustcontent/tc-011.pdf", createdDate: "2026-12-11", sourceDescription: "Partner asked for documents outside the agreed list." },
  { id: 'tc-012', listingId: 'lst-017', geographyId: '', contentType: 'LOCAL_LANGUAGE_CLIP', title: 'Owner explains the land (Telugu) — Mudimyal', language: 'TE', durationSeconds: 60, mediaUrl: '', status: 'PUBLISHED', sourceFlagged: false, reviewNote: '', createdBy: 'emp-009', createdAt: '2026-11-24T06:00:00.000Z', storagePath: "gs://bhoomipe-private/trustcontent/tc-012.pdf", createdDate: "2026-12-16", sourceDescription: "Photo location is 2 km away from the pin." },
  { id: 'tc-013', listingId: 'lst-018', geographyId: '', contentType: 'PHOTO_GALLERY', title: 'Road, frontage and surroundings — Kinathukadavu', language: 'EN', durationSeconds: 0, mediaUrl: '', status: 'PUBLISHED', sourceFlagged: false, reviewNote: '', createdBy: 'emp-007', createdAt: '2026-11-25T06:00:00.000Z', storagePath: "gs://bhoomipe-private/trustcontent/tc-013.pdf", createdDate: "2026-11-28", sourceDescription: "Boundary stone missing near the road side." },
  { id: 'tc-014', listingId: 'lst-019', geographyId: '', contentType: 'WALKTHROUGH_VIDEO', title: 'Walk around the land — Karamadai', language: 'EN', durationSeconds: 90, mediaUrl: '', status: 'PUBLISHED', sourceFlagged: false, reviewNote: '', createdBy: 'emp-009', createdAt: '2026-11-26T06:00:00.000Z', storagePath: "gs://bhoomipe-private/trustcontent/tc-014.pdf", createdDate: "2026-12-04", sourceDescription: "Buyer reported the plot size differs from the ROR." },
  { id: 'tc-015', listingId: 'lst-020', geographyId: '', contentType: 'BOUNDARY_REEL', title: 'Boundary stones, all corners — Jatni', language: 'EN', durationSeconds: 40, mediaUrl: '', status: 'PUBLISHED', sourceFlagged: false, reviewNote: '', createdBy: 'emp-007', createdAt: '2026-11-27T06:00:00.000Z', storagePath: "gs://bhoomipe-private/trustcontent/tc-015.pdf", createdDate: "2026-12-11", sourceDescription: "Partner asked for documents outside the agreed list." },
  { id: 'tc-016', listingId: 'lst-021', geographyId: '', contentType: 'LOCAL_LANGUAGE_CLIP', title: 'Owner explains the land (Odia) — Athagarh', language: 'OD', durationSeconds: 60, mediaUrl: '', status: 'UNDER_REVIEW', sourceFlagged: false, reviewNote: '', createdBy: 'emp-009', createdAt: '2026-11-28T06:00:00.000Z', storagePath: "gs://bhoomipe-private/trustcontent/tc-016.pdf", createdDate: "2026-12-16", sourceDescription: "Photo location is 2 km away from the pin." },
  { id: 'tc-017', listingId: 'lst-022', geographyId: '', contentType: 'PHOTO_GALLERY', title: 'Road, frontage and surroundings — Satyabadi', language: 'EN', durationSeconds: 0, mediaUrl: '', status: 'PUBLISHED', sourceFlagged: false, reviewNote: '', createdBy: 'emp-007', createdAt: '2026-11-29T06:00:00.000Z', storagePath: "gs://bhoomipe-private/trustcontent/tc-017.pdf", createdDate: "2026-11-28", sourceDescription: "Boundary stone missing near the road side." },
  { id: 'tc-018', listingId: '', geographyId: 'geo-khordha', contentType: 'LOCAL_LANGUAGE_CLIP', title: 'Khordha district: roads, water and land records explained', language: 'OD', durationSeconds: 110, mediaUrl: '', status: 'PUBLISHED', sourceFlagged: false, reviewNote: '', createdBy: 'emp-009', createdAt: '2026-11-23T06:00:00.000Z', storagePath: "gs://bhoomipe-private/trustcontent/tc-018.pdf", createdDate: "2026-12-04", sourceDescription: "Buyer reported the plot size differs from the ROR." },
  { id: 'tc-019', listingId: '', geographyId: 'geo-mysuru', contentType: 'LOCAL_LANGUAGE_CLIP', title: 'Mysuru district: RTC, survey numbers and what to check before buying', language: 'KN', durationSeconds: 110, mediaUrl: '', status: 'PUBLISHED', sourceFlagged: false, reviewNote: '', createdBy: 'emp-009', createdAt: '2026-11-22T06:00:00.000Z', storagePath: "gs://bhoomipe-private/trustcontent/tc-019.pdf", createdDate: "2026-12-11", sourceDescription: "Partner asked for documents outside the agreed list." },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in trustContentMeta.rules. */
export const trustContentRules: BusinessRule[] = [
  {
    id: 'tc-link-one',
    type: 'guard',
    entity: 'trustContent',
    description: 'Trust Content BR-003',
    priority: 100,
    when: { any: [{ not: { field: 'listingId', op: 'notEmpty' } }, { field: 'geographyId', op: 'empty' }] },
    field: 'geographyId',
    message: 'Link the content to a listing or to an area — not both',
    tests: [
      { input: { listingId: 'x', geographyId: 'x' }, expectErrors: ['geographyId'] },
      { input: { listingId: 'x', geographyId: '' } },
    ],
  },
  {
    id: 'tc-link',
    type: 'guard',
    entity: 'trustContent',
    description: 'Trust Content FR-003, FR-007',
    priority: 100,
    when: { any: [{ field: 'listingId', op: 'notEmpty' }, { field: 'geographyId', op: 'notEmpty' }] },
    field: 'listingId',
    message: 'Link the content to a listing or to an area',
    tests: [
      { input: { listingId: '', geographyId: '' }, expectErrors: ['listingId'] },
      { input: { listingId: 'x' } },
    ],
  },
]

export const entity: Entity<TrustContent> = {
  name: 'trustContent',
  rows: trustContents,
  spec: trustContentSpec,
  rules: trustContentRules,
  relations: [
    { field: 'listingId', to: 'listing' },
    { field: 'geographyId', to: 'geography' },
    { field: 'createdBy', to: 'employee' },
  ],
}
