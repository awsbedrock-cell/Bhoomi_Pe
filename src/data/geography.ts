/**
 * Geography — Phase 1 search geography (Search & Browse: Geography entity, DISTRICT / TALUKA / VILLAGE, grouped by STATE).
 * TODO(real): the business has not yet shared the Phase 1 district and taluka list (Search & Browse Q-001).
 * The PRDs describe a rural / peri-urban land marketplace for India with listings "in more regions" than the sign-up
 * languages (share cards in Kannada, Telugu, Tamil, English, Odia and Hindi — Marketing Assets PD-009), so the demo rows
 * spread across five states matching those languages. Replace with the real Phase 1 list when it arrives.
 */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const GEOGRAPHY_TYPES = ['STATE', 'DISTRICT', 'TALUKA', 'VILLAGE'] as const

export type Geography = {
  id: string
  name: string
  type: (typeof GEOGRAPHY_TYPES)[number]
  parentId: string | null
  normalisedName: string
  /** Map-frame position (0–100) used by the schematic map until a tile provider is chosen. */
  mapX: number
  mapY: number
  /** District centre (degrees), used to turn a map pin into coordinates until a map provider is chosen. */
  lat: number | null
  lng: number | null
}

export const geographySpec: EntitySpec = {
  name: { label: 'Name', required: true, min: 2, max: 80 },
  type: { label: 'Type', required: true, enum: GEOGRAPHY_TYPES },
  normalisedName: { label: 'Normalised name', required: true, pattern: /^[a-z0-9 ]+$/, patternName: 'must be lowercase ASCII' },
  mapX: { label: 'Map X', type: 'number', min: 0, max: 100 },
  mapY: { label: 'Map Y', type: 'number', min: 0, max: 100 },
  id: { label: 'Id', required: true },
  parentId: { label: 'Parent' },
  lat: { label: 'Lat', type: 'number' },
  lng: { label: 'Lng', type: 'number' },
}

export const geographyMeta: EntityMeta = {
  key: 'geography',
  table: 'Geography',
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
    { key: 'lat', input: 'number' },
    { key: 'lng', input: 'number' },
  ],
  transitions: [],
  rules: [
  ],
  prd: ['buyer-search'],
  idPrefix: 'geo',
}

export const geographies: Geography[] = [
  { id: 'geo-st-od', name: 'Odisha', type: 'STATE', parentId: null, normalisedName: 'odisha', mapX: 70, mapY: 30, lat: null, lng: null },
  { id: 'geo-st-ka', name: 'Karnataka', type: 'STATE', parentId: null, normalisedName: 'karnataka', mapX: 22, mapY: 62, lat: null, lng: null },
  { id: 'geo-st-ap', name: 'Andhra Pradesh', type: 'STATE', parentId: null, normalisedName: 'andhra pradesh', mapX: 48, mapY: 58, lat: null, lng: null },
  { id: 'geo-st-tg', name: 'Telangana', type: 'STATE', parentId: null, normalisedName: 'telangana', mapX: 40, mapY: 42, lat: null, lng: null },
  { id: 'geo-st-tn', name: 'Tamil Nadu', type: 'STATE', parentId: null, normalisedName: 'tamil nadu', mapX: 34, mapY: 84, lat: null, lng: null },
  { id: 'geo-khordha', name: 'Khordha', type: 'DISTRICT', parentId: 'geo-st-od', normalisedName: 'khordha', mapX: 72, mapY: 32, lat: 20.18, lng: 85.62 },
  { id: 'geo-cuttack', name: 'Cuttack', type: 'DISTRICT', parentId: 'geo-st-od', normalisedName: 'cuttack', mapX: 74, mapY: 24, lat: 20.46, lng: 85.88 },
  { id: 'geo-puri', name: 'Puri', type: 'DISTRICT', parentId: 'geo-st-od', normalisedName: 'puri', mapX: 80, mapY: 38, lat: 19.81, lng: 85.83 },
  { id: 'geo-mysuru', name: 'Mysuru', type: 'DISTRICT', parentId: 'geo-st-ka', normalisedName: 'mysuru', mapX: 18, mapY: 74, lat: 12.3, lng: 76.64 },
  { id: 'geo-tumakuru', name: 'Tumakuru', type: 'DISTRICT', parentId: 'geo-st-ka', normalisedName: 'tumakuru', mapX: 24, mapY: 62, lat: 13.34, lng: 77.1 },
  { id: 'geo-guntur', name: 'Guntur', type: 'DISTRICT', parentId: 'geo-st-ap', normalisedName: 'guntur', mapX: 50, mapY: 58, lat: 16.31, lng: 80.44 },
  { id: 'geo-rangareddy', name: 'Rangareddy', type: 'DISTRICT', parentId: 'geo-st-tg', normalisedName: 'rangareddy', mapX: 38, mapY: 44, lat: 17.25, lng: 78.16 },
  { id: 'geo-coimbatore', name: 'Coimbatore', type: 'DISTRICT', parentId: 'geo-st-tn', normalisedName: 'coimbatore', mapX: 26, mapY: 88, lat: 11.02, lng: 76.96 },
  { id: 'geo-bhubaneswar', name: 'Bhubaneswar', type: 'TALUKA', parentId: 'geo-khordha', normalisedName: 'bhubaneswar', mapX: 74, mapY: 30, lat: null, lng: null },
  { id: 'geo-jatni', name: 'Jatni', type: 'TALUKA', parentId: 'geo-khordha', normalisedName: 'jatni', mapX: 70, mapY: 34, lat: null, lng: null },
  { id: 'geo-banki', name: 'Banki', type: 'TALUKA', parentId: 'geo-cuttack', normalisedName: 'banki', mapX: 71, mapY: 26, lat: null, lng: null },
  { id: 'geo-athagarh', name: 'Athagarh', type: 'TALUKA', parentId: 'geo-cuttack', normalisedName: 'athagarh', mapX: 73, mapY: 21, lat: null, lng: null },
  { id: 'geo-pipili', name: 'Pipili', type: 'TALUKA', parentId: 'geo-puri', normalisedName: 'pipili', mapX: 78, mapY: 36, lat: null, lng: null },
  { id: 'geo-konark', name: 'Konark', type: 'TALUKA', parentId: 'geo-puri', normalisedName: 'konark', mapX: 83, mapY: 39, lat: null, lng: null },
  { id: 'geo-nanjangud', name: 'Nanjangud', type: 'TALUKA', parentId: 'geo-mysuru', normalisedName: 'nanjangud', mapX: 19, mapY: 77, lat: null, lng: null },
  { id: 'geo-hunsur', name: 'Hunsur', type: 'TALUKA', parentId: 'geo-mysuru', normalisedName: 'hunsur', mapX: 15, mapY: 73, lat: null, lng: null },
  { id: 'geo-gubbi', name: 'Gubbi', type: 'TALUKA', parentId: 'geo-tumakuru', normalisedName: 'gubbi', mapX: 22, mapY: 61, lat: null, lng: null },
  { id: 'geo-mangalagiri', name: 'Mangalagiri', type: 'TALUKA', parentId: 'geo-guntur', normalisedName: 'mangalagiri', mapX: 51, mapY: 57, lat: null, lng: null },
  { id: 'geo-tenali', name: 'Tenali', type: 'TALUKA', parentId: 'geo-guntur', normalisedName: 'tenali', mapX: 52, mapY: 61, lat: null, lng: null },
  { id: 'geo-shadnagar', name: 'Shadnagar', type: 'TALUKA', parentId: 'geo-rangareddy', normalisedName: 'shadnagar', mapX: 37, mapY: 47, lat: null, lng: null },
  { id: 'geo-chevella', name: 'Chevella', type: 'TALUKA', parentId: 'geo-rangareddy', normalisedName: 'chevella', mapX: 35, mapY: 43, lat: null, lng: null },
  { id: 'geo-pollachi', name: 'Pollachi', type: 'TALUKA', parentId: 'geo-coimbatore', normalisedName: 'pollachi', mapX: 27, mapY: 91, lat: null, lng: null },
  { id: 'geo-mettupalayam', name: 'Mettupalayam', type: 'TALUKA', parentId: 'geo-coimbatore', normalisedName: 'mettupalayam', mapX: 25, mapY: 85, lat: null, lng: null },
  { id: 'geo-patia', name: 'Patia', type: 'VILLAGE', parentId: 'geo-bhubaneswar', normalisedName: 'patia', mapX: 75, mapY: 29, lat: null, lng: null },
  { id: 'geo-bentapur', name: 'Bentapur', type: 'VILLAGE', parentId: 'geo-jatni', normalisedName: 'bentapur', mapX: 69, mapY: 35, lat: null, lng: null },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in geographyMeta.rules. */
export const geographyRules: BusinessRule[] = [
  {
    id: 'geo-parent',
    type: 'guard',
    entity: 'geography',
    description: 'buyer-search §16 Geography',
    priority: 100,
    when: { any: [{ not: { field: 'type', op: 'neq', value: 'STATE' } }, { field: 'parentId', op: 'notEmpty' }] },
    field: 'parentId',
    message: 'A district, taluka or village needs a parent area',
    tests: [
      { input: { type: 'STATE_OTHER', parentId: '' }, expectErrors: ['parentId'] },
      { input: { type: 'STATE_OTHER', parentId: 'x' } },
    ],
  },
]

export const entity: Entity<Geography> = {
  name: 'geography',
  rows: geographies,
  spec: geographySpec,
  rules: geographyRules,
  relations: [
    { field: 'parentId', to: 'geography' },
  ],
}
