/**
 * PartnerContact — People at a partner.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Closed Partner Panel).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type PartnerContact = {
  id: string
  partnerId: string
  name: string
  emailEncrypted: string
  phoneEncrypted: string
  isHandoffContact: boolean
  active: boolean
}

export const partnerContactSpec: EntitySpec = {
  partnerId: { label: "Partner", required: true },
  name: { label: "Name", required: true },
  emailEncrypted: { label: "Email encrypted" },
  phoneEncrypted: { label: "Phone encrypted" },
  isHandoffContact: { label: "Is handoff contact" },
  active: { label: "Active" },
  id: { label: 'Id', required: true },
}

export const partnerContactMeta: EntityMeta = {
  key: 'partnerContact',
  table: 'PartnerContact',
  label: "Partner contact",
  labelPlural: "Partner contacts",
  titleField: 'name',
  spec: partnerContactSpec,
  fields: [
    { key: 'partnerId', input: 'ref', ref: 'partner' },
    { key: 'name', input: 'text' },
    { key: 'emailEncrypted', input: 'readonly', locked: true },
    { key: 'phoneEncrypted', input: 'readonly', locked: true },
    { key: 'isHandoffContact', input: 'checkbox' },
    { key: 'active', input: 'checkbox' },
  ],
  transitions: [],
  rules: [],
  prd: ['closed-partner-panel'],
  idPrefix: 'pca',
}

export const partnerContacts: PartnerContact[] = [
  { id: "pca-001", partnerId: "ptn-001", name: "Bhubaneswar team", emailEncrypted: "••••@gmail.com", phoneEncrypted: "••••@gmail.com", isHandoffContact: false, active: false },
  { id: "pca-002", partnerId: "ptn-002", name: "Mysuru field desk", emailEncrypted: "••••@bhoomipe.in", phoneEncrypted: "••••@bhoomipe.in", isHandoffContact: true, active: false },
  { id: "pca-003", partnerId: "ptn-003", name: "Guntur support", emailEncrypted: "••••3210", phoneEncrypted: "••••3210", isHandoffContact: false, active: false },
]

export const entity: Entity<PartnerContact> = {
  name: 'partnerContact',
  rows: partnerContacts,
  spec: partnerContactSpec,
  rules: [],
  relations: [
    { field: 'partnerId', to: 'partner' },
  ],
}
