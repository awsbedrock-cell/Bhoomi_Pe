/** BoundaryGeometry — boundary confidence and display approval, written only through the boundary validation workflow (Boundary, Geometry & Media Validation; Plot Map View). */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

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
  geojsonGcsPath: string
  approvedByAdminId: string
  mismatchFlag: boolean
  overlapListingIds: string[]
  reviewedBy: string
  reviewedAt: string
}

export const boundaryGeometrySpec: EntitySpec = {
  listingId: { label: 'Listing', required: true },
  confidenceLevel: { label: 'Confidence level', required: true, enum: CONFIDENCE_LEVELS },
  source: { label: 'Source', required: true, enum: BOUNDARY_SOURCES },
  polygon: { label: 'Polygon', pattern: /^((\d+(\.\d+)?,\d+(\.\d+)?)(\s|$))*$/, patternName: 'must be space-separated x,y points' },
  verifierNote: { label: 'Verifier note', max: 1000 },
  geojsonGcsPath: { label: "Geojson gcs path" },
  approvedByAdminId: { label: "Approved by admin" },
  mismatchFlag: { label: "Mismatch flag" },
  overlapListingIds: { label: "Overlap listings" },
  reviewedBy: { label: "Reviewed by" },
  reviewedAt: { label: "Reviewed at" },
  id: { label: 'Id', required: true },
  displayApproved: { label: 'Display approved' },
  overlapFlag: { label: 'Overlap flag' },
  mismatchSeverity: { label: 'Mismatch severity' },
  documentMapUnclear: { label: 'Document map unclear' },
  verifierId: { label: 'Verifier' },
  approvedAt: { label: 'Approved at', type: 'date' },
}

export const boundaryGeometryMeta: EntityMeta = {
  key: 'boundaryGeometry',
  table: 'BoundaryGeometry',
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
    { key: 'geojsonGcsPath', input: 'text', locked: true },
    { key: 'approvedByAdminId', input: 'text', locked: true },
    { key: 'mismatchFlag', input: 'checkbox', locked: true },
    { key: 'overlapListingIds', input: 'readonly', locked: true },
    { key: 'reviewedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'reviewedAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [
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
  { id: 'bnd-001', listingId: 'lst-001', confidenceLevel: 'FIELD_CHECKED', source: 'FIELD_GEO_TAG', displayApproved: true, polygon: '68,34 70.8,33.6 71.2,36.4 68.4,36.8', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Walked all four corners with the owner.', approvedAt: '2026-11-03T06:00:00.000Z', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-001.pdf", approvedByAdminId: "", mismatchFlag: false, overlapListingIds: [], reviewedBy: "acc-001", reviewedAt: "2026-11-28T05:30:00.000Z" },
  { id: 'bnd-002', listingId: 'lst-002', confidenceLevel: 'DOCUMENT_MATCHED', source: 'GOVT_SURVEY_DOCUMENT', displayApproved: true, polygon: '72.8,27.6 74.4,27.6 74.4,29.2 72.8,29.2', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Matches the survey sketch.', approvedAt: '2026-11-11T06:00:00.000Z', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-002.pdf", approvedByAdminId: "", mismatchFlag: true, overlapListingIds: [], reviewedBy: "acc-002", reviewedAt: "2026-12-04T09:15:00.000Z" },
  { id: 'bnd-003', listingId: 'lst-003', confidenceLevel: 'SUBMITTED', source: 'OWNER_SUBMITTED', displayApproved: true, polygon: '77.6,33.6 79.6,33.6 79.2,35.6 77.6,35.2', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Owner sketch; field check pending.', approvedAt: '2026-11-25T06:00:00.000Z', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-003.pdf", approvedByAdminId: "", mismatchFlag: false, overlapListingIds: [], reviewedBy: "acc-003", reviewedAt: "" },
  { id: 'bnd-004', listingId: 'lst-004', confidenceLevel: 'APPROXIMATE', source: 'GPS_POINT', displayApproved: false, polygon: '', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: '', verifierNote: 'Only a GPS pin so far.', approvedAt: '', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-004.pdf", approvedByAdminId: "", mismatchFlag: true, overlapListingIds: [], reviewedBy: "acc-004", reviewedAt: "2026-12-16T07:05:00.000Z" },
  { id: 'bnd-005', listingId: 'lst-005', confidenceLevel: 'SUBMITTED', source: 'OWNER_SUBMITTED', displayApproved: false, polygon: '82.8,36.4 84.8,36.4 84.8,38 82.8,38', overlapFlag: true, mismatchSeverity: 'MAJOR', documentMapUnclear: false, verifierId: '', verifierNote: 'Overlaps a neighbouring khata — escalated.', approvedAt: '', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-005.pdf", approvedByAdminId: "", mismatchFlag: false, overlapListingIds: [], reviewedBy: "acc-005", reviewedAt: "2026-11-28T05:30:00.000Z" },
  { id: 'bnd-006', listingId: 'lst-011', confidenceLevel: 'DOCUMENT_MATCHED', source: 'GOVT_SURVEY_DOCUMENT', displayApproved: true, polygon: '19.5,72.9 20.8,72.8 20.9,74.1 19.6,74.2', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-10-27T06:00:00.000Z', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-006.pdf", approvedByAdminId: "", mismatchFlag: true, overlapListingIds: [], reviewedBy: "acc-006", reviewedAt: "2026-12-04T09:15:00.000Z" },
  { id: 'bnd-007', listingId: 'lst-012', confidenceLevel: 'SUBMITTED', source: 'OWNER_SUBMITTED', displayApproved: true, polygon: '19.8,72.8 21.1,72.7 21.2,74.0 19.9,74.1', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-10-29T06:00:00.000Z', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-007.pdf", approvedByAdminId: "", mismatchFlag: false, overlapListingIds: [], reviewedBy: "acc-007", reviewedAt: "2026-12-11T11:40:00.000Z" },
  { id: 'bnd-008', listingId: 'lst-013', confidenceLevel: 'DOCUMENT_MATCHED', source: 'GOVT_SURVEY_DOCUMENT', displayApproved: true, polygon: '24.5,61.8 25.8,61.7 25.9,63.0 24.6,63.1', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-10-31T06:00:00.000Z', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-008.pdf", approvedByAdminId: "", mismatchFlag: true, overlapListingIds: [], reviewedBy: "acc-008", reviewedAt: "2026-12-16T07:05:00.000Z" },
  { id: 'bnd-009', listingId: 'lst-014', confidenceLevel: 'SUBMITTED', source: 'OWNER_SUBMITTED', displayApproved: true, polygon: '50.0,57.9 51.3,57.8 51.4,59.1 50.1,59.2', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-02T06:00:00.000Z', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-009.pdf", approvedByAdminId: "", mismatchFlag: false, overlapListingIds: [], reviewedBy: "acc-009", reviewedAt: "2026-11-28T05:30:00.000Z" },
  { id: 'bnd-010', listingId: 'lst-015', confidenceLevel: 'SUBMITTED', source: 'OWNER_SUBMITTED', displayApproved: true, polygon: '48.8,58.0 50.1,57.9 50.2,59.2 48.9,59.3', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-04T06:00:00.000Z', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-010.pdf", approvedByAdminId: "", mismatchFlag: true, overlapListingIds: [], reviewedBy: "acc-010", reviewedAt: "2026-12-04T09:15:00.000Z" },
  { id: 'bnd-011', listingId: 'lst-016', confidenceLevel: 'FIELD_CHECKED', source: 'FIELD_GEO_TAG', displayApproved: true, polygon: '39.4,44.0 40.7,43.9 40.8,45.2 39.5,45.3', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-06T06:00:00.000Z', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-011.pdf", approvedByAdminId: "", mismatchFlag: false, overlapListingIds: [], reviewedBy: "acc-011", reviewedAt: "2026-12-11T11:40:00.000Z" },
  { id: 'bnd-012', listingId: 'lst-017', confidenceLevel: 'DOCUMENT_MATCHED', source: 'GOVT_SURVEY_DOCUMENT', displayApproved: true, polygon: '39.6,43.4 40.9,43.3 41.0,44.6 39.7,44.7', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-08T06:00:00.000Z', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-012.pdf", approvedByAdminId: "", mismatchFlag: true, overlapListingIds: [], reviewedBy: "acc-012", reviewedAt: "2026-12-16T07:05:00.000Z" },
  { id: 'bnd-013', listingId: 'lst-018', confidenceLevel: 'DOCUMENT_MATCHED', source: 'GOVT_SURVEY_DOCUMENT', displayApproved: true, polygon: '27.6,88.9 28.9,88.8 29.0,90.1 27.7,90.2', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-10T06:00:00.000Z', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-013.pdf", approvedByAdminId: "", mismatchFlag: false, overlapListingIds: [], reviewedBy: "acc-013", reviewedAt: "2026-11-28T05:30:00.000Z" },
  { id: 'bnd-014', listingId: 'lst-019', confidenceLevel: 'SUBMITTED', source: 'OWNER_SUBMITTED', displayApproved: true, polygon: '27.5,86.6 28.8,86.5 28.9,87.8 27.6,87.9', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-12T06:00:00.000Z', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-014.pdf", approvedByAdminId: "", mismatchFlag: true, overlapListingIds: [], reviewedBy: "acc-014", reviewedAt: "2026-12-04T09:15:00.000Z" },
  { id: 'bnd-015', listingId: 'lst-020', confidenceLevel: 'DOCUMENT_MATCHED', source: 'GOVT_SURVEY_DOCUMENT', displayApproved: true, polygon: '73.5,29.3 74.8,29.2 74.9,30.5 73.6,30.6', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-14T06:00:00.000Z', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-015.pdf", approvedByAdminId: "", mismatchFlag: false, overlapListingIds: [], reviewedBy: "acc-015", reviewedAt: "2026-12-11T11:40:00.000Z" },
  { id: 'bnd-016', listingId: 'lst-021', confidenceLevel: 'DOCUMENT_MATCHED', source: 'GOVT_SURVEY_DOCUMENT', displayApproved: true, polygon: '74.4,24.7 75.7,24.6 75.8,25.9 74.5,26.0', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-16T06:00:00.000Z', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-016.pdf", approvedByAdminId: "", mismatchFlag: true, overlapListingIds: [], reviewedBy: "acc-016", reviewedAt: "2026-12-16T07:05:00.000Z" },
  { id: 'bnd-017', listingId: 'lst-022', confidenceLevel: 'DOCUMENT_MATCHED', source: 'GOVT_SURVEY_DOCUMENT', displayApproved: true, polygon: '79.2,39.5 80.5,39.4 80.6,40.7 79.3,40.8', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-18T06:00:00.000Z', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-017.pdf", approvedByAdminId: "", mismatchFlag: false, overlapListingIds: [], reviewedBy: "acc-017", reviewedAt: "2026-11-28T05:30:00.000Z" },
  { id: 'bnd-018', listingId: 'lst-023', confidenceLevel: 'SUBMITTED', source: 'OWNER_SUBMITTED', displayApproved: true, polygon: '18.9,73.2 20.2,73.1 20.3,74.4 19.0,74.5', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-20T06:00:00.000Z', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-018.pdf", approvedByAdminId: "", mismatchFlag: true, overlapListingIds: [], reviewedBy: "acc-018", reviewedAt: "2026-12-04T09:15:00.000Z" },
  { id: 'bnd-019', listingId: 'lst-024', confidenceLevel: 'FIELD_CHECKED', source: 'FIELD_GEO_TAG', displayApproved: true, polygon: '17.8,71.5 19.1,71.4 19.2,72.7 17.9,72.8', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-22T06:00:00.000Z', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-019.pdf", approvedByAdminId: "", mismatchFlag: false, overlapListingIds: [], reviewedBy: "acc-019", reviewedAt: "2026-12-11T11:40:00.000Z" },
  { id: 'bnd-020', listingId: 'lst-025', confidenceLevel: 'FIELD_CHECKED', source: 'FIELD_GEO_TAG', displayApproved: true, polygon: '24.5,62.2 25.8,62.1 25.9,63.4 24.6,63.5', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-24T06:00:00.000Z', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-020.pdf", approvedByAdminId: "", mismatchFlag: true, overlapListingIds: [], reviewedBy: "acc-020", reviewedAt: "2026-12-16T07:05:00.000Z" },
  { id: 'bnd-021', listingId: 'lst-026', confidenceLevel: 'DOCUMENT_MATCHED', source: 'GOVT_SURVEY_DOCUMENT', displayApproved: true, polygon: '50.0,55.7 51.3,55.6 51.4,56.9 50.1,57.0', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-26T06:00:00.000Z', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-021.pdf", approvedByAdminId: "", mismatchFlag: false, overlapListingIds: [], reviewedBy: "acc-021", reviewedAt: "2026-11-28T05:30:00.000Z" },
  { id: 'bnd-022', listingId: 'lst-027', confidenceLevel: 'FIELD_CHECKED', source: 'FIELD_GEO_TAG', displayApproved: true, polygon: '47.1,57.1 48.4,57.0 48.5,58.3 47.2,58.4', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-28T06:00:00.000Z', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-022.pdf", approvedByAdminId: "", mismatchFlag: true, overlapListingIds: [], reviewedBy: "acc-022", reviewedAt: "2026-12-04T09:15:00.000Z" },
  { id: 'bnd-023', listingId: 'lst-028', confidenceLevel: 'FIELD_CHECKED', source: 'FIELD_GEO_TAG', displayApproved: true, polygon: '39.5,45.7 40.8,45.6 40.9,46.9 39.6,47.0', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-11-30T06:00:00.000Z', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-023.pdf", approvedByAdminId: "", mismatchFlag: false, overlapListingIds: [], reviewedBy: "acc-023", reviewedAt: "2026-12-11T11:40:00.000Z" },
  { id: 'bnd-024', listingId: 'lst-029', confidenceLevel: 'SUBMITTED', source: 'OWNER_SUBMITTED', displayApproved: false, polygon: '36.2,43.4 37.5,43.3 37.6,44.6 36.3,44.7', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: '', verifierNote: '', approvedAt: '', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-024.pdf", approvedByAdminId: "", mismatchFlag: true, overlapListingIds: [], reviewedBy: "acc-024", reviewedAt: "2026-12-16T07:05:00.000Z" },
  { id: 'bnd-025', listingId: 'lst-030', confidenceLevel: 'SUBMITTED', source: 'OWNER_SUBMITTED', displayApproved: false, polygon: '23.9,87.4 25.2,87.3 25.3,88.6 24.0,88.7', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: '', verifierNote: '', approvedAt: '', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-025.pdf", approvedByAdminId: "", mismatchFlag: false, overlapListingIds: [], reviewedBy: "acc-001", reviewedAt: "2026-11-28T05:30:00.000Z" },
  { id: 'bnd-026', listingId: 'lst-031', confidenceLevel: 'APPROXIMATE', source: 'GPS_POINT', displayApproved: false, polygon: '24.9,85.0 26.2,84.9 26.3,86.2 25.0,86.3', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: '', verifierNote: '', approvedAt: '', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-026.pdf", approvedByAdminId: "", mismatchFlag: true, overlapListingIds: [], reviewedBy: "acc-002", reviewedAt: "2026-12-04T09:15:00.000Z" },
  { id: 'bnd-027', listingId: 'lst-032', confidenceLevel: 'FIELD_CHECKED', source: 'FIELD_GEO_TAG', displayApproved: true, polygon: '71.8,31.6 73.1,31.5 73.2,32.8 71.9,32.9', overlapFlag: false, mismatchSeverity: 'NONE', documentMapUnclear: false, verifierId: 'emp-004', verifierNote: 'Corners checked against the survey sketch.', approvedAt: '2026-12-08T06:00:00.000Z', geojsonGcsPath: "gs://bhoomipe-private/boundarygeometry/bnd-027.pdf", approvedByAdminId: "", mismatchFlag: false, overlapListingIds: [], reviewedBy: "acc-003", reviewedAt: "2026-12-11T11:40:00.000Z" },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in boundaryGeometryMeta.rules. */
export const boundaryGeometryRules: BusinessRule[] = [
  {
    id: 'bnd-unclear-map',
    type: 'guard',
    entity: 'boundaryGeometry',
    description: 'Boundary Validation FR-006',
    priority: 100,
    when: { any: [{ not: { field: 'documentMapUnclear', op: 'truthy' } }, { all: [{ field: 'confidenceLevel', op: 'in', value: ['NOT_AVAILABLE', 'APPROXIMATE'] }, { field: 'displayApproved', op: 'falsy' }] }] },
    field: 'confidenceLevel',
    message: 'An unclear document map cannot raise confidence: keep the lowest confidence, show no boundary, request a field check (FR-006)',
    tests: [
      { input: { documentMapUnclear: true, confidenceLevel: '_OTHER', displayApproved: false }, expectErrors: ['confidenceLevel'] },
      { input: { documentMapUnclear: true, confidenceLevel: 'NOT_AVAILABLE', displayApproved: false } },
    ],
  },
  {
    id: 'bnd-display-needs-confidence',
    type: 'guard',
    entity: 'boundaryGeometry',
    description: 'Boundary Validation BR-002',
    priority: 100,
    when: { any: [{ not: { field: 'displayApproved', op: 'truthy' } }, { field: 'confidenceLevel', op: 'in', value: ['SUBMITTED', 'FIELD_CHECKED', 'DOCUMENT_MATCHED'] }] },
    field: 'confidenceLevel',
    message: 'A boundary can be shown to buyers only at SUBMITTED confidence or better (BR-002)',
    tests: [
      { input: { displayApproved: true, confidenceLevel: '_OTHER' }, expectErrors: ['confidenceLevel'] },
      { input: { displayApproved: true, confidenceLevel: 'SUBMITTED' } },
    ],
  },
  {
    id: 'bnd-polygon-needed',
    type: 'guard',
    entity: 'boundaryGeometry',
    description: 'Map View EC-001',
    priority: 100,
    when: { any: [{ not: { field: 'displayApproved', op: 'truthy' } }, { field: 'polygon', op: 'notEmpty' }] },
    field: 'polygon',
    message: 'There is no polygon to show',
    tests: [
      { input: { displayApproved: true, polygon: '' }, expectErrors: ['polygon'] },
      { input: { displayApproved: true, polygon: 'x' } },
    ],
  },
  {
    id: 'bnd-verifier',
    type: 'guard',
    entity: 'boundaryGeometry',
    description: 'boundary_confidence_set event',
    priority: 100,
    when: { any: [{ not: { field: 'displayApproved', op: 'truthy' } }, { field: 'verifierId', op: 'notEmpty' }] },
    field: 'verifierId',
    message: 'Record the verifier who approved the boundary',
    tests: [
      { input: { displayApproved: true, verifierId: '' }, expectErrors: ['verifierId'] },
      { input: { displayApproved: true, verifierId: 'x' } },
    ],
  },
]

export const entity: Entity<BoundaryGeometry> = {
  name: 'boundaryGeometry',
  rows: boundaryGeometries,
  spec: boundaryGeometrySpec,
  rules: boundaryGeometryRules,
  relations: [
    { field: 'listingId', to: 'listing' },
    { field: 'verifierId', to: 'employee' },
    { field: 'reviewedBy', to: 'account' },
  ],
}
