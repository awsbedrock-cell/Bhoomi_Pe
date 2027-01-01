/**
 * MonitoringServiceArea — Places where monitoring is offered.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Remote Monitoring Operations).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type MonitoringServiceArea = {
  id: string
  districtId: string
  talukaId: string
  serviceable: boolean
  effectiveFrom: string
  createdBy: string
}

export const monitoringServiceAreaSpec: EntitySpec = {
  districtId: { label: "District", required: true },
  talukaId: { label: "Taluka" },
  serviceable: { label: "Serviceable" },
  effectiveFrom: { label: "Effective from", required: true },
  createdBy: { label: "Created by", required: true },
  id: { label: 'Id', required: true },
}

export const monitoringServiceAreaMeta: EntityMeta = {
  key: 'monitoringServiceArea',
  table: 'MonitoringServiceArea',
  label: "Monitoring service area",
  labelPlural: "Monitoring service areas",
  titleField: 'id',
  spec: monitoringServiceAreaSpec,
  fields: [
    { key: 'districtId', input: 'ref', ref: 'geography' },
    { key: 'talukaId', input: 'text' },
    { key: 'serviceable', input: 'checkbox' },
    { key: 'effectiveFrom', input: 'date' },
    { key: 'createdBy', input: 'ref', ref: 'account', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['remote-monitoring-operations'],
  idPrefix: 'msa',
}

export const monitoringServiceAreas: MonitoringServiceArea[] = [
  { id: "msa-001", districtId: "geo-khordha", talukaId: "", serviceable: true, effectiveFrom: "2026-11-28", createdBy: "acc-001" },
  { id: "msa-002", districtId: "geo-puri", talukaId: "", serviceable: true, effectiveFrom: "2026-12-04", createdBy: "acc-002" },
  { id: "msa-003", districtId: "geo-guntur", talukaId: "", serviceable: false, effectiveFrom: "2026-12-11", createdBy: "acc-003" },
]

export const entity: Entity<MonitoringServiceArea> = {
  name: 'monitoringServiceArea',
  rows: monitoringServiceAreas,
  spec: monitoringServiceAreaSpec,
  rules: [],
  relations: [
    { field: 'districtId', to: 'geography' },
    { field: 'createdBy', to: 'account' },
    { field: 'talukaId', to: 'geography' },
  ],
}
