/**
 * DocumentSummary — The free list of documents and their status.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Evaluate a single property (PDP)).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type DocumentSummary = {
  listingId: string
  id: string
}

export const documentSummarySpec: EntitySpec = {
  listingId: { label: "Listing", required: true },
  id: { label: 'Id', required: true },
}

export const documentSummaryMeta: EntityMeta = {
  key: 'documentSummary',
  table: 'DocumentSummary',
  label: "Document summary",
  labelPlural: "Document summaries",
  titleField: 'id',
  spec: documentSummarySpec,
  fields: [
    { key: 'listingId', input: 'ref', ref: 'listing' },
  ],
  transitions: [],
  rules: [],
  prd: ['evaluate-a-single-property-pdp'],
  idPrefix: 'dso',
}

export const documentSummaries: DocumentSummary[] = [
  { id: 'dsu-001', listingId: "lst-001" },
  { id: 'dsu-002', listingId: "lst-002" },
  { id: 'dsu-003', listingId: "lst-003" },
]

export const entity: Entity<DocumentSummary> = {
  name: 'documentSummary',
  rows: documentSummaries,
  spec: documentSummarySpec,
  rules: [],
  relations: [
    { field: 'listingId', to: 'listing' },
  ],
}
