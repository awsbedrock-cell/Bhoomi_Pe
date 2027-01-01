/**
 * ListingImpressionEvent — Each listing card shown.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Search & Browse Verified Land).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type ListingImpressionEvent = {
  id: string
  listingId: string
  sessionId: string
  position: number
}

export const listingImpressionEventSpec: EntitySpec = {
  listingId: { label: "Listing", required: true },
  sessionId: { label: "Session", required: true },
  position: { label: "Position", required: true, type: 'number' },
  id: { label: 'Id', required: true },
}

export const listingImpressionEventMeta: EntityMeta = {
  key: 'listingImpressionEvent',
  table: 'ListingImpressionEvent',
  label: "Listing impression event",
  labelPlural: "Listing impression events",
  titleField: 'id',
  spec: listingImpressionEventSpec,
  fields: [
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'sessionId', input: 'text' },
    { key: 'position', input: 'number' },
  ],
  transitions: [],
  rules: [],
  prd: ['search-and-browse-verified-land'],
  idPrefix: 'lie',
}

export const listingImpressionEvents: ListingImpressionEvent[] = [
  { id: "lie-001", listingId: "lst-001", sessionId: "Listing impression event session id 1", position: 1 },
  { id: "lie-002", listingId: "lst-002", sessionId: "Listing impression event session id 2", position: 2 },
  { id: "lie-003", listingId: "lst-003", sessionId: "Listing impression event session id 3", position: 0 },
]

export const entity: Entity<ListingImpressionEvent> = {
  name: 'listingImpressionEvent',
  rows: listingImpressionEvents,
  spec: listingImpressionEventSpec,
  rules: [],
  relations: [
    { field: 'listingId', to: 'listing' },
  ],
}
