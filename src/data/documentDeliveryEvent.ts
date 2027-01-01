/**
 * DocumentDeliveryEvent — Each time a document is delivered.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Document Access — Summary & Full-Document Request).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type DocumentDeliveryEvent = {
  id: string
  requestId: string
  documentId: string
  buyerId: string
  watermarkFilePath: string
  signedUrlExpiresAt: string
  deliveredAt: string
}

export const documentDeliveryEventSpec: EntitySpec = {
  requestId: { label: "Request", required: true },
  documentId: { label: "Document", required: true },
  buyerId: { label: "Buyer", required: true },
  watermarkFilePath: { label: "Watermark file path", required: true },
  signedUrlExpiresAt: { label: "Signed url expires at", required: true },
  deliveredAt: { label: "Delivered at", required: true },
  id: { label: 'Id', required: true },
}

export const documentDeliveryEventMeta: EntityMeta = {
  key: 'documentDeliveryEvent',
  table: 'DocumentDeliveryEvent',
  label: "Document delivery event",
  labelPlural: "Document delivery events",
  titleField: 'id',
  spec: documentDeliveryEventSpec,
  fields: [
    { key: 'requestId', input: 'ref', ref: 'documentAccessRequest' },
    { key: 'documentId', input: 'ref', ref: 'listingDocument' },
    { key: 'buyerId', input: 'ref', ref: 'account' },
    { key: 'watermarkFilePath', input: 'text' },
    { key: 'signedUrlExpiresAt', input: 'datetime', locked: true },
    { key: 'deliveredAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['document-access-summary-and-full-document-request'],
  idPrefix: 'dde',
}

export const documentDeliveryEvents: DocumentDeliveryEvent[] = [
  { id: "dde-001", requestId: "dar-001", documentId: "doc-001", buyerId: "acc-001", watermarkFilePath: "gs://bhoomipe-private/documentdeliveryevent/dde-001.pdf", signedUrlExpiresAt: "2026-11-28T05:30:00.000Z", deliveredAt: "2026-11-28T05:30:00.000Z" },
  { id: "dde-002", requestId: "dar-002", documentId: "doc-002", buyerId: "acc-002", watermarkFilePath: "gs://bhoomipe-private/documentdeliveryevent/dde-002.pdf", signedUrlExpiresAt: "2026-12-04T09:15:00.000Z", deliveredAt: "2026-12-04T09:15:00.000Z" },
  { id: "dde-003", requestId: "dar-003", documentId: "doc-003", buyerId: "acc-003", watermarkFilePath: "gs://bhoomipe-private/documentdeliveryevent/dde-003.pdf", signedUrlExpiresAt: "2026-12-11T11:40:00.000Z", deliveredAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<DocumentDeliveryEvent> = {
  name: 'documentDeliveryEvent',
  rows: documentDeliveryEvents,
  spec: documentDeliveryEventSpec,
  rules: [],
  relations: [
    { field: 'requestId', to: 'documentAccessRequest' },
    { field: 'documentId', to: 'listingDocument' },
    { field: 'buyerId', to: 'account' },
  ],
}
