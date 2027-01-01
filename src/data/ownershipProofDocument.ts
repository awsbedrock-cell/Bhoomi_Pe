/**
 * OwnershipProofDocument — Proof that the customer owns the land.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Remote Monitoring Operations).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const OWNERSHIP_PROOF_DOCUMENT_DOC_TYPES = ['SALE_DEED', 'MUTATION_RECORD', 'OTHER'] as const

export type OwnershipProofDocument = {
  id: string
  subscriptionId: string
  docType: (typeof OWNERSHIP_PROOF_DOCUMENT_DOC_TYPES)[number]
  gcsPath: string
  sha256: string
  uploadedBy: string
  uploadedAt: string
}

export const ownershipProofDocumentSpec: EntitySpec = {
  subscriptionId: { label: "Subscription", required: true },
  docType: { label: "Doc type", required: true, enum: OWNERSHIP_PROOF_DOCUMENT_DOC_TYPES },
  gcsPath: { label: "Gcs path", required: true },
  sha256: { label: "Sha256", required: true },
  uploadedBy: { label: "Uploaded by", required: true },
  uploadedAt: { label: "Uploaded at", required: true },
  id: { label: 'Id', required: true },
}

export const ownershipProofDocumentMeta: EntityMeta = {
  key: 'ownershipProofDocument',
  table: 'OwnershipProofDocument',
  label: "Ownership proof document",
  labelPlural: "Ownership proof documents",
  titleField: 'id',
  spec: ownershipProofDocumentSpec,
  fields: [
    { key: 'subscriptionId', input: 'ref', ref: 'monitoringSubscription' },
    { key: 'docType', input: 'select', options: OWNERSHIP_PROOF_DOCUMENT_DOC_TYPES },
    { key: 'gcsPath', input: 'text', locked: true },
    { key: 'sha256', input: 'text' },
    { key: 'uploadedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'uploadedAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['remote-monitoring-operations'],
  idPrefix: 'opd',
}

export const ownershipProofDocuments: OwnershipProofDocument[] = [
  { id: "opd-001", subscriptionId: "mon-001", docType: "SALE_DEED", gcsPath: "gs://bhoomipe-private/ownershipproofdocument/opd-001.pdf", sha256: "Ownership proof document sha256 1", uploadedBy: "acc-001", uploadedAt: "2026-11-28T05:30:00.000Z" },
  { id: "opd-002", subscriptionId: "mon-002", docType: "MUTATION_RECORD", gcsPath: "gs://bhoomipe-private/ownershipproofdocument/opd-002.pdf", sha256: "Ownership proof document sha256 2", uploadedBy: "acc-002", uploadedAt: "2026-12-04T09:15:00.000Z" },
  { id: "opd-003", subscriptionId: "mon-003", docType: "OTHER", gcsPath: "gs://bhoomipe-private/ownershipproofdocument/opd-003.pdf", sha256: "Ownership proof document sha256 3", uploadedBy: "acc-003", uploadedAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<OwnershipProofDocument> = {
  name: 'ownershipProofDocument',
  rows: ownershipProofDocuments,
  spec: ownershipProofDocumentSpec,
  rules: [],
  relations: [
    { field: 'subscriptionId', to: 'monitoringSubscription' },
    { field: 'uploadedBy', to: 'account' },
  ],
}
