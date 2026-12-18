/** BoundaryGeometry — boundary confidence and display approval, written only through the boundary validation workflow (Boundary, Geometry & Media Validation; Plot Map View). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

export const CONFIDENCE_LEVELS = ['NOT_AVAILABLE', 'APPROXIMATE', 'SUBMITTED', 'FIELD_CHECKED', 'DOCUMENT_MATCHED'] as const
export const BOUNDARY_SOURCES = ['OWNER_SUBMITTED', 'FIELD_GEO_TAG', 'GOVT_SURVEY_DOCUMENT', 'GPS_POINT'] as const

export type BoundaryGeometry = {
  id: string
  listingId: string
  confidenceLevel: (typeof CONFIDENCE_LEVELS)[number]
  source: (typeof BOUNDARY_SOURCES)[number]
  displayApproved: boolean
  /** Polygon points in the schematic map frame (0–100), "x,y x,y …". Empty when there is no polygon. */
  polygon: string
  overlapFlag: boolean
  mismatchSeverity: 'NONE' | 'MINOR' | 'MAJOR'
  documentMapUnclear: boolean
  verifierId: string
  verifierNote: string
  approvedAt: string
}

export const boundaryGeometrySpec: EntitySpec = {
  listingId: { label: 'Listing', required: true },
  confidenceLevel: { label: 'Confidence level', required: true, enum: CONFIDENCE_LEVELS },
  source: { label: 'Source', required: true, enum: BOUNDARY_SOURCES },
  polygon: { label: 'Polygon', pattern: /^((\d+(\.\d+)?,\d+(\.\d+)?)(\s|$))*$/, patternName: 'must be space-separated x,y points' },
  verifierNote: { label: 'Verifier note', max: 1000 },
}

export const boundaryGeometryMeta: EntityMeta = {
  key: 'boundaryGeometry',
  label: 'Boundary',
  labelPlural: 'Boundaries',
  titleField: 'listingId',
  spec: boundaryGeometrySpec,
  fields: [
    { key: 'listingId', input: 'ref', ref: 'listing', locked: true },
    { key: 'confidenceLevel', input: 'select', options: CONFIDENCE_LEVELS },
    { key: 'source', input: 'select', options: BOUNDARY_SOURCES },
    { key: 'displayApproved', input: 'checkbox' },
    { key: 'polygon', input: 'text' },
    { key: 'overlapFlag', input: 'checkbox' },
    { key: 'mismatchSeverity', input: 'select', options: ['NONE', 'MINOR', 'MAJOR'] },
    { key: 'documentMapUnclear', input: 'checkbox' },
    { key: 'verifierId', input: 'ref', ref: 'employee' },
    { key: 'verifierNote', input: 'textarea' },
  ],
  transitions: [],
  rules: [
    { kind: 'guard', id: 'bnd-unclear-map', when: [{ field: 'documentMapUnclear', op: 'truthy' }], require: [{ field: 'confidenceLevel', op: 'in', value: ['NOT_AVAILABLE', 'APPROXIMATE'] }, { field: 'displayApproved', op: 'falsy' }], message: 'An unclear document map cannot raise confidence: keep the lowest confidence, show no boundary, request a field check (FR-006)', prdRef: 'Boundary Validation FR-006' },
    { kind: 'guard', id: 'bnd-display-needs-confidence', when: [{ field: 'displayApproved', op: 'truthy' }], require: [{ field: 'confidenceLevel', op: 'in', value: ['SUBMITTED', 'FIELD_CHECKED', 'DOCUMENT_MATCHED'] }], message: 'A boundary can be shown to buyers only at SUBMITTED confidence or better (BR-002)', prdRef: 'Boundary Validation BR-002' },
    { kind: 'guard', id: 'bnd-polygon-needed', when: [{ field: 'displayApproved', op: 'truthy' }], require: [{ field: 'polygon', op: 'truthy' }], message: 'There is no polygon to show', prdRef: 'Map View EC-001' },
    { kind: 'guard', id: 'bnd-verifier', when: [{ field: 'displayApproved', op: 'truthy' }], require: [{ field: 'verifierId', op: 'truthy' }], message: 'Record the verifier who approved the boundary', prdRef: 'boundary_confidence_set event' },
    { kind: 'compute', id: 'bnd-display-treatment', field: 'displayTreatment', label: 'Map treatment', cases: [
      { when: [{ field: 'displayApproved', op: 'falsy' }], value: { literal: 'NO_BOUNDARY' } },
      { when: [{ field: 'confidenceLevel', op: 'in', value: ['NOT_AVAILABLE', 'APPROXIMATE'] }], value: { literal: 'NO_BOUNDARY' } },
      { when: [{ field: 'confidenceLevel', op: 'eq', value: 'SUBMITTED' }], value: { literal: 'SUBMITTED_DASHED' } },
      { when: [{ field: 'confidenceLevel', op: 'eq', value: 'FIELD_CHECKED' }], value: { literal: 'FIELD_VERIFIED_SOLID' } },
    ], otherwise: { literal: 'VERIFIED_SOLID' }, prdRef: 'Map View TR-002 display_treatment derivation' },
    { kind: 'compute', id: 'bnd-buyer-state', field: 'buyerBoundaryState', label: 'Boundary state', cases: [
      { when: [{ field: 'displayApproved', op: 'falsy' }], value: { literal: 'PENDING' } },
      { when: [{ field: 'confidenceLevel', op: 'in', value: ['NOT_AVAILABLE', 'APPROXIMATE'] }], value: { literal: 'PENDING' } },
      { when: [{ field: 'confidenceLevel', op: 'eq', value: 'SUBMITTED' }], value: { literal: 'APPROXIMATE' } },
    ], otherwise: { literal: 'EXACT' }, prdRef: 'Map View §17 buyer states' },
    { kind: 'compute', id: 'bnd-label', field: 'confidenceLabel', label: 'Boundary', cases: [
      { when: [{ field: 'displayApproved', op: 'falsy' }], value: { literal: 'Boundary Pending' } },
      { when: [{ field: 'confidenceLevel', op: 'in', value: ['NOT_AVAILABLE', 'APPROXIMATE'] }], value: { literal: 'Boundary Pending' } },
      { when: [{ field: 'confidenceLevel', op: 'eq', value: 'SUBMITTED' }], value: { literal: 'Approximate Boundary' } },
    ], otherwise: { literal: 'Verified Boundary' }, prdRef: 'Map View §17 buyer-visible labels' },
  ],
  prd: ['admin-boundary-validation', 'buyer-map-view'],
  idPrefix: 'bnd',
}

export const boundaryGeometries: BoundaryGeometry[] = [
  { id: 'bnd-001', listingId: 'lst-001', confidenceLevel: 'FIELD_CHECKED', source: 'FIELD_GEO_TAG', displayApproved: true, polygon: '45,60 52,59 53,66 46,67', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Walked all four corners with the owner.', approvedAt: '2026-11-03T06:00:00.000Z' },
  { id: 'bnd-002', listingId: 'lst-002', confidenceLevel: 'DOCUMENT_MATCHED', source: 'GOVT_SURVEY_DOCUMENT', displayApproved: true, polygon: '57,44 61,44 61,48 57,48', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Matches the survey sketch.', approvedAt: '2026-11-11T06:00:00.000Z' },
  { id: 'bnd-003', listingId: 'lst-003', confidenceLevel: 'SUBMITTED', source: 'OWNER_SUBMITTED', displayApproved: true, polygon: '60,61 65,61 64,66 60,65', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Owner sketch; field check pending.', approvedAt: '2026-11-25T06:00:00.000Z' },
  { id: 'bnd-004', listingId: 'lst-004', confidenceLevel: 'APPROXIMATE', source: 'GPS_POINT', displayApproved: false, polygon: '', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: '', verifierNote: 'Only a GPS pin so far.', approvedAt: '' },
  { id: 'bnd-005', listingId: 'lst-005', confidenceLevel: 'SUBMITTED', source: 'OWNER_SUBMITTED', displayApproved: false, polygon: '73,68 78,68 78,72 73,72', overlapFlag: true, mismatchSeverity: 'MAJOR', documentMapUnclear: false, verifierId: '', verifierNote: 'Overlaps a neighbouring khata — escalated.', approvedAt: '' },
]
