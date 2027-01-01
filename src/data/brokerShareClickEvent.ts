/**
 * BrokerShareClickEvent — Someone opening a broker's link.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Verified Property Marketing Assets).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type BrokerShareClickEvent = {
  id: string
  listingId: string
  brokerRefId: string
  resolvedBrokerId: string
  clickedAt: string
}

export const brokerShareClickEventSpec: EntitySpec = {
  listingId: { label: "Listing", required: true },
  brokerRefId: { label: "Broker ref", required: true },
  resolvedBrokerId: { label: "Resolved broker" },
  clickedAt: { label: "Clicked at", required: true },
  id: { label: 'Id', required: true },
}

export const brokerShareClickEventMeta: EntityMeta = {
  key: 'brokerShareClickEvent',
  table: 'BrokerShareClickEvent',
  label: "Broker share click event",
  labelPlural: "Broker share click events",
  titleField: 'id',
  spec: brokerShareClickEventSpec,
  fields: [
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'brokerRefId', input: 'text' },
    { key: 'resolvedBrokerId', input: 'ref', ref: 'broker' },
    { key: 'clickedAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['verified-property-marketing-assets'],
  idPrefix: 'bsce',
}

export const brokerShareClickEvents: BrokerShareClickEvent[] = [
  { id: "bsce-001", listingId: "lst-001", brokerRefId: "Broker share click event broker ref id 1", resolvedBrokerId: "brk-001", clickedAt: "2026-11-28T05:30:00.000Z" },
  { id: "bsce-002", listingId: "lst-002", brokerRefId: "Broker share click event broker ref id 2", resolvedBrokerId: "brk-002", clickedAt: "2026-12-04T09:15:00.000Z" },
  { id: "bsce-003", listingId: "lst-003", brokerRefId: "Broker share click event broker ref id 3", resolvedBrokerId: "brk-003", clickedAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<BrokerShareClickEvent> = {
  name: 'brokerShareClickEvent',
  rows: brokerShareClickEvents,
  spec: brokerShareClickEventSpec,
  rules: [],
  relations: [
    { field: 'listingId', to: 'listing' },
    { field: 'resolvedBrokerId', to: 'broker' },
  ],
}
