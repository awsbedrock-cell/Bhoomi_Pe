/**
 * MonitoringInterest — Interest from places not served yet.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Remote Monitoring Operations).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type MonitoringInterest = {
  id: string
  userId: string
  listingId: string
  districtId: string
  talukaId: string
  createdAt: string
}

export const monitoringInterestSpec: EntitySpec = {
  userId: { label: "User", required: true },
  listingId: { label: "Listing" },
  districtId: { label: "District", required: true },
  talukaId: { label: "Taluka" },
  createdAt: { label: "Created at", required: true },
  id: { label: 'Id', required: true },
}

export const monitoringInterestMeta: EntityMeta = {
  key: 'monitoringInterest',
  table: 'MonitoringInterest',
  label: "Monitoring interest",
  labelPlural: "Monitoring interests",
  titleField: 'id',
  spec: monitoringInterestSpec,
  fields: [
    { key: 'userId', input: 'ref', ref: 'account' },
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'districtId', input: 'ref', ref: 'geography' },
    { key: 'talukaId', input: 'text' },
    { key: 'createdAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['remote-monitoring-operations'],
  idPrefix: 'mio',
}

export const monitoringInterests: MonitoringInterest[] = [
  { id: "mio-001", userId: "acc-001", listingId: "lst-001", districtId: "geo-st-od", talukaId: "", createdAt: "2026-11-28T05:30:00.000Z" },
  { id: "mio-002", userId: "acc-002", listingId: "lst-002", districtId: "geo-st-ka", talukaId: "", createdAt: "2026-12-04T09:15:00.000Z" },
  { id: "mio-003", userId: "acc-003", listingId: "lst-003", districtId: "geo-st-ap", talukaId: "", createdAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<MonitoringInterest> = {
  name: 'monitoringInterest',
  rows: monitoringInterests,
  spec: monitoringInterestSpec,
  rules: [],
  relations: [
    { field: 'userId', to: 'account' },
    { field: 'listingId', to: 'listing' },
    { field: 'districtId', to: 'geography' },
    { field: 'talukaId', to: 'geography' },
  ],
}
