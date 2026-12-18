/** SavedListing — a buyer's shortlist (Share & Save Property). Guests save on the device; saves move to the profile on sign-in. */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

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
}

export const savedListingMeta: EntityMeta = {
  key: 'savedListing',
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
    { kind: 'guard', id: 'save-owner', require: [{ field: 'buyerId', op: 'anyOf', other: ['buyerId', 'sessionId'] }], message: 'A save belongs to a buyer or, for a guest, to the device session', prdRef: 'Share & Save: guest saves' },
  ],
  prd: ['buyer-share-save'],
  idPrefix: 'sav',
}

export const savedListings: SavedListing[] = [
  { id: 'sav-001', buyerId: 'acc-002', sessionId: '', listingId: 'lst-001', savedAt: '2026-12-01T09:00:00.000Z', deletedAt: '' },
  { id: 'sav-002', buyerId: 'acc-002', sessionId: '', listingId: 'lst-003', savedAt: '2026-12-01T09:05:00.000Z', deletedAt: '' },
  { id: 'sav-003', buyerId: 'acc-005', sessionId: '', listingId: 'lst-002', savedAt: '2026-11-24T09:00:00.000Z', deletedAt: '' },
]
