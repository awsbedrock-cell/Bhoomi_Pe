/**
 * RunBook — Lessons turned into steps.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Complaint Management).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const RUN_BOOK_STATUSES = ['DRAFT', 'APPROVED', 'RETIRED'] as const

export type RunBook = {
  id: string
  title: string
  situation: string
  steps: string
  sourceComplaintId: string
  status: (typeof RUN_BOOK_STATUSES)[number]
  createdBy: string
  approvedBy: string
  approvedAt: string
}

export const runBookSpec: EntitySpec = {
  title: { label: "Title", required: true },
  situation: { label: "Situation", required: true },
  steps: { label: "Steps", required: true },
  sourceComplaintId: { label: "Source complaint" },
  status: { label: "Status", required: true, enum: RUN_BOOK_STATUSES },
  createdBy: { label: "Created by", required: true },
  approvedBy: { label: "Approved by" },
  approvedAt: { label: "Approved at" },
  id: { label: 'Id', required: true },
}

export const runBookMeta: EntityMeta = {
  key: 'runBook',
  table: 'RunBook',
  label: "Run book",
  labelPlural: "Run books",
  titleField: 'title',
  statusField: 'status',
  spec: runBookSpec,
  fields: [
    { key: 'title', input: 'text' },
    { key: 'situation', input: 'textarea' },
    { key: 'steps', input: 'textarea' },
    { key: 'sourceComplaintId', input: 'ref', ref: 'complaint' },
    { key: 'status', input: 'select', options: RUN_BOOK_STATUSES, locked: true },
    { key: 'createdBy', input: 'ref', ref: 'account', locked: true },
    { key: 'approvedBy', input: 'ref', ref: 'employee', locked: true },
    { key: 'approvedAt', input: 'datetime', locked: true },
  ],
  transitions: [
    { action: 'retire', label: 'Retire', from: ['APPROVED'], to: 'RETIRED', actors: ['ADMIN', 'LEADERSHIP'], tone: 'danger', prdRef: 'Complaints TR-017' },
    { action: 'approve', label: 'Approve', from: ['DRAFT'], to: 'APPROVED', actors: ['ADMIN', 'LEADERSHIP'], guards: [{ field: 'createdBy', op: 'neqField', other: '_actorId', message: 'Someone else must approve, not the person who wrote it' }], set: { approvedBy: { field: '_actorId' }, approvedAt: { now: true } }, tone: 'primary', prdRef: 'Complaints TR-017' },
  ],
  rules: [],
  prd: ['complaint-management'],
  idPrefix: 'rbu',
}

export const runBooks: RunBook[] = [
  { id: "rbu-001", title: "Boundary check for Hullahalli plot", situation: "Run book situation 1", steps: "Run book steps 1", sourceComplaintId: "cmp-001", status: "DRAFT", createdBy: "acc-001", approvedBy: "emp-001", approvedAt: "2026-11-28T05:30:00.000Z" },
  { id: "rbu-002", title: "Document request follow-up", situation: "Run book situation 2", steps: "Run book steps 2", sourceComplaintId: "cmp-002", status: "APPROVED", createdBy: "acc-002", approvedBy: "emp-002", approvedAt: "2026-12-04T09:15:00.000Z" },
  { id: "rbu-003", title: "Monitoring visit, Jatni", situation: "Run book situation 3", steps: "Run book steps 3", sourceComplaintId: "cmp-003", status: "RETIRED", createdBy: "acc-003", approvedBy: "emp-003", approvedAt: "" },
]

export const entity: Entity<RunBook> = {
  name: 'runBook',
  rows: runBooks,
  spec: runBookSpec,
  rules: [],
  relations: [
    { field: 'sourceComplaintId', to: 'complaint' },
    { field: 'createdBy', to: 'account' },
    { field: 'approvedBy', to: 'employee' },
  ],
}
