/**
 * BuyerShareEvent — A plot shared by a buyer.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Share & Save Property).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type BuyerShareEvent = {
  id: string
  listingId: string
  sessionId: string
  isGuest: boolean
  listingStatusAtShare: string
  createdAt: string
}

export const buyerShareEventSpec: EntitySpec = {
  listingId: { label: "Listing", required: true },
  sessionId: { label: "Session", required: true },
  isGuest: { label: "Is guest" },
  listingStatusAtShare: { label: "Listing status at share", required: true },
  createdAt: { label: "Created at", required: true },
  id: { label: 'Id', required: true },
}

export const buyerShareEventMeta: EntityMeta = {
  key: 'buyerShareEvent',
  table: 'BuyerShareEvent',
  label: "Buyer share event",
  labelPlural: "Buyer share events",
  titleField: 'id',
  spec: buyerShareEventSpec,
  fields: [
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'sessionId', input: 'text' },
    { key: 'isGuest', input: 'checkbox' },
    { key: 'listingStatusAtShare', input: 'text' },
    { key: 'createdAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['share-and-save-property'],
  idPrefix: 'bse',
}

export const buyerShareEvents: BuyerShareEvent[] = [
  { id: "bse-001", listingId: "lst-001", sessionId: "Buyer share event session id 1", isGuest: false, listingStatusAtShare: "Buyer share event listing status at share 1", createdAt: "2026-11-28T05:30:00.000Z" },
  { id: "bse-002", listingId: "lst-002", sessionId: "Buyer share event session id 2", isGuest: true, listingStatusAtShare: "Buyer share event listing status at share 2", createdAt: "2026-12-04T09:15:00.000Z" },
  { id: "bse-003", listingId: "lst-003", sessionId: "Buyer share event session id 3", isGuest: false, listingStatusAtShare: "Buyer share event listing status at share 3", createdAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<BuyerShareEvent> = {
  name: 'buyerShareEvent',
  rows: buyerShareEvents,
  spec: buyerShareEventSpec,
  rules: [],
  relations: [
    { field: 'listingId', to: 'listing' },
  ],
}
