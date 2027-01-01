/**
 * OutcomeTemplate — Approved wording for outcomes.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Complaint Management).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const OUTCOME_TEMPLATE_OUTCOME_KINDS = ['RESOLVED', 'REJECTED', 'REFUND_APPROVED', 'REFUND_DENIED', 'LISTING_HELD', 'WITHDRAWN'] as const
export const OUTCOME_TEMPLATE_LANGUAGES = ['EN', 'HI', 'OD'] as const
export const OUTCOME_TEMPLATE_STATUSES = ['DRAFT', 'APPROVED', 'RETIRED'] as const

export type OutcomeTemplate = {
  id: string
  templateKey: string
  outcomeKind: (typeof OUTCOME_TEMPLATE_OUTCOME_KINDS)[number]
  language: (typeof OUTCOME_TEMPLATE_LANGUAGES)[number]
  version: number
  body: string
  status: (typeof OUTCOME_TEMPLATE_STATUSES)[number]
  draftedBy: string
  approvedBy: string
  approvedAt: string
}

export const outcomeTemplateSpec: EntitySpec = {
  templateKey: { label: "Template key", required: true },
  outcomeKind: { label: "Outcome kind", required: true, enum: OUTCOME_TEMPLATE_OUTCOME_KINDS },
  language: { label: "Language", required: true, enum: OUTCOME_TEMPLATE_LANGUAGES },
  version: { label: "Version", required: true, type: 'number' },
  body: { label: "Body", required: true },
  status: { label: "Status", required: true, enum: OUTCOME_TEMPLATE_STATUSES },
  draftedBy: { label: "Drafted by", required: true },
  approvedBy: { label: "Approved by" },
  approvedAt: { label: "Approved at" },
  id: { label: 'Id', required: true },
}

export const outcomeTemplateMeta: EntityMeta = {
  key: 'outcomeTemplate',
  table: 'OutcomeTemplate',
  label: "Outcome template",
  labelPlural: "Outcome templates",
  titleField: 'status',
  statusField: 'status',
  spec: outcomeTemplateSpec,
  fields: [
    { key: 'templateKey', input: 'text' },
    { key: 'outcomeKind', input: 'select', options: OUTCOME_TEMPLATE_OUTCOME_KINDS },
    { key: 'language', input: 'select', options: OUTCOME_TEMPLATE_LANGUAGES },
    { key: 'version', input: 'number' },
    { key: 'body', input: 'textarea' },
    { key: 'status', input: 'select', options: OUTCOME_TEMPLATE_STATUSES, locked: true },
    { key: 'draftedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'approvedBy', input: 'ref', ref: 'employee', locked: true },
    { key: 'approvedAt', input: 'datetime', locked: true },
  ],
  transitions: [
    { action: 'retire', label: 'Retire', from: ['APPROVED'], to: 'RETIRED', actors: ['ADMIN', 'LEGAL_RISK'], tone: 'danger', prdRef: 'Complaints TR-012' },
    { action: 'approve', label: 'Approve', from: ['DRAFT'], to: 'APPROVED', actors: ['ADMIN', 'LEGAL_RISK'], guards: [{ field: 'draftedBy', op: 'neqField', other: '_actorId', message: 'Someone else must approve, not the person who wrote it' }], set: { approvedBy: { field: '_actorId' }, approvedAt: { now: true } }, tone: 'primary', prdRef: 'Complaints TR-012' },
  ],
  rules: [],
  prd: ['complaint-management'],
  idPrefix: 'otu',
}

export const outcomeTemplates: OutcomeTemplate[] = [
  { id: "otu-001", templateKey: "outcometemplate_1", outcomeKind: "RESOLVED", language: "EN", version: 1, body: "Outcome template body 1", status: "DRAFT", draftedBy: "acc-001", approvedBy: "emp-001", approvedAt: "2026-11-28T05:30:00.000Z" },
  { id: "otu-002", templateKey: "outcometemplate_2", outcomeKind: "REJECTED", language: "HI", version: 1, body: "Outcome template body 2", status: "APPROVED", draftedBy: "acc-002", approvedBy: "emp-002", approvedAt: "2026-12-04T09:15:00.000Z" },
  { id: "otu-003", templateKey: "outcometemplate_3", outcomeKind: "REFUND_APPROVED", language: "OD", version: 1, body: "Outcome template body 3", status: "RETIRED", draftedBy: "acc-003", approvedBy: "emp-003", approvedAt: "" },
]

export const entity: Entity<OutcomeTemplate> = {
  name: 'outcomeTemplate',
  rows: outcomeTemplates,
  spec: outcomeTemplateSpec,
  rules: [],
  relations: [
    { field: 'draftedBy', to: 'account' },
    { field: 'approvedBy', to: 'employee' },
  ],
}
