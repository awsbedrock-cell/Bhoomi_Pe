/**
 * ReportIntake — Reports sent from the Report button.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Complaint Management).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type ReportIntake = {
  id: string
  userId: string
  listingId: string
  typeId: string
  complaintId: string
  clientRequestId: string
  reportDay: string
  createdAt: string
}

export const reportIntakeSpec: EntitySpec = {
  userId: { label: "User", required: true },
  listingId: { label: "Listing", required: true },
  typeId: { label: "Type", required: true },
  complaintId: { label: "Complaint", required: true },
  clientRequestId: { label: "Client request", required: true },
  reportDay: { label: "Report day", required: true },
  createdAt: { label: "Created at", required: true },
  id: { label: 'Id', required: true },
}

export const reportIntakeMeta: EntityMeta = {
  key: 'reportIntake',
  table: 'ReportIntake',
  label: "Report intake",
  labelPlural: "Report intakes",
  titleField: 'id',
  spec: reportIntakeSpec,
  fields: [
    { key: 'userId', input: 'ref', ref: 'account' },
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'typeId', input: 'ref', ref: 'complaintType' },
    { key: 'complaintId', input: 'ref', ref: 'complaint' },
    { key: 'clientRequestId', input: 'ref', ref: 'documentAccessRequest' },
    { key: 'reportDay', input: 'date' },
    { key: 'createdAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['complaint-management'],
  idPrefix: 'rie',
}

export const reportIntakes: ReportIntake[] = [
  { id: "rie-001", userId: "acc-001", listingId: "lst-001", typeId: "WRONG_DETAILS", complaintId: "cmp-001", clientRequestId: "dar-001", reportDay: "2026-11-28", createdAt: "2026-11-28T05:30:00.000Z" },
  { id: "rie-002", userId: "acc-002", listingId: "lst-002", typeId: "FAKE_LISTING", complaintId: "cmp-002", clientRequestId: "dar-002", reportDay: "2026-12-04", createdAt: "2026-12-04T09:15:00.000Z" },
  { id: "rie-003", userId: "acc-003", listingId: "lst-003", typeId: "OWNERSHIP_DISPUTE", complaintId: "cmp-003", clientRequestId: "dar-003", reportDay: "2026-12-11", createdAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<ReportIntake> = {
  name: 'reportIntake',
  rows: reportIntakes,
  spec: reportIntakeSpec,
  rules: [],
  relations: [
    { field: 'userId', to: 'account' },
    { field: 'listingId', to: 'listing' },
    { field: 'typeId', to: 'complaintType' },
    { field: 'complaintId', to: 'complaint' },
    { field: 'clientRequestId', to: 'documentAccessRequest' },
  ],
}
