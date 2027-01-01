/**
 * LandmarkCache — Roads and places near a plot.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Plot Map View & Spatial Context).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const LANDMARK_CACHE_TYPES = ['VILLAGE', 'SCHOOL', 'WATER_BODY', 'MAIN_ROAD', 'MARKET'] as const

export type LandmarkCache = {
  id: string
  name: string
  type: (typeof LANDMARK_CACHE_TYPES)[number]
  lat: number
  lng: number
}

export const landmarkCacheSpec: EntitySpec = {
  name: { label: "Name", required: true },
  type: { label: "Type", required: true, enum: LANDMARK_CACHE_TYPES },
  lat: { label: "Lat", required: true, type: 'number' },
  lng: { label: "Lng", required: true, type: 'number' },
  id: { label: 'Id', required: true },
}

export const landmarkCacheMeta: EntityMeta = {
  key: 'landmarkCache',
  table: 'LandmarkCache',
  label: "Landmark cache",
  labelPlural: "Landmark caches",
  titleField: 'name',
  spec: landmarkCacheSpec,
  fields: [
    { key: 'name', input: 'text' },
    { key: 'type', input: 'select', options: LANDMARK_CACHE_TYPES },
    { key: 'lat', input: 'number' },
    { key: 'lng', input: 'number' },
  ],
  transitions: [],
  rules: [],
  prd: ['plot-map-view-and-spatial-context'],
  idPrefix: 'lca',
}

export const landmarkCaches: LandmarkCache[] = [
  { id: "lca-001", name: "Bhubaneswar team", type: "VILLAGE", lat: 20.17, lng: 85.71 },
  { id: "lca-002", name: "Mysuru field desk", type: "SCHOOL", lat: 12.18, lng: 76.65 },
  { id: "lca-003", name: "Guntur support", type: "WATER_BODY", lat: 16.31, lng: 80.44 },
]

export const entity: Entity<LandmarkCache> = {
  name: 'landmarkCache',
  rows: landmarkCaches,
  spec: landmarkCacheSpec,
  rules: [],
  relations: [],
}
