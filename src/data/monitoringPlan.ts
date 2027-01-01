/**
 * MonitoringPlan — The monitoring plans on offer.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Remote Monitoring Operations).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const MONITORING_PLAN_STATUSES = ['DRAFT', 'APPROVED', 'RETIRED'] as const

export type MonitoringPlan = {
  id: string
  planKey: string
  version: number
  name: string
  visitIntervalDays: number
  termDays: number
  scopeAndLimitations: string
  routineMinPhotos: number
  packageKey: string
  status: (typeof MONITORING_PLAN_STATUSES)[number]
  createdBy: string
  approvedBy: string
  approvedAt: string
  draftedBy: string
}

export const monitoringPlanSpec: EntitySpec = {
  planKey: { label: "Plan key", required: true },
  version: { label: "Version", required: true, type: 'number' },
  name: { label: "Name", required: true },
  visitIntervalDays: { label: "Visit interval days", required: true, type: 'number' },
  termDays: { label: "Term days", required: true, type: 'number' },
  scopeAndLimitations: { label: "Scope and limitations", required: true },
  routineMinPhotos: { label: "Routine min photos", required: true, type: 'number' },
  packageKey: { label: "Package key" },
  status: { label: "Status", required: true, enum: MONITORING_PLAN_STATUSES },
  createdBy: { label: "Created by", required: true },
  approvedBy: { label: "Approved by" },
  approvedAt: { label: "Approved at" },
  id: { label: 'Id', required: true },
  draftedBy: { label: 'Drafted by' },
}

export const monitoringPlanMeta: EntityMeta = {
  key: 'monitoringPlan',
  table: 'MonitoringPlan',
  label: "Monitoring plan",
  labelPlural: "Monitoring plans",
  titleField: 'name',
  statusField: 'status',
  spec: monitoringPlanSpec,
  fields: [
    { key: 'planKey', input: 'text' },
    { key: 'version', input: 'number' },
    { key: 'name', input: 'text' },
    { key: 'visitIntervalDays', input: 'number' },
    { key: 'termDays', input: 'number' },
    { key: 'scopeAndLimitations', input: 'textarea' },
    { key: 'routineMinPhotos', input: 'number' },
    { key: 'packageKey', input: 'text' },
    { key: 'status', input: 'select', options: MONITORING_PLAN_STATUSES, locked: true },
    { key: 'createdBy', input: 'ref', ref: 'account', locked: true },
    { key: 'approvedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'approvedAt', input: 'datetime', locked: true },
    { key: 'draftedBy', input: 'ref', ref: 'employee', locked: true },
  ],
  transitions: [
    { action: 'retire', label: 'Retire', from: ['APPROVED'], to: 'RETIRED', actors: ['ADMIN'], tone: 'danger', prdRef: 'Monitoring TR-005' },
    { action: 'approve', label: 'Approve', from: ['DRAFT'], to: 'APPROVED', actors: ['ADMIN'], guards: [{ field: 'draftedBy', op: 'neqField', other: '_actorId', message: 'Someone else must approve, not the person who wrote it' }], set: { approvedBy: { field: '_actorId' }, approvedAt: { now: true } }, tone: 'primary', prdRef: 'Monitoring TR-005' },
  ],
  rules: [],
  prd: ['remote-monitoring-operations'],
  idPrefix: 'mpo',
}

export const monitoringPlans: MonitoringPlan[] = [
  { id: "mpo-001", planKey: "monthly_field", version: 1, name: "Monthly field monitoring", visitIntervalDays: 30, termDays: 365, scopeAndLimitations: "One visit a month with photos and a boundary walk. It is not a legal opinion, a survey or a guard service.", routineMinPhotos: 6, packageKey: "servicepackage_2", status: "DRAFT", createdBy: "acc-001", approvedBy: "acc-001", approvedAt: "2026-11-28T05:30:00.000Z", draftedBy: 'emp-001' },
  { id: "mpo-002", planKey: "quarterly_field", version: 1, name: "Quarterly field monitoring", visitIntervalDays: 90, termDays: 365, scopeAndLimitations: "A visit every three months with photos and a boundary walk. It is not a legal opinion, a survey or a guard service.", routineMinPhotos: 4, packageKey: "servicepackage_2", status: "APPROVED", createdBy: "acc-002", approvedBy: "acc-002", approvedAt: "2026-12-04T09:15:00.000Z", draftedBy: 'emp-001' },
  { id: "mpo-003", planKey: "half_yearly_field", version: 1, name: "Half-yearly field monitoring (old)", visitIntervalDays: 180, termDays: 365, scopeAndLimitations: "A visit every six months with photos. No longer offered.", routineMinPhotos: 4, packageKey: "servicepackage_2", status: "RETIRED", createdBy: "acc-003", approvedBy: "acc-003", approvedAt: "", draftedBy: 'emp-001' },
]

export const entity: Entity<MonitoringPlan> = {
  name: 'monitoringPlan',
  rows: monitoringPlans,
  spec: monitoringPlanSpec,
  rules: [],
  relations: [
    { field: 'createdBy', to: 'account' },
    { field: 'approvedBy', to: 'account' },
    { field: 'draftedBy', to: 'employee' },
  ],
}
