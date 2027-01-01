/** MoreInfoRequest — a verification team request to the seller, shown only through safe categories (Listing Verification Status Tracking). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'
/** The same list as in data/listing.ts; a test keeps them equal. Copied because an entity file loads on its own. */
const SELLER_STATUS_REASONS = ['DOCUMENT_MISSING', 'DOCUMENT_UNCLEAR', 'LOCATION_UNCLEAR', 'OWNERSHIP_QUESTION', 'BOUNDARY_ISSUE', 'PRICE_REVIEW', 'TRUST_OR_LEGAL_RISK', 'OTHER'] as const

export const MORE_INFO_STATUSES = ['OPEN', 'RESOLVED', 'SUPERSEDED'] as const

export type MoreInfoRequest = {
  id: string
  listingId: string
  status: (typeof MORE_INFO_STATUSES)[number]
  category: (typeof SELLER_STATUS_REASONS)[number]
  sellerDescription: string
  internalNote: string
  unlockedFields: string[]
  sellerResponse: string
  raisedByUserId: string
  raisedAt: string
  resolvedAt: string
}

export const moreInfoRequestSpec: EntitySpec = {
  listingId: { label: 'Listing', required: true },
  category: { label: 'Category', required: true, enum: SELLER_STATUS_REASONS },
  sellerDescription: { label: 'What the seller sees', required: true, min: 10, max: 300 },
  internalNote: { label: 'Internal note', max: 2000 },
  sellerResponse: { label: 'Seller response', max: 2000 },
  id: { label: 'Id', required: true },
  status: { label: 'Status', enum: MORE_INFO_STATUSES },
  unlockedFields: { label: 'Unlocked fields' },
  raisedByUserId: { label: 'Raised by user' },
  raisedAt: { label: 'Raised at', type: 'date' },
  resolvedAt: { label: 'Resolved at', type: 'date' },
}

export const moreInfoRequestMeta: EntityMeta = {
  key: 'moreInfoRequest',
  table: 'MoreInfoRequest',
  label: 'More-info request',
  labelPlural: 'More-info requests',
  titleField: 'category',
  statusField: 'status',
  spec: moreInfoRequestSpec,
  fields: [
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'category', input: 'select', options: SELLER_STATUS_REASONS },
    { key: 'sellerDescription', input: 'textarea' },
    { key: 'unlockedFields', input: 'multiselect', options: ['locationText', 'geoLat', 'geoLng', 'landSizeValue', 'plotRefs', 'declaredDocuments', 'askingPriceInr'] },
    { key: 'internalNote', input: 'textarea', staffOnly: true },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'sellerResponse', input: 'textarea', locked: true },
    { key: 'raisedByUserId', input: 'ref', ref: 'employee', locked: true },
  ],
  transitions: [
    { action: 'respond', label: 'Send response', from: ['OPEN'], to: 'RESOLVED', actors: ['SELLER', 'BROKER'], inputs: ['sellerResponse'], guards: [{ field: 'sellerResponse', op: 'minLength', value: 5, message: 'Describe what you changed or uploaded' }], set: { resolvedAt: { now: true } }, effects: [{ kind: 'update', entity: 'listing', foreignKey: 'id', localKey: 'listingId', where: [{ field: 'status', op: 'eq', value: 'PENDING_INFO' }], values: { status: { literal: 'SUBMITTED' } } }, { kind: 'create', entity: 'notification', values: { recipientRole: { literal: 'VERIFICATION_LEAD' }, title: { literal: 'Seller answered a more-info request' }, body: { field: 'sellerResponse' }, link: { literal: '/admin/verification' }, read: { literal: false } } }], tone: 'primary', prdRef: 'Listing Status FR-004, BR-002 (response linked to the active task; listing back to SUBMITTED)' },
    { action: 'supersede', label: 'Supersede', from: ['OPEN'], to: 'SUPERSEDED', actors: ['ADMIN', 'VERIFIER', 'VERIFICATION_LEAD'], prdRef: 'MoreInfoRequest.status' },
  ],
  rules: [
    { kind: 'compute', id: 'mir-seller-copy', field: 'sellerView', label: 'Seller view', cases: [], otherwise: { field: 'sellerDescription' }, prdRef: 'internal_note never included in seller-facing DTOs' },
  ],
  prd: ['seller-listing-status'],
  idPrefix: 'mir',
}

export const moreInfoRequests: MoreInfoRequest[] = [
  { id: 'mir-001', listingId: 'lst-006', status: 'OPEN', category: 'DOCUMENT_UNCLEAR', sellerDescription: 'The ROR photo is blurred. Please upload a clear scan of the full page.', internalNote: 'Khata number unreadable; cannot cross-check owner name.', unlockedFields: ['declaredDocuments', 'plotRefs'], sellerResponse: '', raisedByUserId: 'emp-004', raisedAt: '2026-12-07T06:00:00.000Z', resolvedAt: '' },
]

export const entity: Entity<MoreInfoRequest> = {
  name: 'moreInfoRequest',
  rows: moreInfoRequests,
  spec: moreInfoRequestSpec,
  rules: [],
  relations: [
    { field: 'listingId', to: 'listing' },
    { field: 'raisedByUserId', to: 'employee' },
  ],
}
