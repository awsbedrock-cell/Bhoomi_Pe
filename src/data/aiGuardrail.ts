/** AiGuardrailConfig — an AI feature runs only after its guardrails are approved by a second person (AI Assistance FR-008, BR-007). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import { AI_SURFACES, AI_SUGGESTION_TYPES } from './aiSuggestion'

export const GUARDRAIL_STATUSES = ['DRAFT', 'APPROVED', 'DISABLED'] as const

export type AiGuardrail = {
  id: string
  surface: (typeof AI_SURFACES)[number]
  suggestionType: (typeof AI_SUGGESTION_TYPES)[number]
  version: number
  status: (typeof GUARDRAIL_STATUSES)[number]
  requiresMultiSource: boolean
  minSignals: number
  inputAllowlist: string
  draftedBy: string
  approvedBy: string
  disabledReason: string
  requiredSourceFamilies: string
  modelRef: string
  promptTemplateVersion: string
  rateLimits: string
  approvedAt: string
  disabledBy: string
  disabledAt: string
  createdAt: string
}

export const aiGuardrailSpec: EntitySpec = {
  surface: { label: 'Surface', required: true, enum: AI_SURFACES },
  suggestionType: { label: 'Suggestion type', required: true, enum: AI_SUGGESTION_TYPES },
  version: { label: 'Version', required: true, type: 'number', min: 1 },
  minSignals: { label: 'Minimum signals', required: true, type: 'number', min: 1, max: 10 },
  inputAllowlist: { label: 'Fields AI may read', required: true, min: 3, max: 500 },
  disabledReason: { label: 'Disable reason', max: 500 },
  requiredSourceFamilies: { label: "Required source families" },
  modelRef: { label: "Model ref" },
  promptTemplateVersion: { label: "Prompt template version" },
  rateLimits: { label: "Rate limits" },
  approvedAt: { label: "Approved at" },
  disabledBy: { label: "Disabled by" },
  disabledAt: { label: "Disabled at" },
  createdAt: { label: "Created at" },
}

export const aiGuardrailMeta: EntityMeta = {
  key: 'aiGuardrail',
  table: 'AiGuardrailConfig',
  label: 'AI guardrail',
  labelPlural: 'AI guardrails',
  titleField: 'suggestionType',
  statusField: 'status',
  spec: aiGuardrailSpec,
  fields: [
    { key: 'surface', input: 'select', options: AI_SURFACES },
    { key: 'suggestionType', input: 'select', options: AI_SUGGESTION_TYPES },
    { key: 'version', input: 'number' },
    { key: 'requiresMultiSource', input: 'checkbox' },
    { key: 'minSignals', input: 'number' },
    { key: 'inputAllowlist', input: 'textarea' },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'draftedBy', input: 'ref', ref: 'employee', locked: true },
    { key: 'approvedBy', input: 'ref', ref: 'employee', locked: true },
    { key: 'disabledReason', input: 'textarea', locked: true },
    { key: 'requiredSourceFamilies', input: 'readonly', locked: true },
    { key: 'modelRef', input: 'text', locked: true },
    { key: 'promptTemplateVersion', input: 'text', locked: true },
    { key: 'rateLimits', input: 'readonly', locked: true },
    { key: 'approvedAt', input: 'datetime', locked: true },
    { key: 'disabledBy', input: 'ref', ref: 'account', locked: true },
    { key: 'disabledAt', input: 'datetime', locked: true },
    { key: 'createdAt', input: 'datetime', locked: true },
  ],
  transitions: [
    { action: 'approve', label: 'Approve guardrails', from: ['DRAFT'], to: 'APPROVED', actors: ['ADMIN'], inputs: ['approvedBy'], guards: [{ field: 'approvedBy', op: 'truthy', message: 'Record the approver' }, { field: 'approvedBy', op: 'neqField', other: 'draftedBy', message: 'The approver must be different from the person who drafted it' }], tone: 'primary', prdRef: 'AI Assist BR-007, approved_by ≠ drafted_by' },
    { action: 'disable', label: 'Disable / suppress', from: ['APPROVED'], to: 'DISABLED', actors: ['ADMIN'], inputs: ['disabledReason'], guards: [{ field: 'disabledReason', op: 'minLength', value: 20, message: 'Give a reason of at least 20 characters' }], tone: 'danger', prdRef: 'AI Assist FR-008 (unsafe or biased output can be suppressed)' },
  ],
  rules: [
    { kind: 'guard', id: 'gr-multi-source', when: [{ field: 'requiresMultiSource', op: 'truthy' }], require: [{ field: 'minSignals', op: 'gte', value: 2 }], message: 'Multi-source checks need at least 2 signals (BR-004)', prdRef: 'AiGuardrailConfig.min_signals' },
  ],
  prd: ['admin-ai-assist'],
  idPrefix: 'gr',
}

export const aiGuardrails: AiGuardrail[] = [
  { id: 'gr-001', surface: 'LISTING_REVIEW', suggestionType: 'EXTRACTED_FIELDS', version: 1, status: 'APPROVED', requiresMultiSource: true, minSignals: 2, inputAllowlist: 'ROR, khata number, area, owner name', draftedBy: 'emp-003', approvedBy: 'emp-001', disabledReason: '', requiredSourceFamilies: "[]", modelRef: "gr-001-ref", promptTemplateVersion: "v1", rateLimits: "[]", approvedAt: "2026-11-28T05:30:00.000Z", disabledBy: "acc-001", disabledAt: "2026-11-28T05:30:00.000Z", createdAt: "2026-11-28T05:30:00.000Z" },
  { id: 'gr-002', surface: 'DOCUMENT_REVIEW', suggestionType: 'DOCUMENT_FLAG', version: 1, status: 'APPROVED', requiresMultiSource: true, minSignals: 2, inputAllowlist: 'Uploaded document image, document type', draftedBy: 'emp-003', approvedBy: 'emp-002', disabledReason: '', requiredSourceFamilies: "[]", modelRef: "gr-002-ref", promptTemplateVersion: "v1", rateLimits: "[]", approvedAt: "2026-12-04T09:15:00.000Z", disabledBy: "acc-002", disabledAt: "2026-12-04T09:15:00.000Z", createdAt: "2026-12-04T09:15:00.000Z" },
  { id: 'gr-003', surface: 'COMPLAINT_REVIEW', suggestionType: 'SUMMARY', version: 1, status: 'DRAFT', requiresMultiSource: false, minSignals: 1, inputAllowlist: 'Complaint type, linked record ids', draftedBy: 'emp-005', approvedBy: '', disabledReason: '', requiredSourceFamilies: "[]", modelRef: "gr-003-ref", promptTemplateVersion: "v1", rateLimits: "[]", approvedAt: "", disabledBy: "acc-003", disabledAt: "", createdAt: "2026-12-11T11:40:00.000Z" },
]
