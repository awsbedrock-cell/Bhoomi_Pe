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
  { id: 'bnd-006', listingId: 'lst-011', confidenceLevel: 'FIELD_CHECKED', source: 'FIELD_GEO_TAG', displayApproved: true, polygon: '54,45 63,44 64,53 55,54', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-10-27T06:00:00.000Z' },
  { id: 'bnd-007', listingId: 'lst-012', confidenceLevel: 'SUBMITTED', source: 'OWNER_SUBMITTED', displayApproved: true, polygon: '55,53 64,52 65,61 56,62', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-10-29T06:00:00.000Z' },
  { id: 'bnd-008', listingId: 'lst-013', confidenceLevel: 'SUBMITTED', source: 'OWNER_SUBMITTED', displayApproved: true, polygon: '53,58 62,57 63,66 54,67', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-10-31T06:00:00.000Z' },
  { id: 'bnd-009', listingId: 'lst-014', confidenceLevel: 'DOCUMENT_MATCHED', source: 'GOVT_SURVEY_DOCUMENT', displayApproved: true, polygon: '53,38 62,37 63,46 54,47', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-02T06:00:00.000Z' },
  { id: 'bnd-010', listingId: 'lst-015', confidenceLevel: 'DOCUMENT_MATCHED', source: 'GOVT_SURVEY_DOCUMENT', displayApproved: true, polygon: '39,43 48,42 49,51 40,52', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-04T06:00:00.000Z' },
  { id: 'bnd-011', listingId: 'lst-016', confidenceLevel: 'SUBMITTED', source: 'OWNER_SUBMITTED', displayApproved: true, polygon: '38,58 47,57 48,66 39,67', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-06T06:00:00.000Z' },
  { id: 'bnd-012', listingId: 'lst-017', confidenceLevel: 'SUBMITTED', source: 'OWNER_SUBMITTED', displayApproved: true, polygon: '52,58 61,57 62,66 53,67', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-08T06:00:00.000Z' },
  { id: 'bnd-013', listingId: 'lst-018', confidenceLevel: 'FIELD_CHECKED', source: 'FIELD_GEO_TAG', displayApproved: true, polygon: '57,55 66,54 67,63 58,64', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-10T06:00:00.000Z' },
  { id: 'bnd-014', listingId: 'lst-019', confidenceLevel: 'DOCUMENT_MATCHED', source: 'GOVT_SURVEY_DOCUMENT', displayApproved: true, polygon: '37,30 46,29 47,38 38,39', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-12T06:00:00.000Z' },
  { id: 'bnd-015', listingId: 'lst-020', confidenceLevel: 'FIELD_CHECKED', source: 'FIELD_GEO_TAG', displayApproved: true, polygon: '38,50 47,49 48,58 39,59', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-14T06:00:00.000Z' },
  { id: 'bnd-016', listingId: 'lst-021', confidenceLevel: 'FIELD_CHECKED', source: 'FIELD_GEO_TAG', displayApproved: true, polygon: '45,54 54,53 55,62 46,63', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-16T06:00:00.000Z' },
  { id: 'bnd-017', listingId: 'lst-022', confidenceLevel: 'DOCUMENT_MATCHED', source: 'GOVT_SURVEY_DOCUMENT', displayApproved: true, polygon: '32,51 41,50 42,59 33,60', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-18T06:00:00.000Z' },
  { id: 'bnd-018', listingId: 'lst-023', confidenceLevel: 'FIELD_CHECKED', source: 'FIELD_GEO_TAG', displayApproved: true, polygon: '30,52 39,51 40,60 31,61', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-20T06:00:00.000Z' },
  { id: 'bnd-019', listingId: 'lst-024', confidenceLevel: 'FIELD_CHECKED', source: 'FIELD_GEO_TAG', displayApproved: true, polygon: '50,44 59,43 60,52 51,53', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-22T06:00:00.000Z' },
  { id: 'bnd-020', listingId: 'lst-025', confidenceLevel: 'FIELD_CHECKED', source: 'FIELD_GEO_TAG', displayApproved: true, polygon: '46,59 55,58 56,67 47,68', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-24T06:00:00.000Z' },
  { id: 'bnd-021', listingId: 'lst-026', confidenceLevel: 'FIELD_CHECKED', source: 'FIELD_GEO_TAG', displayApproved: true, polygon: '59,49 68,48 69,57 60,58', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-26T06:00:00.000Z' },
  { id: 'bnd-022', listingId: 'lst-027', confidenceLevel: 'DOCUMENT_MATCHED', source: 'GOVT_SURVEY_DOCUMENT', displayApproved: true, polygon: '36,55 45,54 46,63 37,64', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-28T06:00:00.000Z' },
  { id: 'bnd-023', listingId: 'lst-028', confidenceLevel: 'FIELD_CHECKED', source: 'FIELD_GEO_TAG', displayApproved: true, polygon: '31,55 40,54 41,63 32,64', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-30T06:00:00.000Z' },
  { id: 'bnd-024', listingId: 'lst-029', confidenceLevel: 'APPROXIMATE', source: 'GPS_POINT', displayApproved: false, polygon: '52,44 61,43 62,52 53,53', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: '', verifierNote: '', approvedAt: '' },
  { id: 'bnd-025', listingId: 'lst-030', confidenceLevel: 'SUBMITTED', source: 'OWNER_SUBMITTED', displayApproved: false, polygon: '55,44 64,43 65,52 56,53', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: '', verifierNote: '', approvedAt: '' },
  { id: 'bnd-026', listingId: 'lst-031', confidenceLevel: 'SUBMITTED', source: 'OWNER_SUBMITTED', displayApproved: false, polygon: '39,32 48,31 49,40 40,41', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: '', verifierNote: '', approvedAt: '' },
  { id: 'bnd-027', listingId: 'lst-032', confidenceLevel: 'FIELD_CHECKED', source: 'FIELD_GEO_TAG', displayApproved: true, polygon: '40,35 49,34 50,43 41,44', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-12-08T06:00:00.000Z' },
]
