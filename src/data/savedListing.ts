/** SavedListing — a buyer's shortlist (Share & Save Property). Guests save on the device; saves move to the profile on sign-in. */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type SavedListing = {
  id: string
  buyerId: string
  sessionId: string
  listingId: string
  savedAt: string
  deletedAt: string
}

export const savedListingSpec: EntitySpec = {
  listingId: { label: 'Listing', required: true },
  savedAt: { label: 'Saved at', required: true, type: 'date' },
  id: { label: 'Id', required: true },
  buyerId: { label: 'Buyer' },
  sessionId: { label: 'Session' },
  deletedAt: { label: 'Deleted at', type: 'date' },
}

export const savedListingMeta: EntityMeta = {
  key: 'savedListing',
  table: 'SavedListing',
  label: 'Saved listing',
  labelPlural: 'Saved listings',
  titleField: 'listingId',
  spec: savedListingSpec,
  fields: [
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'buyerId', input: 'ref', ref: 'account', locked: true },
    { key: 'savedAt', input: 'readonly', locked: true },
  ],
  transitions: [],
  rules: [
  ],
  prd: ['buyer-share-save'],
  idPrefix: 'sav',
}

export const savedListings: SavedListing[] = [
  { id: 'sav-001', buyerId: 'acc-002', sessionId: '', listingId: 'lst-001', savedAt: '2026-12-01T09:00:00.000Z', deletedAt: '' },
  { id: 'sav-002', buyerId: 'acc-002', sessionId: '', listingId: 'lst-003', savedAt: '2026-12-01T09:05:00.000Z', deletedAt: '' },
  { id: 'sav-003', buyerId: 'acc-005', sessionId: '', listingId: 'lst-002', savedAt: '2026-11-24T09:00:00.000Z', deletedAt: '' },
  { id: 'sav-004', buyerId: 'acc-002', sessionId: '', listingId: 'lst-011', savedAt: '2026-12-08T06:00:00.000Z', deletedAt: '' },
  { id: 'sav-005', buyerId: 'acc-002', sessionId: '', listingId: 'lst-013', savedAt: '2026-12-09T06:00:00.000Z', deletedAt: '' },
  { id: 'sav-006', buyerId: 'acc-002', sessionId: '', listingId: 'lst-015', savedAt: '2026-12-10T06:00:00.000Z', deletedAt: '' },
  { id: 'sav-007', buyerId: 'acc-021', sessionId: '', listingId: 'lst-017', savedAt: '2026-12-11T06:00:00.000Z', deletedAt: '' },
  { id: 'sav-008', buyerId: 'acc-022', sessionId: '', listingId: 'lst-019', savedAt: '2026-12-12T06:00:00.000Z', deletedAt: '' },
  { id: 'sav-009', buyerId: 'acc-023', sessionId: '', listingId: 'lst-021', savedAt: '2026-12-13T06:00:00.000Z', deletedAt: '' },
  { id: 'sav-010', buyerId: 'acc-024', sessionId: '', listingId: 'lst-023', savedAt: '2026-12-14T06:00:00.000Z', deletedAt: '' },
  { id: 'sav-011', buyerId: 'acc-018', sessionId: '', listingId: 'lst-025', savedAt: '2026-12-15T06:00:00.000Z', deletedAt: '' },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in savedListingMeta.rules. */
export const savedListingRules: BusinessRule[] = [
  {
    id: 'save-owner',
    type: 'guard',
    entity: 'savedListing',
    description: 'Share & Save: guest saves',
    priority: 100,
    when: { any: [{ field: 'buyerId', op: 'notEmpty' }, { field: 'sessionId', op: 'notEmpty' }] },
    field: 'buyerId',
    message: 'A save belongs to a buyer or, for a guest, to the device session',
    tests: [
      { input: { buyerId: '', sessionId: '' }, expectErrors: ['buyerId'] },
      { input: { buyerId: 'x' } },
    ],
  },
]

export const entity: Entity<SavedListing> = {
  name: 'savedListing',
  rows: savedListings,
  spec: savedListingSpec,
  rules: savedListingRules,
  relations: [
    { field: 'listingId', to: 'listing' },
    { field: 'buyerId', to: 'account' },
  ],
}
