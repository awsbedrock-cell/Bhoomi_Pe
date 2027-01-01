/**
 * AuditGap — A missing part of the log.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Access Control and Audit).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const AUDIT_GAP_DIRECTIONS = ['MODULE_WITHOUT_CENTRAL', 'CENTRAL_WITHOUT_MODULE', 'SENSITIVE_ACTION_UNLOGGED'] as const
export const AUDIT_GAP_STATUSES = ['OPEN', 'INVESTIGATED', 'BACKFILLED', 'ACCEPTED'] as const

export type AuditGap = {
  id: string
  day: string
  module: string
  direction: (typeof AUDIT_GAP_DIRECTIONS)[number]
  expectedCount: number
  foundCount: number
  status: (typeof AUDIT_GAP_STATUSES)[number]
  note: string
  handledBy: string
}

export const auditGapSpec: EntitySpec = {
  day: { label: "Day", required: true },
  module: { label: "Module", required: true },
  direction: { label: "Direction", required: true, enum: AUDIT_GAP_DIRECTIONS },
  expectedCount: { label: "Expected count", required: true, type: 'number' },
  foundCount: { label: "Found count", required: true, type: 'number' },
  status: { label: "Status", required: true, enum: AUDIT_GAP_STATUSES },
  note: { label: "Note" },
  handledBy: { label: "Handled by" },
  id: { label: 'Id', required: true },
}

export const auditGapMeta: EntityMeta = {
  key: 'auditGap',
  table: 'AuditGap',
  label: "Audit gap",
  labelPlural: "Audit gaps",
  titleField: 'status',
  statusField: 'status',
  spec: auditGapSpec,
  fields: [
    { key: 'day', input: 'date' },
    { key: 'module', input: 'text' },
    { key: 'direction', input: 'select', options: AUDIT_GAP_DIRECTIONS },
    { key: 'expectedCount', input: 'number' },
    { key: 'foundCount', input: 'number' },
    { key: 'status', input: 'select', options: AUDIT_GAP_STATUSES, locked: true },
    { key: 'note', input: 'textarea' },
    { key: 'handledBy', input: 'ref', ref: 'account', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['access-control-and-audit'],
  idPrefix: 'agu',
}

export const auditGaps: AuditGap[] = [
  { id: "agu-001", day: "2026-11-28", module: "Audit gap module 1", direction: "MODULE_WITHOUT_CENTRAL", expectedCount: 1, foundCount: 1, status: "OPEN", note: "Called the buyer; will visit on Saturday.", handledBy: "acc-001" },
  { id: "agu-002", day: "2026-12-04", module: "Audit gap module 2", direction: "CENTRAL_WITHOUT_MODULE", expectedCount: 2, foundCount: 2, status: "INVESTIGATED", note: "Owner confirmed boundary stones on the north side.", handledBy: "acc-002" },
  { id: "agu-003", day: "2026-12-11", module: "Audit gap module 3", direction: "SENSITIVE_ACTION_UNLOGGED", expectedCount: 0, foundCount: 0, status: "BACKFILLED", note: "Waiting for the clear scan from the seller.", handledBy: "acc-003" },
]

export const entity: Entity<AuditGap> = {
  name: 'auditGap',
  rows: auditGaps,
  spec: auditGapSpec,
  rules: [],
  relations: [
    { field: 'handledBy', to: 'account' },
  ],
}
