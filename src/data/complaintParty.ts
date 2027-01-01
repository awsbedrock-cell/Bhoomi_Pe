/**
 * ComplaintParty — People involved in a complaint.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Complaint Management).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const COMPLAINT_PARTY_ROLES = ['COMPLAINANT', 'RESPONDENT'] as const
export const COMPLAINT_PARTY_CONDUCT_FLAGS = ['NONE', 'ABUSIVE'] as const
export const COMPLAINT_PARTY_COMMUNICATION_STATUSES = ['NOT_DUE', 'PENDING', 'SENT', 'UNREACHABLE'] as const

export type ComplaintParty = {
  id: string
  complaintId: string
  role: (typeof COMPLAINT_PARTY_ROLES)[number]
  userId: string
  contactName: string
  contactMobileHash: string
  contactMobileDisplay: string
  isListingParty: boolean
  conductFlag: (typeof COMPLAINT_PARTY_CONDUCT_FLAGS)[number]
  conductNote: string
  communicationStatus: (typeof COMPLAINT_PARTY_COMMUNICATION_STATUSES)[number]
  outcomeCommunicatedAt: string
  createdAt: string
}

export const complaintPartySpec: EntitySpec = {
  complaintId: { label: "Complaint", required: true },
  role: { label: "Role", required: true, enum: COMPLAINT_PARTY_ROLES },
  userId: { label: "User" },
  contactName: { label: "Contact name" },
  contactMobileHash: { label: "Contact mobile hash" },
  contactMobileDisplay: { label: "Contact mobile display" },
  isListingParty: { label: "Is listing party" },
  conductFlag: { label: "Conduct flag", required: true, enum: COMPLAINT_PARTY_CONDUCT_FLAGS },
  conductNote: { label: "Conduct note" },
  communicationStatus: { label: "Communication status", required: true, enum: COMPLAINT_PARTY_COMMUNICATION_STATUSES },
  outcomeCommunicatedAt: { label: "Outcome communicated at" },
  createdAt: { label: "Created at", required: true },
  id: { label: 'Id', required: true },
}

export const complaintPartyMeta: EntityMeta = {
  key: 'complaintParty',
  table: 'ComplaintParty',
  label: "Complaint party",
  labelPlural: "Complaint parties",
  titleField: 'id',
  spec: complaintPartySpec,
  fields: [
    { key: 'complaintId', input: 'ref', ref: 'complaint' },
    { key: 'role', input: 'select', options: COMPLAINT_PARTY_ROLES },
    { key: 'userId', input: 'ref', ref: 'account' },
    { key: 'contactName', input: 'text' },
    { key: 'contactMobileHash', input: 'text', locked: true },
    { key: 'contactMobileDisplay', input: 'text' },
    { key: 'isListingParty', input: 'checkbox' },
    { key: 'conductFlag', input: 'select', options: COMPLAINT_PARTY_CONDUCT_FLAGS },
    { key: 'conductNote', input: 'textarea', staffOnly: true },
    { key: 'communicationStatus', input: 'select', options: COMPLAINT_PARTY_COMMUNICATION_STATUSES },
    { key: 'outcomeCommunicatedAt', input: 'datetime', locked: true },
    { key: 'createdAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['complaint-management'],
  idPrefix: 'cpo',
}

export const complaintParties: ComplaintParty[] = [
  { id: "cpo-001", complaintId: "cmp-001", role: "COMPLAINANT", userId: "acc-001", contactName: "Bhubaneswar team", contactMobileHash: "a3f9c2e1", contactMobileDisplay: "•••••• 3210", isListingParty: false, conductFlag: "NONE", conductNote: "Called the buyer; will visit on Saturday.", communicationStatus: "NOT_DUE", outcomeCommunicatedAt: "2026-11-28T05:30:00.000Z", createdAt: "2026-11-28T05:30:00.000Z" },
  { id: "cpo-002", complaintId: "cmp-002", role: "RESPONDENT", userId: "acc-002", contactName: "Mysuru field desk", contactMobileHash: "7bd04e9a", contactMobileDisplay: "•••••• 7781", isListingParty: true, conductFlag: "ABUSIVE", conductNote: "Owner confirmed boundary stones on the north side.", communicationStatus: "PENDING", outcomeCommunicatedAt: "2026-12-04T09:15:00.000Z", createdAt: "2026-12-04T09:15:00.000Z" },
  { id: "cpo-003", complaintId: "cmp-003", role: "COMPLAINANT", userId: "acc-003", contactName: "Guntur support", contactMobileHash: "c51e88f0", contactMobileDisplay: "•••••• 0492", isListingParty: false, conductFlag: "NONE", conductNote: "Waiting for the clear scan from the seller.", communicationStatus: "SENT", outcomeCommunicatedAt: "", createdAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<ComplaintParty> = {
  name: 'complaintParty',
  rows: complaintParties,
  spec: complaintPartySpec,
  rules: [],
  relations: [
    { field: 'complaintId', to: 'complaint' },
    { field: 'userId', to: 'account' },
  ],
}
