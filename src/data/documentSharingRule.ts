/** DocumentSharingRule — BhoomiPe (not the owner) decides per document type whether full copies can be shared (Document Access Control FR-001, FR-004, PD-005). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'
/** The same list as in data/listing.ts; a test keeps them equal. Copied because an entity file loads on its own. */
const TRACKED_DOCUMENT_TYPES = ['ROR', 'ENCUMBRANCE_CERTIFICATE', 'TITLE_DEED', 'SURVEY_SKETCH', 'MUTATION_RECORD', 'KHATA', 'PATTA'] as const

export type DocumentSharingRule = {
  id: string
  documentType: (typeof TRACKED_DOCUMENT_TYPES)[number]
  shareable: boolean
  requiresAdminReview: boolean
  accessDays: number
  changeReason: string
  updatedBy: string
  referralType: string
  version: number
  allowedFields: string[]
  manualHandoffAllowed: boolean
  status: string
  draftedBy: string
  approvedBy: string
  approvedAt: string
}

export const documentSharingRuleSpec: EntitySpec = {
  documentType: { label: 'Document type', required: true, enum: TRACKED_DOCUMENT_TYPES },
  accessDays: { label: 'Access period (days)', required: true, type: 'number', min: 1, max: 90 },
  changeReason: { label: 'Reason for this rule', required: true, min: 10, max: 500 },
  referralType: { label: "Referral type" },
  version: { label: "Version", type: 'number' },
  allowedFields: { label: "Allowed fields" },
  manualHandoffAllowed: { label: "Manual handoff allowed" },
  status: { label: "Status" },
  draftedBy: { label: "Drafted by" },
  approvedBy: { label: "Approved by" },
  approvedAt: { label: "Approved at" },
  id: { label: 'Id', required: true },
  shareable: { label: 'Shareable' },
  requiresAdminReview: { label: 'Requires admin review' },
  updatedBy: { label: 'Updated by' },
}

export const documentSharingRuleMeta: EntityMeta = {
  key: 'documentSharingRule',
  table: 'ShareProfile',
  label: 'Sharing rule',
  labelPlural: 'Sharing rules',
  titleField: 'documentType',
  spec: documentSharingRuleSpec,
  fields: [
    { key: 'documentType', input: 'select', options: TRACKED_DOCUMENT_TYPES, locked: true },
    { key: 'shareable', input: 'checkbox' },
    { key: 'requiresAdminReview', input: 'checkbox' },
    { key: 'accessDays', input: 'number' },
    { key: 'changeReason', input: 'textarea' },
    { key: 'updatedBy', input: 'ref', ref: 'employee' },
    { key: 'referralType', input: 'text', locked: true },
    { key: 'version', input: 'number', locked: true },
    { key: 'allowedFields', input: 'readonly', locked: true },
    { key: 'manualHandoffAllowed', input: 'checkbox', locked: true },
    { key: 'status', input: 'text', locked: true },
    { key: 'draftedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'approvedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'approvedAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [
    { kind: 'compute', id: 'dsr-label', field: 'ruleLabel', label: 'Rule', cases: [{ when: [{ field: 'shareable', op: 'falsy' }], value: { literal: 'Restricted — never shared' } }, { when: [{ field: 'requiresAdminReview', op: 'truthy' }], value: { literal: 'Shareable after admin review' } }], otherwise: { literal: 'Shareable after paid request' }, prdRef: 'Document Control FR-001' },
  ],
  prd: ['seller-document-control', 'buyer-document-access'],
  idPrefix: 'dsr',
}

/** TODO(real): the final document list and rules are being prepared by the business (Document Access Q-002); 30 days is the PRD placeholder access period. */
export const documentSharingRules: DocumentSharingRule[] = [
  { id: 'dsr-001', documentType: 'ROR', shareable: true, requiresAdminReview: true, accessDays: 30, changeReason: 'Public land record; shared after review', updatedBy: 'emp-001', referralType: "FINANCE", version: 1, allowedFields: [], manualHandoffAllowed: false, status: "DRAFT", draftedBy: "acc-001", approvedBy: "acc-001", approvedAt: "" },
  { id: 'dsr-002', documentType: 'ENCUMBRANCE_CERTIFICATE', shareable: true, requiresAdminReview: true, accessDays: 30, changeReason: 'Needed for buyer due diligence', updatedBy: 'emp-001', referralType: "LEGAL", version: 1, allowedFields: ['name', 'mobile', 'district', 'need'], manualHandoffAllowed: false, status: "APPROVED", draftedBy: "acc-002", approvedBy: "acc-002", approvedAt: "" },
  { id: 'dsr-003', documentType: 'TITLE_DEED', shareable: false, requiresAdminReview: true, accessDays: 30, changeReason: 'Contains personal details of the owner', updatedBy: 'emp-001', referralType: "DOCUMENT_HELP", version: 1, allowedFields: [], manualHandoffAllowed: false, status: "RETIRED", draftedBy: "acc-003", approvedBy: "acc-003", approvedAt: "" },
  { id: 'dsr-004', documentType: 'SURVEY_SKETCH', shareable: true, requiresAdminReview: false, accessDays: 30, changeReason: 'Low sensitivity map', updatedBy: 'emp-001', referralType: "FINANCE", version: 1, allowedFields: [], manualHandoffAllowed: false, status: "DRAFT", draftedBy: "acc-004", approvedBy: "acc-004", approvedAt: "" },
  { id: 'dsr-005', documentType: 'MUTATION_RECORD', shareable: true, requiresAdminReview: true, accessDays: 30, changeReason: 'Shows ownership change history', updatedBy: 'emp-001', referralType: "LEGAL", version: 1, allowedFields: ['name', 'mobile', 'district', 'need'], manualHandoffAllowed: false, status: "APPROVED", draftedBy: "acc-005", approvedBy: "acc-005", approvedAt: "" },
  { id: 'dsr-006', documentType: 'KHATA', shareable: true, requiresAdminReview: true, accessDays: 30, changeReason: 'Public land record; shared after review', updatedBy: 'emp-001', referralType: "DOCUMENT_HELP", version: 1, allowedFields: ['name', 'mobile', 'district', 'need'], manualHandoffAllowed: false, status: "APPROVED", draftedBy: "acc-006", approvedBy: "acc-006", approvedAt: "" },
  { id: 'dsr-007', documentType: 'PATTA', shareable: true, requiresAdminReview: true, accessDays: 30, changeReason: 'Public land record; shared after review', updatedBy: 'emp-001', referralType: "FINANCE", version: 1, allowedFields: [], manualHandoffAllowed: false, status: "DRAFT", draftedBy: "acc-007", approvedBy: "acc-007", approvedAt: "" },
]

export const entity: Entity<DocumentSharingRule> = {
  name: 'documentSharingRule',
  rows: documentSharingRules,
  spec: documentSharingRuleSpec,
  rules: [],
  relations: [
    { field: 'updatedBy', to: 'employee' },
    { field: 'draftedBy', to: 'account' },
    { field: 'approvedBy', to: 'account' },
  ],
}
