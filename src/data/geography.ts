/**
 * Geography — Phase 1 search geography (Search & Browse: Geography entity, DISTRICT / TALUKA / VILLAGE).
 * TODO(real): the business has not yet shared the Phase 1 district and taluka list (Search & Browse Q-001).
 * Rows below are demo rows for Odisha (launch languages include Odia, PD-024) until that list arrives.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

export const GEOGRAPHY_TYPES = ['DISTRICT', 'TALUKA', 'VILLAGE'] as const

export type Geography = {
  id: string
  name: string
  type: (typeof GEOGRAPHY_TYPES)[number]
  parentId: string | null
  normalisedName: string
  /** Map-frame position (0–100) used by the schematic map until a tile provider is chosen. */
  mapX: number
  mapY: number
}

export const geographySpec: EntitySpec = {
  name: { label: 'Name', required: true, min: 2, max: 80 },
  type: { label: 'Type', required: true, enum: GEOGRAPHY_TYPES },
  normalisedName: { label: 'Normalised name', required: true, pattern: /^[a-z0-9 ]+$/, patternName: 'must be lowercase ASCII' },
  mapX: { label: 'Map X', type: 'number', min: 0, max: 100 },
  mapY: { label: 'Map Y', type: 'number', min: 0, max: 100 },
}

export const geographyMeta: EntityMeta = {
  key: 'geography',
  label: 'Geography',
  labelPlural: 'Geographies',
  titleField: 'name',
  spec: geographySpec,
  fields: [
    { key: 'name', input: 'text' },
    { key: 'type', input: 'select', options: GEOGRAPHY_TYPES },
    { key: 'parentId', input: 'ref', ref: 'geography' },
    { key: 'normalisedName', input: 'text' },
    { key: 'mapX', input: 'number' },
    { key: 'mapY', input: 'number' },
  ],
  transitions: [],
  rules: [
    { kind: 'guard', id: 'geo-parent', when: [{ field: 'type', op: 'neq', value: 'DISTRICT' }], require: [{ field: 'parentId', op: 'truthy' }], message: 'A taluka or village needs a parent area', prdRef: 'buyer-search §16 Geography' },
  ],
  prd: ['buyer-search'],
  idPrefix: 'geo',
}

export const geographies: Geography[] = [
  { id: 'geo-khordha', name: 'Khordha', type: 'DISTRICT', parentId: null, normalisedName: 'khordha', mapX: 55, mapY: 55 },
  { id: 'geo-cuttack', name: 'Cuttack', type: 'DISTRICT', parentId: null, normalisedName: 'cuttack', mapX: 58, mapY: 38 },
  { id: 'geo-puri', name: 'Puri', type: 'DISTRICT', parentId: null, normalisedName: 'puri', mapX: 66, mapY: 72 },
  { id: 'geo-bhubaneswar', name: 'Bhubaneswar', type: 'TALUKA', parentId: 'geo-khordha', normalisedName: 'bhubaneswar', mapX: 57, mapY: 50 },
  { id: 'geo-jatni', name: 'Jatni', type: 'TALUKA', parentId: 'geo-khordha', normalisedName: 'jatni', mapX: 50, mapY: 60 },
  { id: 'geo-banki', name: 'Banki', type: 'TALUKA', parentId: 'geo-cuttack', normalisedName: 'banki', mapX: 47, mapY: 42 },
  { id: 'geo-athagarh', name: 'Athagarh', type: 'TALUKA', parentId: 'geo-cuttack', normalisedName: 'athagarh', mapX: 50, mapY: 30 },
  { id: 'geo-pipili', name: 'Pipili', type: 'TALUKA', parentId: 'geo-puri', normalisedName: 'pipili', mapX: 62, mapY: 63 },
  { id: 'geo-konark', name: 'Konark', type: 'TALUKA', parentId: 'geo-puri', normalisedName: 'konark', mapX: 75, mapY: 70 },
  { id: 'geo-patia', name: 'Patia', type: 'VILLAGE', parentId: 'geo-bhubaneswar', normalisedName: 'patia', mapX: 59, mapY: 46 },
  { id: 'geo-bentapur', name: 'Bentapur', type: 'VILLAGE', parentId: 'geo-jatni', normalisedName: 'bentapur', mapX: 48, mapY: 63 },
]
