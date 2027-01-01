/**
 * GateCheckOverride — An Admin going ahead despite a failed check.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Booking-to-Registration Milestone Tracker).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const GATE_CHECK_OVERRIDE_GATES = ['DOCUMENT', 'DISPUTE', 'VISIT', 'PAYMENT'] as const

export type GateCheckOverride = {
  id: string
  gateCheckId: string
  gate: (typeof GATE_CHECK_OVERRIDE_GATES)[number]
  adminId: string
  reason: string
  createdAt: string
}

export const gateCheckOverrideSpec: EntitySpec = {
  gateCheckId: { label: "Gate check", required: true },
  gate: { label: "Gate", required: true, enum: GATE_CHECK_OVERRIDE_GATES },
  adminId: { label: "Admin", required: true },
  reason: { label: "Reason", required: true, min: 20 },
  createdAt: { label: "Created at", required: true },
  id: { label: 'Id', required: true },
}

export const gateCheckOverrideMeta: EntityMeta = {
  key: 'gateCheckOverride',
  table: 'GateCheckOverride',
  label: "Gate check override",
  labelPlural: "Gate check overrides",
  titleField: 'id',
  spec: gateCheckOverrideSpec,
  fields: [
    { key: 'gateCheckId', input: 'text' },
    { key: 'gate', input: 'select', options: GATE_CHECK_OVERRIDE_GATES },
    { key: 'adminId', input: 'text' },
    { key: 'reason', input: 'textarea' },
    { key: 'createdAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['booking-to-registration-milestone-tracker'],
  idPrefix: 'gco',
}

export const gateCheckOverrides: GateCheckOverride[] = [
  { id: "gco-001", gateCheckId: "mgc-001", gate: "DOCUMENT", adminId: "emp-001", reason: "Checked against the ROR and seller documents.", createdAt: "2026-11-28T05:30:00.000Z" },
  { id: "gco-002", gateCheckId: "mgc-002", gate: "DISPUTE", adminId: "emp-002", reason: "Duplicate of an earlier entry; merged.", createdAt: "2026-12-04T09:15:00.000Z" },
  { id: "gco-003", gateCheckId: "mgc-003", gate: "VISIT", adminId: "emp-003", reason: "Customer asked by phone; recorded by support.", createdAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<GateCheckOverride> = {
  name: 'gateCheckOverride',
  rows: gateCheckOverrides,
  spec: gateCheckOverrideSpec,
  rules: [],
  relations: [
    { field: 'gateCheckId', to: 'milestoneGateCheck' },
    { field: 'adminId', to: 'employee' },
  ],
}
