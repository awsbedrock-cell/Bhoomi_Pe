/**
 * ComplaintNote — Staff notes on a complaint.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Complaint Management).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type ComplaintNote = {
  id: string
  complaintId: string
  body: string
  authorId: string
  createdAt: string
}

export const complaintNoteSpec: EntitySpec = {
  complaintId: { label: "Complaint", required: true },
  body: { label: "Body", required: true },
  authorId: { label: "Author" },
  createdAt: { label: "Created at", required: true },
  id: { label: 'Id', required: true },
}

export const complaintNoteMeta: EntityMeta = {
  key: 'complaintNote',
  table: 'ComplaintNote',
  label: "Complaint note",
  labelPlural: "Complaint notes",
  titleField: 'id',
  spec: complaintNoteSpec,
  fields: [
    { key: 'complaintId', input: 'ref', ref: 'complaint' },
    { key: 'body', input: 'textarea', staffOnly: true },
    { key: 'authorId', input: 'text' },
    { key: 'createdAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['complaint-management'],
  idPrefix: 'cno',
}

export const complaintNotes: ComplaintNote[] = [
  { id: "cno-001", complaintId: "cmp-001", body: "Complaint note body 1", authorId: "", createdAt: "2026-11-28T05:30:00.000Z" },
  { id: "cno-002", complaintId: "cmp-002", body: "Complaint note body 2", authorId: "", createdAt: "2026-12-04T09:15:00.000Z" },
  { id: "cno-003", complaintId: "cmp-003", body: "Complaint note body 3", authorId: "", createdAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<ComplaintNote> = {
  name: 'complaintNote',
  rows: complaintNotes,
  spec: complaintNoteSpec,
  rules: [],
  relations: [
    { field: 'complaintId', to: 'complaint' },
    { field: 'authorId', to: 'employee' },
  ],
}
