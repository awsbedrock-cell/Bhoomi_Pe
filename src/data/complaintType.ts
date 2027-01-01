/**
 * ComplaintType — The kinds of complaint.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Complaint Management).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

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
  id: { label: 'Id', required: true },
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
  { id: 'FAKE_LISTING', typeKey: 'fake_listing', label: "Fake listing or not the owner's land", defaultPriority: 'CRITICAL', route: 'LISTING_TRUST', reporterSelectable: true, triggersHoldReview: true, needsLinkType: 'LISTING', active: true },
  { id: 'WRONG_DETAILS', typeKey: 'wrong_details', label: "Wrong details or price", defaultPriority: 'NORMAL', route: 'GENERAL', reporterSelectable: true, triggersHoldReview: false, needsLinkType: 'LISTING', active: true },
  { id: 'OWNERSHIP_DISPUTE', typeKey: 'ownership_dispute', label: "Land dispute", defaultPriority: 'CRITICAL', route: 'LISTING_TRUST', reporterSelectable: true, triggersHoldReview: false, needsLinkType: 'LISTING', active: true },
  { id: 'BROKER_MISCONDUCT', typeKey: 'broker_misconduct', label: "Fraud or misleading broker", defaultPriority: 'CRITICAL', route: 'LISTING_TRUST', reporterSelectable: true, triggersHoldReview: true, needsLinkType: 'CLAIM', active: true },
  { id: 'PAYMENT_ISSUE', typeKey: 'payment_issue', label: "Payment problem", defaultPriority: 'HIGH', route: 'PAYMENT', reporterSelectable: false, triggersHoldReview: false, needsLinkType: 'ORDER', active: true },
  { id: 'REFUND_REQUEST', typeKey: 'refund_request', label: "Refund request", defaultPriority: 'HIGH', route: 'PAYMENT', reporterSelectable: false, triggersHoldReview: false, needsLinkType: 'ORDER', active: true },
  { id: 'SITE_VISIT_ISSUE', typeKey: 'site_visit_issue', label: "Problem at a site visit", defaultPriority: 'NORMAL', route: 'GENERAL', reporterSelectable: false, triggersHoldReview: false, needsLinkType: 'VISIT', active: true },
  { id: 'MONITORING', typeKey: 'monitoring', label: "Problem found by monitoring", defaultPriority: 'CRITICAL', route: 'GENERAL', reporterSelectable: false, triggersHoldReview: false, needsLinkType: 'LISTING', active: true },
  { id: 'OTHER', typeKey: 'other', label: "Something else", defaultPriority: 'NORMAL', route: 'GENERAL', reporterSelectable: true, triggersHoldReview: false, needsLinkType: '', active: true },
]

export const entity: Entity<ComplaintType> = {
  name: 'complaintType',
  rows: complaintTypes,
  spec: complaintTypeSpec,
  rules: [],
  relations: [],
}
