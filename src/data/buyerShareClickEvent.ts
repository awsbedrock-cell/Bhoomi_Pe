/**
 * BuyerShareClickEvent — Someone opening a buyer's link.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Share & Save Property).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type BuyerShareClickEvent = {
  id: string
  listingId: string
  sessionId: string
  clickedAt: string
}

export const buyerShareClickEventSpec: EntitySpec = {
  listingId: { label: "Listing", required: true },
  sessionId: { label: "Session", required: true },
  clickedAt: { label: "Clicked at", required: true },
  id: { label: 'Id', required: true },
}

export const buyerShareClickEventMeta: EntityMeta = {
  key: 'buyerShareClickEvent',
  table: 'BuyerShareClickEvent',
  label: "Buyer share click event",
  labelPlural: "Buyer share click events",
  titleField: 'id',
  spec: buyerShareClickEventSpec,
  fields: [
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'sessionId', input: 'text' },
    { key: 'clickedAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['share-and-save-property'],
  idPrefix: 'bsce2',
}

export const buyerShareClickEvents: BuyerShareClickEvent[] = [
  { id: "bsce2-001", listingId: "lst-001", sessionId: "Buyer share click event session id 1", clickedAt: "2026-11-28T05:30:00.000Z" },
  { id: "bsce2-002", listingId: "lst-002", sessionId: "Buyer share click event session id 2", clickedAt: "2026-12-04T09:15:00.000Z" },
  { id: "bsce2-003", listingId: "lst-003", sessionId: "Buyer share click event session id 3", clickedAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<BuyerShareClickEvent> = {
  name: 'buyerShareClickEvent',
  rows: buyerShareClickEvents,
  spec: buyerShareClickEventSpec,
  rules: [],
  relations: [
    { field: 'listingId', to: 'listing' },
  ],
}
