/**
 * BrokerKycDocument — A broker's KYC document.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Broker Onboarding & Verification).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

/** TODO(real): the hub gives no values for document_type — free text until engineering fixes the enum. */
export type BrokerKycDocument = {
  id: string
  brokerId: string
  documentType: string
  storagePath: string
}

export const brokerKycDocumentSpec: EntitySpec = {
  brokerId: { label: "Broker", required: true },
  documentType: { label: "Document type", required: true },
  storagePath: { label: "Storage path", required: true },
  id: { label: 'Id', required: true },
}

export const brokerKycDocumentMeta: EntityMeta = {
  key: 'brokerKycDocument',
  table: 'BrokerKycDocument',
  label: "Broker KYC document",
  labelPlural: "Broker KYC documents",
  titleField: 'id',
  spec: brokerKycDocumentSpec,
  fields: [
    { key: 'brokerId', input: 'ref', ref: 'broker' },
    { key: 'documentType', input: 'text' },
    { key: 'storagePath', input: 'text', staffOnly: true, locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['broker-onboarding-and-verification'],
  idPrefix: 'bkd',
}

export const brokerKycDocuments: BrokerKycDocument[] = [
  { id: "bkd-001", brokerId: "brk-001", documentType: "OTHER", storagePath: "gs://bhoomipe-private/brokerkycdocument/bkd-001.pdf" },
  { id: "bkd-002", brokerId: "brk-002", documentType: "OTHER", storagePath: "gs://bhoomipe-private/brokerkycdocument/bkd-002.pdf" },
  { id: "bkd-003", brokerId: "brk-003", documentType: "OTHER", storagePath: "gs://bhoomipe-private/brokerkycdocument/bkd-003.pdf" },
]

export const entity: Entity<BrokerKycDocument> = {
  name: 'brokerKycDocument',
  rows: brokerKycDocuments,
  spec: brokerKycDocumentSpec,
  rules: [],
  relations: [
    { field: 'brokerId', to: 'broker' },
  ],
}
