/**
 * AuditExport — An export of the log.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Access Control and Audit).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type AuditExport = {
  id: string
  requestedBy: string
  filter: string
  reason: string
  rowCount: number
  gcsPath: string
  createdAt: string
}

export const auditExportSpec: EntitySpec = {
  requestedBy: { label: "Requested by", required: true },
  filter: { label: "Filter" },
  reason: { label: "Reason", required: true, min: 20 },
  rowCount: { label: "Row count", required: true, type: 'number' },
  gcsPath: { label: "Gcs path", required: true },
  createdAt: { label: "Created at", required: true },
  id: { label: 'Id', required: true },
}

export const auditExportMeta: EntityMeta = {
  key: 'auditExport',
  table: 'AuditExport',
  label: "Audit export",
  labelPlural: "Audit exports",
  titleField: 'id',
  spec: auditExportSpec,
  fields: [
    { key: 'requestedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'filter', input: 'readonly', locked: true },
    { key: 'reason', input: 'textarea' },
    { key: 'rowCount', input: 'number' },
    { key: 'gcsPath', input: 'text', locked: true },
    { key: 'createdAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['access-control-and-audit'],
  idPrefix: 'aeu',
}

export const auditExports: AuditExport[] = [
  { id: "aeu-001", requestedBy: "acc-001", filter: "{}", reason: "Checked against the ROR and seller documents.", rowCount: 1, gcsPath: "gs://bhoomipe-private/auditexport/aeu-001.pdf", createdAt: "2026-11-28T05:30:00.000Z" },
  { id: "aeu-002", requestedBy: "acc-002", filter: "{}", reason: "Duplicate of an earlier entry; merged.", rowCount: 2, gcsPath: "gs://bhoomipe-private/auditexport/aeu-002.pdf", createdAt: "2026-12-04T09:15:00.000Z" },
  { id: "aeu-003", requestedBy: "acc-003", filter: "{}", reason: "Customer asked by phone; recorded by support.", rowCount: 0, gcsPath: "gs://bhoomipe-private/auditexport/aeu-003.pdf", createdAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<AuditExport> = {
  name: 'auditExport',
  rows: auditExports,
  spec: auditExportSpec,
  rules: [],
  relations: [
    { field: 'requestedBy', to: 'account' },
  ],
}
