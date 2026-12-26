/**
 * ComplaintType — The kinds of complaint.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Complaint Management).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

export const COMPLAINT_TYPE_DEFAULT_PRIORITYS = ['CRITICAL', 'HIGH', 'NORMAL'] as const
export const COMPLAINT_TYPE_ROUTES = ['GENERAL', 'PAYMENT', 'ATTRIBUTION_DISPUTE', 'LISTING_TRUST'] as const

/** TODO(real): the hub gives no values for needs_link_type — free text until engineering fixes the enum. */
export type ComplaintType = {
  id: string
  typeKey: string
  label: string
  defaultPriority: (typeof COMPLAINT_TYPE_DEFAULT_PRIORITYS)[number]
  route: (typeof COMPLAINT_TYPE_ROUTES)[number]
  reporterSelectable: boolean
  triggersHoldReview: boolean
  needsLinkType: string
  active: boolean
}

export const complaintTypeSpec: EntitySpec = {
  typeKey: { label: "Type key", required: true },
  label: { label: "Label", required: true },
  defaultPriority: { label: "Default priority", required: true, enum: COMPLAINT_TYPE_DEFAULT_PRIORITYS },
  route: { label: "Route", required: true, enum: COMPLAINT_TYPE_ROUTES },
  reporterSelectable: { label: "Reporter selectable" },
  triggersHoldReview: { label: "Triggers hold review" },
  needsLinkType: { label: "Needs link type" },
  active: { label: "Active" },
}

export const complaintTypeMeta: EntityMeta = {
  key: 'complaintType',
  table: 'ComplaintType',
  label: "Complaint type",
  labelPlural: "Complaint types",
  titleField: 'label',
  spec: complaintTypeSpec,
  fields: [
    { key: 'typeKey', input: 'text' },
    { key: 'label', input: 'text' },
    { key: 'defaultPriority', input: 'select', options: COMPLAINT_TYPE_DEFAULT_PRIORITYS },
    { key: 'route', input: 'select', options: COMPLAINT_TYPE_ROUTES },
    { key: 'reporterSelectable', input: 'checkbox' },
    { key: 'triggersHoldReview', input: 'checkbox' },
    { key: 'needsLinkType', input: 'text' },
    { key: 'active', input: 'checkbox' },
  ],
  transitions: [],
  rules: [],
  prd: ['complaint-management'],
  idPrefix: 'cto',
}

export const complaintTypes: ComplaintType[] = [
  { id: "cto-001", typeKey: "complainttype_1", label: "Complaint type label 1", defaultPriority: "CRITICAL", route: "GENERAL", reporterSelectable: false, triggersHoldReview: false, needsLinkType: "", active: false },
  { id: "cto-002", typeKey: "complainttype_2", label: "Complaint type label 2", defaultPriority: "HIGH", route: "PAYMENT", reporterSelectable: false, triggersHoldReview: false, needsLinkType: "", active: false },
  { id: "cto-003", typeKey: "complainttype_3", label: "Complaint type label 3", defaultPriority: "NORMAL", route: "ATTRIBUTION_DISPUTE", reporterSelectable: false, triggersHoldReview: false, needsLinkType: "", active: false },
]
