/**
 * SearchEvent — Each search made.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Search & Browse Verified Land).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type SearchEvent = {
  id: string
  sessionId: string
  locationQuery: string
  filters: string
  resultCount: number
  isGuest: boolean
  timestamp: string
}

export const searchEventSpec: EntitySpec = {
  sessionId: { label: "Session", required: true },
  locationQuery: { label: "Location query", required: true },
  filters: { label: "Filters" },
  resultCount: { label: "Result count", required: true, type: 'number' },
  isGuest: { label: "Is guest" },
  timestamp: { label: "Timestamp", required: true },
  id: { label: 'Id', required: true },
}

export const searchEventMeta: EntityMeta = {
  key: 'searchEvent',
  table: 'SearchEvent',
  label: "Search event",
  labelPlural: "Search events",
  titleField: 'id',
  spec: searchEventSpec,
  fields: [
    { key: 'sessionId', input: 'text' },
    { key: 'locationQuery', input: 'text' },
    { key: 'filters', input: 'readonly', locked: true },
    { key: 'resultCount', input: 'number' },
    { key: 'isGuest', input: 'checkbox' },
    { key: 'timestamp', input: 'datetime' },
  ],
  transitions: [],
  rules: [],
  prd: ['search-and-browse-verified-land'],
  idPrefix: 'see',
}

export const searchEvents: SearchEvent[] = [
  { id: "see-001", sessionId: "Search event session id 1", locationQuery: "Search event location query 1", filters: "[]", resultCount: 1, isGuest: false, timestamp: "2026-11-28T05:30:00.000Z" },
  { id: "see-002", sessionId: "Search event session id 2", locationQuery: "Search event location query 2", filters: "[]", resultCount: 2, isGuest: true, timestamp: "2026-12-04T09:15:00.000Z" },
  { id: "see-003", sessionId: "Search event session id 3", locationQuery: "Search event location query 3", filters: "[]", resultCount: 0, isGuest: false, timestamp: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<SearchEvent> = {
  name: 'searchEvent',
  rows: searchEvents,
  spec: searchEventSpec,
  rules: [],
  relations: [],
}
