/**
 * MoreInfoResponse — The seller's answer to that request.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Listing Verification Status Tracking).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type MoreInfoResponse = {
  id: string
  requestId: string
  sellerId: string
  uploadedDocumentIds: string
  editedFields: string
  submittedAt: string
}

export const moreInfoResponseSpec: EntitySpec = {
  requestId: { label: "Request", required: true },
  sellerId: { label: "Seller", required: true },
  uploadedDocumentIds: { label: "Uploaded documents" },
  editedFields: { label: "Edited fields" },
  submittedAt: { label: "Submitted at", required: true },
  id: { label: 'Id', required: true },
}

export const moreInfoResponseMeta: EntityMeta = {
  key: 'moreInfoResponse',
  table: 'MoreInfoResponse',
  label: "More info response",
  labelPlural: "More info responses",
  titleField: 'id',
  spec: moreInfoResponseSpec,
  fields: [
    { key: 'requestId', input: 'ref', ref: 'moreInfoRequest' },
    { key: 'sellerId', input: 'ref', ref: 'seller' },
    { key: 'uploadedDocumentIds', input: 'readonly', locked: true },
    { key: 'editedFields', input: 'readonly', locked: true },
    { key: 'submittedAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['listing-verification-status-tracking'],
  idPrefix: 'mir2',
}

export const moreInfoResponses: MoreInfoResponse[] = [
  { id: "mir2-001", requestId: "mir-001", sellerId: "sel-001", uploadedDocumentIds: "[]", editedFields: "[]", submittedAt: "2026-11-28T05:30:00.000Z" },
  { id: "mir2-002", requestId: "mir-001", sellerId: "sel-002", uploadedDocumentIds: "[]", editedFields: "[]", submittedAt: "2026-12-04T09:15:00.000Z" },
  { id: "mir2-003", requestId: "mir-001", sellerId: "sel-003", uploadedDocumentIds: "[]", editedFields: "[]", submittedAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<MoreInfoResponse> = {
  name: 'moreInfoResponse',
  rows: moreInfoResponses,
  spec: moreInfoResponseSpec,
  rules: [],
  relations: [
    { field: 'requestId', to: 'moreInfoRequest' },
    { field: 'sellerId', to: 'seller' },
  ],
}
