/**
 * ComplaintLink — Records linked to a complaint.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Complaint Management).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const COMPLAINT_LINK_RECORD_TYPES = ['LISTING', 'PAID_SERVICE_ORDER', 'SITE_VISIT', 'ATTRIBUTION_DISPUTE', 'DOCUMENT_ACCESS_REQUEST', 'USER'] as const
export const COMPLAINT_LINK_SOURCES = ['AUTO', 'MANUAL'] as const

export type ComplaintLink = {
  id: string
  complaintId: string
  recordType: (typeof COMPLAINT_LINK_RECORD_TYPES)[number]
  recordId: string
  source: (typeof COMPLAINT_LINK_SOURCES)[number]
  linkedBy: string
  linkedAt: string
}

export const complaintLinkSpec: EntitySpec = {
  complaintId: { label: "Complaint", required: true },
  recordType: { label: "Record type", required: true, enum: COMPLAINT_LINK_RECORD_TYPES },
  recordId: { label: "Record", required: true },
  source: { label: "Source", required: true, enum: COMPLAINT_LINK_SOURCES },
  linkedBy: { label: "Linked by" },
  linkedAt: { label: "Linked at", required: true },
  id: { label: 'Id', required: true },
}

export const complaintLinkMeta: EntityMeta = {
  key: 'complaintLink',
  table: 'ComplaintLink',
  label: "Complaint link",
  labelPlural: "Complaint links",
  titleField: 'id',
  spec: complaintLinkSpec,
  fields: [
    { key: 'complaintId', input: 'ref', ref: 'complaint' },
    { key: 'recordType', input: 'select', options: COMPLAINT_LINK_RECORD_TYPES },
    { key: 'recordId', input: 'text' },
    { key: 'source', input: 'select', options: COMPLAINT_LINK_SOURCES },
    { key: 'linkedBy', input: 'ref', ref: 'employee', locked: true },
    { key: 'linkedAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['complaint-management'],
  idPrefix: 'clo',
}

export const complaintLinks: ComplaintLink[] = [
  { id: "clo-001", complaintId: "cmp-001", recordType: "LISTING", recordId: "rec-001", source: "AUTO", linkedBy: "emp-001", linkedAt: "2026-11-28T05:30:00.000Z" },
  { id: "clo-002", complaintId: "cmp-002", recordType: "PAID_SERVICE_ORDER", recordId: "rec-002", source: "MANUAL", linkedBy: "emp-002", linkedAt: "2026-12-04T09:15:00.000Z" },
  { id: "clo-003", complaintId: "cmp-003", recordType: "SITE_VISIT", recordId: "rec-003", source: "AUTO", linkedBy: "emp-003", linkedAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<ComplaintLink> = {
  name: 'complaintLink',
  rows: complaintLinks,
  spec: complaintLinkSpec,
  rules: [],
  relations: [
    { field: 'complaintId', to: 'complaint' },
    { field: 'linkedBy', to: 'employee' },
  ],
}
