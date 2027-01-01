/**
 * BoundaryOverlapFlag — Two plots whose boundaries overlap.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Plot Map View & Spatial Context).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type BoundaryOverlapFlag = {
  id: string
  sourceListingId: string
  overlappingListingId: string
  reviewed: boolean
}

export const boundaryOverlapFlagSpec: EntitySpec = {
  sourceListingId: { label: "Source listing", required: true },
  overlappingListingId: { label: "Overlapping listing", required: true },
  reviewed: { label: "Reviewed" },
  id: { label: 'Id', required: true },
}

export const boundaryOverlapFlagMeta: EntityMeta = {
  key: 'boundaryOverlapFlag',
  table: 'BoundaryOverlapFlag',
  label: "Boundary overlap flag",
  labelPlural: "Boundary overlap flags",
  titleField: 'id',
  spec: boundaryOverlapFlagSpec,
  fields: [
    { key: 'sourceListingId', input: 'ref', ref: 'listing' },
    { key: 'overlappingListingId', input: 'ref', ref: 'listing' },
    { key: 'reviewed', input: 'checkbox' },
  ],
  transitions: [],
  rules: [],
  prd: ['plot-map-view-and-spatial-context'],
  idPrefix: 'bof',
}

export const boundaryOverlapFlags: BoundaryOverlapFlag[] = [
  { id: "bof-001", sourceListingId: "lst-001", overlappingListingId: "lst-001", reviewed: false },
  { id: "bof-002", sourceListingId: "lst-002", overlappingListingId: "lst-002", reviewed: false },
  { id: "bof-003", sourceListingId: "lst-003", overlappingListingId: "lst-003", reviewed: false },
]

export const entity: Entity<BoundaryOverlapFlag> = {
  name: 'boundaryOverlapFlag',
  rows: boundaryOverlapFlags,
  spec: boundaryOverlapFlagSpec,
  rules: [],
  relations: [
    { field: 'sourceListingId', to: 'listing' },
    { field: 'overlappingListingId', to: 'listing' },
  ],
}
