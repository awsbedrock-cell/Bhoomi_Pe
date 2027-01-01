/**
 * AuditSeal — Proof that the log was not changed.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Access Control and Audit).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type AuditSeal = {
  id: string
  day: string
  rowCount: number
  sha256: string
  gcsPath: string
  createdAt: string
}

export const auditSealSpec: EntitySpec = {
  day: { label: "Day", required: true },
  rowCount: { label: "Row count", required: true, type: 'number' },
  sha256: { label: "Sha256", required: true },
  gcsPath: { label: "Gcs path", required: true },
  createdAt: { label: "Created at", required: true },
  id: { label: 'Id', required: true },
}

export const auditSealMeta: EntityMeta = {
  key: 'auditSeal',
  table: 'AuditSeal',
  label: "Audit seal",
  labelPlural: "Audit seals",
  titleField: 'id',
  spec: auditSealSpec,
  fields: [
    { key: 'day', input: 'date' },
    { key: 'rowCount', input: 'number' },
    { key: 'sha256', input: 'text' },
    { key: 'gcsPath', input: 'text', locked: true },
    { key: 'createdAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['access-control-and-audit'],
  idPrefix: 'asu',
}

export const auditSeals: AuditSeal[] = [
  { id: "asu-001", day: "2026-11-28", rowCount: 1, sha256: "Audit seal sha256 1", gcsPath: "gs://bhoomipe-private/auditseal/asu-001.pdf", createdAt: "2026-11-28T05:30:00.000Z" },
  { id: "asu-002", day: "2026-12-04", rowCount: 2, sha256: "Audit seal sha256 2", gcsPath: "gs://bhoomipe-private/auditseal/asu-002.pdf", createdAt: "2026-12-04T09:15:00.000Z" },
  { id: "asu-003", day: "2026-12-11", rowCount: 0, sha256: "Audit seal sha256 3", gcsPath: "gs://bhoomipe-private/auditseal/asu-003.pdf", createdAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<AuditSeal> = {
  name: 'auditSeal',
  rows: auditSeals,
  spec: auditSealSpec,
  rules: [],
  relations: [],
}
