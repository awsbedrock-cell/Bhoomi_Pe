/**
 * ComplaintContact — Contact made with the complainant.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Complaint Management).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const COMPLAINT_CONTACT_KINDS = ['UPDATE', 'OUTCOME', 'ATTEMPT_FAILED'] as const
export const COMPLAINT_CONTACT_CHANNELS = ['APP', 'PHONE', 'WHATSAPP', 'OTHER'] as const

export type ComplaintContact = {
  id: string
  complaintId: string
  partyId: string
  kind: (typeof COMPLAINT_CONTACT_KINDS)[number]
  channel: (typeof COMPLAINT_CONTACT_CHANNELS)[number]
  templateId: string
  note: string
  byUserId: string
  createdAt: string
}

export const complaintContactSpec: EntitySpec = {
  complaintId: { label: "Complaint", required: true },
  partyId: { label: "Party", required: true },
  kind: { label: "Kind", required: true, enum: COMPLAINT_CONTACT_KINDS },
  channel: { label: "Channel", required: true, enum: COMPLAINT_CONTACT_CHANNELS },
  templateId: { label: "Template" },
  note: { label: "Note" },
  byUserId: { label: "By user", required: true },
  createdAt: { label: "Created at", required: true },
  id: { label: 'Id', required: true },
}

export const complaintContactMeta: EntityMeta = {
  key: 'complaintContact',
  table: 'ComplaintContact',
  label: "Complaint contact",
  labelPlural: "Complaint contacts",
  titleField: 'id',
  spec: complaintContactSpec,
  fields: [
    { key: 'complaintId', input: 'ref', ref: 'complaint' },
    { key: 'partyId', input: 'ref', ref: 'complaintParty' },
    { key: 'kind', input: 'select', options: COMPLAINT_CONTACT_KINDS },
    { key: 'channel', input: 'select', options: COMPLAINT_CONTACT_CHANNELS },
    { key: 'templateId', input: 'ref', ref: 'outcomeTemplate' },
    { key: 'note', input: 'textarea', staffOnly: true },
    { key: 'byUserId', input: 'ref', ref: 'account' },
    { key: 'createdAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['complaint-management'],
  idPrefix: 'cco',
}

export const complaintContacts: ComplaintContact[] = [
  { id: "cco-001", complaintId: "cmp-001", partyId: "cpo-001", kind: "UPDATE", channel: "APP", templateId: "otu-001", note: "Called the buyer; will visit on Saturday.", byUserId: "acc-001", createdAt: "2026-11-28T05:30:00.000Z" },
  { id: "cco-002", complaintId: "cmp-002", partyId: "cpo-002", kind: "OUTCOME", channel: "PHONE", templateId: "otu-002", note: "Owner confirmed boundary stones on the north side.", byUserId: "acc-002", createdAt: "2026-12-04T09:15:00.000Z" },
  { id: "cco-003", complaintId: "cmp-003", partyId: "cpo-003", kind: "ATTEMPT_FAILED", channel: "WHATSAPP", templateId: "otu-003", note: "Waiting for the clear scan from the seller.", byUserId: "acc-003", createdAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<ComplaintContact> = {
  name: 'complaintContact',
  rows: complaintContacts,
  spec: complaintContactSpec,
  rules: [],
  relations: [
    { field: 'complaintId', to: 'complaint' },
    { field: 'partyId', to: 'complaintParty' },
    { field: 'templateId', to: 'outcomeTemplate' },
    { field: 'byUserId', to: 'account' },
  ],
}
