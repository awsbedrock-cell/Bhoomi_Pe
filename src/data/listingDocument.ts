/** ListingDocument — owner-uploaded land documents, private by default (Document Access Control; Document Access summary). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import { TRACKED_DOCUMENT_TYPES } from './listing'

export const DOCUMENT_PERMISSIONS = ['PRIVATE', 'SUMMARY_ONLY', 'ON_REQUEST'] as const
export const DOCUMENT_REVIEW_STATUSES = ['UNDER_REVIEW', 'APPROVED', 'REJECTED'] as const
export const DOCUMENT_ACCESS_CONTROLS = ['PUBLIC_SUMMARY', 'PLATFORM_RESTRICTED'] as const
/** Buyer-facing availability labels (Document Access TR-002) and the lifecycle tone each maps to. */
export const AVAILABILITY = {
  AVAILABLE: { label: 'Available', tone: 'APPROVED' },
  UNDER_REVIEW: { label: 'Under Review', tone: 'UNDER_REVIEW' },
  RESTRICTED: { label: 'Restricted', tone: 'REJECTED' },
  NOT_AVAILABLE: { label: 'Not Available', tone: 'REJECTED' },
  NOT_YET: { label: 'Not Yet Available', tone: 'NOT_YET' },
} as const

export type ListingDocument = {
  id: string
  listingId: string
  documentType: (typeof TRACKED_DOCUMENT_TYPES)[number]
  permission: (typeof DOCUMENT_PERMISSIONS)[number]
  reviewStatus: (typeof DOCUMENT_REVIEW_STATUSES)[number]
  accessControl: (typeof DOCUMENT_ACCESS_CONTROLS)[number]
  fileName: string
  uploadedByUserId: string
  changeReason: string
  uploadedAt: string
}

export const listingDocumentSpec: EntitySpec = {
  listingId: { label: 'Listing', required: true },
  documentType: { label: 'Document type', required: true, enum: TRACKED_DOCUMENT_TYPES },
  permission: { label: 'Sharing rule', required: true, enum: DOCUMENT_PERMISSIONS },
  reviewStatus: { label: 'Review status', required: true, enum: DOCUMENT_REVIEW_STATUSES },
  accessControl: { label: 'Access control', required: true, enum: DOCUMENT_ACCESS_CONTROLS },
  fileName: { label: 'File name', required: true, pattern: /\.(pdf|jpg|jpeg|png)$/i, patternName: 'must be a PDF, JPG or PNG' },
  changeReason: { label: 'Change reason', max: 500 },
}

export const listingDocumentMeta: EntityMeta = {
  key: 'listingDocument',
  label: 'Listing document',
  labelPlural: 'Listing documents',
  titleField: 'documentType',
  statusField: 'reviewStatus',
  spec: listingDocumentSpec,
  fields: [
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'documentType', input: 'select', options: TRACKED_DOCUMENT_TYPES },
    { key: 'fileName', input: 'text' },
    { key: 'permission', input: 'select', options: DOCUMENT_PERMISSIONS, staffOnly: true },
    { key: 'accessControl', input: 'select', options: DOCUMENT_ACCESS_CONTROLS, staffOnly: true },
    { key: 'reviewStatus', input: 'readonly', locked: true },
    { key: 'uploadedByUserId', input: 'ref', ref: 'account', locked: true },
    { key: 'changeReason', input: 'textarea', staffOnly: true },
  ],
  transitions: [
    { action: 'approve', label: 'Approve document', from: ['UNDER_REVIEW', 'REJECTED'], to: 'APPROVED', actors: ['ADMIN', 'VERIFIER', 'VERIFICATION_LEAD'], effects: [
      { kind: 'create', entity: 'notification', forEach: { entity: 'notifySubscription', foreignKey: 'docId', where: [{ field: 'status', op: 'eq', value: 'ACTIVE' }] }, values: { recipientAccountId: { field: 'rel_accountId' }, title: { literal: 'A document you asked about is now available' }, body: { template: '{documentType} for this listing has been reviewed.' }, link: { template: '/listings/{listingId}' }, read: { literal: false } } },
      { kind: 'update', entity: 'notifySubscription', foreignKey: 'docId', where: [{ field: 'status', op: 'eq', value: 'ACTIVE' }], values: { status: { literal: 'SENT' } } },
    ], prdRef: 'Document Access TR-002 (UC-04 review), FR-005 notify-me' },
    { action: 'reject', label: 'Reject document', from: ['UNDER_REVIEW', 'APPROVED'], to: 'REJECTED', actors: ['ADMIN', 'VERIFIER', 'VERIFICATION_LEAD'], tone: 'danger', prdRef: 'Document Access TR-002' },
  ],
  rules: [
    { kind: 'set', id: 'doc-default-private', when: [{ field: 'permission', op: 'falsy' }], set: { permission: { literal: 'PRIVATE' } }, prdRef: 'Document Control: permission default PRIVATE, never null' },
    { kind: 'guard', id: 'doc-rule-change-reason', when: [{ field: 'permission', op: 'neq', value: 'PRIVATE' }], require: [{ field: 'changeReason', op: 'minLength', value: 10 }], message: 'Every sharing-rule change is audited and needs a reason (BR-002)', prdRef: 'Document Control BR-002' },
    { kind: 'compute', id: 'doc-availability', field: 'availabilityLabel', label: 'Availability', cases: [
      { when: [{ field: 'reviewStatus', op: 'eq', value: 'UNDER_REVIEW' }], value: { literal: AVAILABILITY.UNDER_REVIEW.label } },
      { when: [{ field: 'reviewStatus', op: 'eq', value: 'REJECTED' }], value: { literal: AVAILABILITY.NOT_AVAILABLE.label } },
      { when: [{ field: 'reviewStatus', op: 'eq', value: 'APPROVED' }, { field: 'accessControl', op: 'eq', value: 'PLATFORM_RESTRICTED' }], value: { literal: AVAILABILITY.RESTRICTED.label } },
      { when: [{ field: 'reviewStatus', op: 'eq', value: 'APPROVED' }, { field: 'accessControl', op: 'eq', value: 'PUBLIC_SUMMARY' }], value: { literal: AVAILABILITY.AVAILABLE.label } },
    ], otherwise: { literal: AVAILABILITY.NOT_YET.label }, prdRef: 'Document Access TR-002 label matrix' },
  ],
  prd: ['seller-document-control', 'buyer-document-access'],
  idPrefix: 'doc',
}

export const listingDocuments: ListingDocument[] = [
  { id: 'doc-001', listingId: 'lst-001', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_khata214.pdf', uploadedByUserId: 'acc-001', changeReason: 'Standard rule for ROR: shareable after paid request', uploadedAt: '2026-10-21T07:00:00.000Z' },
  { id: 'doc-002', listingId: 'lst-001', documentType: 'ENCUMBRANCE_CERTIFICATE', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'ec_2026.pdf', uploadedByUserId: 'acc-001', changeReason: 'Standard rule for EC: shareable after paid request', uploadedAt: '2026-10-21T07:05:00.000Z' },
  { id: 'doc-003', listingId: 'lst-001', documentType: 'MUTATION_RECORD', permission: 'SUMMARY_ONLY', reviewStatus: 'UNDER_REVIEW', accessControl: 'PUBLIC_SUMMARY', fileName: 'mutation_1187.jpg', uploadedByUserId: 'acc-001', changeReason: 'Summary only until review completes', uploadedAt: '2026-10-21T07:10:00.000Z' },
  { id: 'doc-004', listingId: 'lst-002', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_412.pdf', uploadedByUserId: 'acc-003', changeReason: 'Standard rule for ROR: shareable after paid request', uploadedAt: '2026-10-27T07:00:00.000Z' },
  { id: 'doc-005', listingId: 'lst-002', documentType: 'TITLE_DEED', permission: 'PRIVATE', reviewStatus: 'APPROVED', accessControl: 'PLATFORM_RESTRICTED', fileName: 'deed_patia.pdf', uploadedByUserId: 'acc-003', changeReason: 'Standard sharing rule for Title Deed', uploadedAt: '2026-10-27T07:05:00.000Z' },
  { id: 'doc-006', listingId: 'lst-003', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_pipili.pdf', uploadedByUserId: 'acc-004', changeReason: 'Standard rule for ROR: shareable after paid request', uploadedAt: '2026-11-11T07:00:00.000Z' },
  { id: 'doc-007', listingId: 'lst-003', documentType: 'PATTA', permission: 'SUMMARY_ONLY', reviewStatus: 'REJECTED', accessControl: 'PUBLIC_SUMMARY', fileName: 'patta_scan.jpg', uploadedByUserId: 'acc-004', changeReason: 'Scan unreadable; summary only', uploadedAt: '2026-11-11T07:05:00.000Z' },
  { id: 'doc-008', listingId: 'lst-004', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_banki.pdf', uploadedByUserId: 'acc-003', changeReason: 'Standard rule for ROR: shareable after paid request', uploadedAt: '2026-11-14T07:00:00.000Z' },
  { id: 'doc-009', listingId: 'lst-005', documentType: 'ROR', permission: 'PRIVATE', reviewStatus: 'UNDER_REVIEW', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_konark.pdf', uploadedByUserId: 'acc-004', changeReason: 'Standard sharing rule for Ror', uploadedAt: '2026-12-09T07:00:00.000Z' },
  { id: 'doc-010', listingId: 'lst-010', documentType: 'ROR', permission: 'PRIVATE', reviewStatus: 'UNDER_REVIEW', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_lst010.pdf', uploadedByUserId: 'acc-001', changeReason: 'Standard sharing rule for Ror', uploadedAt: '2026-12-12T07:00:00.000Z' },
  { id: 'doc-011', listingId: 'lst-011', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_lst-011.pdf', uploadedByUserId: 'acc-009', changeReason: 'Standard sharing rule for Ror', uploadedAt: '2026-10-18T06:00:00.000Z' },
  { id: 'doc-012', listingId: 'lst-012', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_lst-012.pdf', uploadedByUserId: 'acc-010', changeReason: 'Standard sharing rule for Ror', uploadedAt: '2026-10-20T06:00:00.000Z' },
  { id: 'doc-013', listingId: 'lst-012', documentType: 'ENCUMBRANCE_CERTIFICATE', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'encumbrance_certificate_lst-012.pdf', uploadedByUserId: 'acc-010', changeReason: 'Standard sharing rule for Encumbrance Certificate', uploadedAt: '2026-10-20T06:00:00.000Z' },
  { id: 'doc-014', listingId: 'lst-013', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_lst-013.pdf', uploadedByUserId: 'acc-011', changeReason: 'Standard sharing rule for Ror', uploadedAt: '2026-10-22T06:00:00.000Z' },
  { id: 'doc-015', listingId: 'lst-013', documentType: 'ENCUMBRANCE_CERTIFICATE', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'encumbrance_certificate_lst-013.pdf', uploadedByUserId: 'acc-011', changeReason: 'Standard sharing rule for Encumbrance Certificate', uploadedAt: '2026-10-22T06:00:00.000Z' },
  { id: 'doc-016', listingId: 'lst-013', documentType: 'MUTATION_RECORD', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'mutation_record_lst-013.pdf', uploadedByUserId: 'acc-011', changeReason: 'Standard sharing rule for Mutation Record', uploadedAt: '2026-10-22T06:00:00.000Z' },
  { id: 'doc-017', listingId: 'lst-014', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_lst-014.pdf', uploadedByUserId: 'acc-012', changeReason: 'Standard sharing rule for Ror', uploadedAt: '2026-10-24T06:00:00.000Z' },
  { id: 'doc-018', listingId: 'lst-014', documentType: 'TITLE_DEED', permission: 'PRIVATE', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'title_deed_lst-014.pdf', uploadedByUserId: 'acc-012', changeReason: 'Standard sharing rule for Title Deed', uploadedAt: '2026-10-24T06:00:00.000Z' },
  { id: 'doc-019', listingId: 'lst-014', documentType: 'SURVEY_SKETCH', permission: 'PRIVATE', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'survey_sketch_lst-014.pdf', uploadedByUserId: 'acc-012', changeReason: 'Standard sharing rule for Survey Sketch', uploadedAt: '2026-10-24T06:00:00.000Z' },
  { id: 'doc-020', listingId: 'lst-015', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_lst-015.pdf', uploadedByUserId: 'acc-013', changeReason: 'Standard sharing rule for Ror', uploadedAt: '2026-10-26T06:00:00.000Z' },
  { id: 'doc-021', listingId: 'lst-015', documentType: 'ENCUMBRANCE_CERTIFICATE', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'encumbrance_certificate_lst-015.pdf', uploadedByUserId: 'acc-013', changeReason: 'Standard sharing rule for Encumbrance Certificate', uploadedAt: '2026-10-26T06:00:00.000Z' },
  { id: 'doc-022', listingId: 'lst-015', documentType: 'KHATA', permission: 'PRIVATE', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'khata_lst-015.pdf', uploadedByUserId: 'acc-013', changeReason: 'Standard sharing rule for Khata', uploadedAt: '2026-10-26T06:00:00.000Z' },
  { id: 'doc-023', listingId: 'lst-015', documentType: 'PATTA', permission: 'PRIVATE', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'patta_lst-015.pdf', uploadedByUserId: 'acc-013', changeReason: 'Standard sharing rule for Patta', uploadedAt: '2026-10-26T06:00:00.000Z' },
  { id: 'doc-024', listingId: 'lst-016', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_lst-016.pdf', uploadedByUserId: 'acc-014', changeReason: 'Standard sharing rule for Ror', uploadedAt: '2026-10-28T06:00:00.000Z' },
  { id: 'doc-025', listingId: 'lst-017', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_lst-017.pdf', uploadedByUserId: 'acc-009', changeReason: 'Standard sharing rule for Ror', uploadedAt: '2026-10-30T06:00:00.000Z' },
  { id: 'doc-026', listingId: 'lst-017', documentType: 'ENCUMBRANCE_CERTIFICATE', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'encumbrance_certificate_lst-017.pdf', uploadedByUserId: 'acc-009', changeReason: 'Standard sharing rule for Encumbrance Certificate', uploadedAt: '2026-10-30T06:00:00.000Z' },
  { id: 'doc-027', listingId: 'lst-018', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_lst-018.pdf', uploadedByUserId: 'acc-010', changeReason: 'Standard sharing rule for Ror', uploadedAt: '2026-11-01T06:00:00.000Z' },
  { id: 'doc-028', listingId: 'lst-018', documentType: 'ENCUMBRANCE_CERTIFICATE', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'encumbrance_certificate_lst-018.pdf', uploadedByUserId: 'acc-010', changeReason: 'Standard sharing rule for Encumbrance Certificate', uploadedAt: '2026-11-01T06:00:00.000Z' },
  { id: 'doc-029', listingId: 'lst-018', documentType: 'MUTATION_RECORD', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'mutation_record_lst-018.pdf', uploadedByUserId: 'acc-010', changeReason: 'Standard sharing rule for Mutation Record', uploadedAt: '2026-11-01T06:00:00.000Z' },
  { id: 'doc-030', listingId: 'lst-019', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_lst-019.pdf', uploadedByUserId: 'acc-011', changeReason: 'Standard sharing rule for Ror', uploadedAt: '2026-11-03T06:00:00.000Z' },
  { id: 'doc-031', listingId: 'lst-019', documentType: 'TITLE_DEED', permission: 'PRIVATE', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'title_deed_lst-019.pdf', uploadedByUserId: 'acc-011', changeReason: 'Standard sharing rule for Title Deed', uploadedAt: '2026-11-03T06:00:00.000Z' },
  { id: 'doc-032', listingId: 'lst-019', documentType: 'SURVEY_SKETCH', permission: 'PRIVATE', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'survey_sketch_lst-019.pdf', uploadedByUserId: 'acc-011', changeReason: 'Standard sharing rule for Survey Sketch', uploadedAt: '2026-11-03T06:00:00.000Z' },
  { id: 'doc-033', listingId: 'lst-020', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_lst-020.pdf', uploadedByUserId: 'acc-012', changeReason: 'Standard sharing rule for Ror', uploadedAt: '2026-11-05T06:00:00.000Z' },
  { id: 'doc-034', listingId: 'lst-020', documentType: 'ENCUMBRANCE_CERTIFICATE', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'encumbrance_certificate_lst-020.pdf', uploadedByUserId: 'acc-012', changeReason: 'Standard sharing rule for Encumbrance Certificate', uploadedAt: '2026-11-05T06:00:00.000Z' },
  { id: 'doc-035', listingId: 'lst-020', documentType: 'KHATA', permission: 'PRIVATE', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'khata_lst-020.pdf', uploadedByUserId: 'acc-012', changeReason: 'Standard sharing rule for Khata', uploadedAt: '2026-11-05T06:00:00.000Z' },
  { id: 'doc-036', listingId: 'lst-020', documentType: 'PATTA', permission: 'PRIVATE', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'patta_lst-020.pdf', uploadedByUserId: 'acc-012', changeReason: 'Standard sharing rule for Patta', uploadedAt: '2026-11-05T06:00:00.000Z' },
  { id: 'doc-037', listingId: 'lst-021', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_lst-021.pdf', uploadedByUserId: 'acc-013', changeReason: 'Standard sharing rule for Ror', uploadedAt: '2026-11-07T06:00:00.000Z' },
  { id: 'doc-038', listingId: 'lst-022', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_lst-022.pdf', uploadedByUserId: 'acc-014', changeReason: 'Standard sharing rule for Ror', uploadedAt: '2026-11-09T06:00:00.000Z' },
  { id: 'doc-039', listingId: 'lst-022', documentType: 'ENCUMBRANCE_CERTIFICATE', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'encumbrance_certificate_lst-022.pdf', uploadedByUserId: 'acc-014', changeReason: 'Standard sharing rule for Encumbrance Certificate', uploadedAt: '2026-11-09T06:00:00.000Z' },
  { id: 'doc-040', listingId: 'lst-023', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_lst-023.pdf', uploadedByUserId: 'acc-009', changeReason: 'Standard sharing rule for Ror', uploadedAt: '2026-11-11T06:00:00.000Z' },
  { id: 'doc-041', listingId: 'lst-023', documentType: 'ENCUMBRANCE_CERTIFICATE', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'encumbrance_certificate_lst-023.pdf', uploadedByUserId: 'acc-009', changeReason: 'Standard sharing rule for Encumbrance Certificate', uploadedAt: '2026-11-11T06:00:00.000Z' },
  { id: 'doc-042', listingId: 'lst-023', documentType: 'MUTATION_RECORD', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'mutation_record_lst-023.pdf', uploadedByUserId: 'acc-009', changeReason: 'Standard sharing rule for Mutation Record', uploadedAt: '2026-11-11T06:00:00.000Z' },
  { id: 'doc-043', listingId: 'lst-024', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_lst-024.pdf', uploadedByUserId: 'acc-010', changeReason: 'Standard sharing rule for Ror', uploadedAt: '2026-11-13T06:00:00.000Z' },
  { id: 'doc-044', listingId: 'lst-024', documentType: 'TITLE_DEED', permission: 'PRIVATE', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'title_deed_lst-024.pdf', uploadedByUserId: 'acc-010', changeReason: 'Standard sharing rule for Title Deed', uploadedAt: '2026-11-13T06:00:00.000Z' },
  { id: 'doc-045', listingId: 'lst-024', documentType: 'SURVEY_SKETCH', permission: 'PRIVATE', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'survey_sketch_lst-024.pdf', uploadedByUserId: 'acc-010', changeReason: 'Standard sharing rule for Survey Sketch', uploadedAt: '2026-11-13T06:00:00.000Z' },
  { id: 'doc-046', listingId: 'lst-025', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_lst-025.pdf', uploadedByUserId: 'acc-011', changeReason: 'Standard sharing rule for Ror', uploadedAt: '2026-11-15T06:00:00.000Z' },
  { id: 'doc-047', listingId: 'lst-025', documentType: 'ENCUMBRANCE_CERTIFICATE', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'encumbrance_certificate_lst-025.pdf', uploadedByUserId: 'acc-011', changeReason: 'Standard sharing rule for Encumbrance Certificate', uploadedAt: '2026-11-15T06:00:00.000Z' },
  { id: 'doc-048', listingId: 'lst-025', documentType: 'KHATA', permission: 'PRIVATE', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'khata_lst-025.pdf', uploadedByUserId: 'acc-011', changeReason: 'Standard sharing rule for Khata', uploadedAt: '2026-11-15T06:00:00.000Z' },
  { id: 'doc-049', listingId: 'lst-025', documentType: 'PATTA', permission: 'PRIVATE', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'patta_lst-025.pdf', uploadedByUserId: 'acc-011', changeReason: 'Standard sharing rule for Patta', uploadedAt: '2026-11-15T06:00:00.000Z' },
  { id: 'doc-050', listingId: 'lst-026', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_lst-026.pdf', uploadedByUserId: 'acc-012', changeReason: 'Standard sharing rule for Ror', uploadedAt: '2026-11-17T06:00:00.000Z' },
  { id: 'doc-051', listingId: 'lst-027', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_lst-027.pdf', uploadedByUserId: 'acc-013', changeReason: 'Standard sharing rule for Ror', uploadedAt: '2026-11-19T06:00:00.000Z' },
  { id: 'doc-052', listingId: 'lst-027', documentType: 'ENCUMBRANCE_CERTIFICATE', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'encumbrance_certificate_lst-027.pdf', uploadedByUserId: 'acc-013', changeReason: 'Standard sharing rule for Encumbrance Certificate', uploadedAt: '2026-11-19T06:00:00.000Z' },
  { id: 'doc-053', listingId: 'lst-028', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_lst-028.pdf', uploadedByUserId: 'acc-014', changeReason: 'Standard sharing rule for Ror', uploadedAt: '2026-11-21T06:00:00.000Z' },
  { id: 'doc-054', listingId: 'lst-028', documentType: 'ENCUMBRANCE_CERTIFICATE', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'encumbrance_certificate_lst-028.pdf', uploadedByUserId: 'acc-014', changeReason: 'Standard sharing rule for Encumbrance Certificate', uploadedAt: '2026-11-21T06:00:00.000Z' },
  { id: 'doc-055', listingId: 'lst-028', documentType: 'MUTATION_RECORD', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'mutation_record_lst-028.pdf', uploadedByUserId: 'acc-014', changeReason: 'Standard sharing rule for Mutation Record', uploadedAt: '2026-11-21T06:00:00.000Z' },
  { id: 'doc-056', listingId: 'lst-029', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'UNDER_REVIEW', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_lst-029.pdf', uploadedByUserId: 'acc-009', changeReason: 'Standard sharing rule for Ror', uploadedAt: '2026-11-23T06:00:00.000Z' },
  { id: 'doc-057', listingId: 'lst-029', documentType: 'TITLE_DEED', permission: 'PRIVATE', reviewStatus: 'UNDER_REVIEW', accessControl: 'PUBLIC_SUMMARY', fileName: 'title_deed_lst-029.pdf', uploadedByUserId: 'acc-009', changeReason: 'Standard sharing rule for Title Deed', uploadedAt: '2026-11-23T06:00:00.000Z' },
  { id: 'doc-058', listingId: 'lst-029', documentType: 'SURVEY_SKETCH', permission: 'PRIVATE', reviewStatus: 'UNDER_REVIEW', accessControl: 'PUBLIC_SUMMARY', fileName: 'survey_sketch_lst-029.pdf', uploadedByUserId: 'acc-009', changeReason: 'Standard sharing rule for Survey Sketch', uploadedAt: '2026-11-23T06:00:00.000Z' },
  { id: 'doc-059', listingId: 'lst-030', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'UNDER_REVIEW', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_lst-030.pdf', uploadedByUserId: 'acc-010', changeReason: 'Standard sharing rule for Ror', uploadedAt: '2026-11-25T06:00:00.000Z' },
  { id: 'doc-060', listingId: 'lst-030', documentType: 'ENCUMBRANCE_CERTIFICATE', permission: 'ON_REQUEST', reviewStatus: 'UNDER_REVIEW', accessControl: 'PUBLIC_SUMMARY', fileName: 'encumbrance_certificate_lst-030.pdf', uploadedByUserId: 'acc-010', changeReason: 'Standard sharing rule for Encumbrance Certificate', uploadedAt: '2026-11-25T06:00:00.000Z' },
  { id: 'doc-061', listingId: 'lst-030', documentType: 'KHATA', permission: 'PRIVATE', reviewStatus: 'UNDER_REVIEW', accessControl: 'PUBLIC_SUMMARY', fileName: 'khata_lst-030.pdf', uploadedByUserId: 'acc-010', changeReason: 'Standard sharing rule for Khata', uploadedAt: '2026-11-25T06:00:00.000Z' },
  { id: 'doc-062', listingId: 'lst-030', documentType: 'PATTA', permission: 'PRIVATE', reviewStatus: 'UNDER_REVIEW', accessControl: 'PUBLIC_SUMMARY', fileName: 'patta_lst-030.pdf', uploadedByUserId: 'acc-010', changeReason: 'Standard sharing rule for Patta', uploadedAt: '2026-11-25T06:00:00.000Z' },
  { id: 'doc-063', listingId: 'lst-031', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'UNDER_REVIEW', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_lst-031.pdf', uploadedByUserId: 'acc-011', changeReason: 'Standard sharing rule for Ror', uploadedAt: '2026-11-27T06:00:00.000Z' },
  { id: 'doc-064', listingId: 'lst-032', documentType: 'ROR', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'ror_lst-032.pdf', uploadedByUserId: 'acc-012', changeReason: 'Standard sharing rule for Ror', uploadedAt: '2026-11-29T06:00:00.000Z' },
  { id: 'doc-065', listingId: 'lst-032', documentType: 'ENCUMBRANCE_CERTIFICATE', permission: 'ON_REQUEST', reviewStatus: 'APPROVED', accessControl: 'PUBLIC_SUMMARY', fileName: 'encumbrance_certificate_lst-032.pdf', uploadedByUserId: 'acc-012', changeReason: 'Standard sharing rule for Encumbrance Certificate', uploadedAt: '2026-11-29T06:00:00.000Z' },
]
