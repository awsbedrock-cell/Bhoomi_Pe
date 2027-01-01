/**
 * ListingMedia — Photos and videos uploaded with a listing.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Land Listing Submission).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const LISTING_MEDIA_MEDIA_TYPES = ['PHOTO', 'VIDEO'] as const

export type ListingMedia = {
  id: string
  listingId: string
  storagePath: string
  mediaType: (typeof LISTING_MEDIA_MEDIA_TYPES)[number]
}

export const listingMediaSpec: EntitySpec = {
  listingId: { label: "Listing", required: true },
  storagePath: { label: "Storage path", required: true },
  mediaType: { label: "Media type", required: true, enum: LISTING_MEDIA_MEDIA_TYPES },
  id: { label: 'Id', required: true },
}

export const listingMediaMeta: EntityMeta = {
  key: 'listingMedia',
  table: 'ListingMedia',
  label: "Listing media",
  labelPlural: "Listing medias",
  titleField: 'id',
  spec: listingMediaSpec,
  fields: [
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'storagePath', input: 'text', staffOnly: true, locked: true },
    { key: 'mediaType', input: 'select', options: LISTING_MEDIA_MEDIA_TYPES },
  ],
  transitions: [],
  rules: [],
  prd: ['land-listing-submission'],
  idPrefix: 'lmi',
}

export const listingMedias: ListingMedia[] = [
  { id: "lmi-001", listingId: "lst-001", storagePath: "gs://bhoomipe-private/listingmedia/lmi-001.pdf", mediaType: "PHOTO" },
  { id: "lmi-002", listingId: "lst-002", storagePath: "gs://bhoomipe-private/listingmedia/lmi-002.pdf", mediaType: "VIDEO" },
  { id: "lmi-003", listingId: "lst-003", storagePath: "gs://bhoomipe-private/listingmedia/lmi-003.pdf", mediaType: "PHOTO" },
]

export const entity: Entity<ListingMedia> = {
  name: 'listingMedia',
  rows: listingMedias,
  spec: listingMediaSpec,
  rules: [],
  relations: [
    { field: 'listingId', to: 'listing' },
  ],
}
