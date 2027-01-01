/**
 * MapInteractionEvent — What people do on the map.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Plot Map View & Spatial Context).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type MapInteractionEvent = {
  id: string
  eventType: string
  listingId: string
  sessionId: string
  confidenceLabel: string
  zoomLevel: number | null
  timestamp: string
}

export const mapInteractionEventSpec: EntitySpec = {
  eventType: { label: "Event type", required: true },
  listingId: { label: "Listing" },
  sessionId: { label: "Session", required: true },
  confidenceLabel: { label: "Confidence label" },
  zoomLevel: { label: "Zoom level", type: 'number' },
  timestamp: { label: "Timestamp", required: true },
  id: { label: 'Id', required: true },
}

export const mapInteractionEventMeta: EntityMeta = {
  key: 'mapInteractionEvent',
  table: 'MapInteractionEvent',
  label: "Map interaction event",
  labelPlural: "Map interaction events",
  titleField: 'id',
  spec: mapInteractionEventSpec,
  fields: [
    { key: 'eventType', input: 'text' },
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'sessionId', input: 'text' },
    { key: 'confidenceLabel', input: 'text' },
    { key: 'zoomLevel', input: 'number' },
    { key: 'timestamp', input: 'datetime' },
  ],
  transitions: [],
  rules: [],
  prd: ['plot-map-view-and-spatial-context'],
  idPrefix: 'mie',
}

export const mapInteractionEvents: MapInteractionEvent[] = [
  { id: "mie-001", eventType: "Map interaction event event type 1", listingId: "lst-001", sessionId: "Map interaction event session id 1", confidenceLabel: "", zoomLevel: 1, timestamp: "2026-11-28T05:30:00.000Z" },
  { id: "mie-002", eventType: "Map interaction event event type 2", listingId: "lst-002", sessionId: "Map interaction event session id 2", confidenceLabel: "", zoomLevel: 2, timestamp: "2026-12-04T09:15:00.000Z" },
  { id: "mie-003", eventType: "Map interaction event event type 3", listingId: "lst-003", sessionId: "Map interaction event session id 3", confidenceLabel: "", zoomLevel: 0, timestamp: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<MapInteractionEvent> = {
  name: 'mapInteractionEvent',
  rows: mapInteractionEvents,
  spec: mapInteractionEventSpec,
  rules: [],
  relations: [
    { field: 'listingId', to: 'listing' },
  ],
}
