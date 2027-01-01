/** AiGuardrailConfig — an AI feature runs only after its guardrails are approved by a second person (AI Assistance FR-008, BR-007). */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'
/** The same list as in data/aiSuggestion.ts; a test keeps them equal. Copied because an entity file loads on its own. */
const AI_SURFACES = ['LISTING_REVIEW', 'DOCUMENT_REVIEW', 'MEDIA_REVIEW', 'COMPLAINT_REVIEW'] as const
/** The same list as in data/aiSuggestion.ts; a test keeps them equal. Copied because an entity file loads on its own. */
const AI_SUGGESTION_TYPES = ['EXTRACTED_FIELDS', 'RISK_FLAGS', 'DUPLICATE_HINTS', 'SUMMARY', 'DOCUMENT_FLAG'] as const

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
  id: { label: 'Id', required: true },
  status: { label: 'Status', enum: GUARDRAIL_STATUSES },
  requiresMultiSource: { label: 'Requires multi source' },
  draftedBy: { label: 'Drafted by' },
  approvedBy: { label: 'Approved by' },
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
    { action: 'approve', label: 'Approve guardrails', from: ['DRAFT'], to: 'APPROVED', actors: ['ADMIN'], guards: [{ field: 'draftedBy', op: 'neqField', other: '_actorId', message: 'Another Admin must approve, not the one who wrote it' }], tone: 'primary', prdRef: 'AI Assist BR-007, approved_by ≠ drafted_by', set: { approvedBy: { field: '_actorId' }, approvedAt: { now: true } } },
    { action: 'disable', label: 'Disable / suppress', from: ['APPROVED'], to: 'DISABLED', actors: ['ADMIN'], inputs: ['disabledReason'], guards: [{ field: 'disabledReason', op: 'minLength', value: 20, message: 'Give a reason of at least 20 characters' }], tone: 'danger', prdRef: 'AI Assist FR-008 (unsafe or biased output can be suppressed)', set: { disabledBy: { field: '_actorId' }, disabledAt: { now: true } } },
  ],
  rules: [
  ],
  prd: ['admin-ai-assist'],
  idPrefix: 'gr',
}

export const aiGuardrails: AiGuardrail[] = [
  { id: 'gr-001', surface: 'LISTING_REVIEW', suggestionType: 'EXTRACTED_FIELDS', version: 1, status: 'APPROVED', requiresMultiSource: true, minSignals: 2, inputAllowlist: 'ROR, khata number, area, owner name', draftedBy: 'emp-003', approvedBy: 'emp-001', disabledReason: '', requiredSourceFamilies: "[]", modelRef: "gr-001-ref", promptTemplateVersion: "v1", rateLimits: "[]", approvedAt: "2026-11-28T05:30:00.000Z", disabledBy: "acc-001", disabledAt: "2026-11-28T05:30:00.000Z", createdAt: "2026-11-28T05:30:00.000Z" },
  { id: 'gr-002', surface: 'DOCUMENT_REVIEW', suggestionType: 'DOCUMENT_FLAG', version: 1, status: 'APPROVED', requiresMultiSource: true, minSignals: 2, inputAllowlist: 'Uploaded document image, document type', draftedBy: 'emp-003', approvedBy: 'emp-002', disabledReason: '', requiredSourceFamilies: "[]", modelRef: "gr-002-ref", promptTemplateVersion: "v1", rateLimits: "[]", approvedAt: "2026-12-04T09:15:00.000Z", disabledBy: "acc-002", disabledAt: "2026-12-04T09:15:00.000Z", createdAt: "2026-12-04T09:15:00.000Z" },
  { id: 'gr-003', surface: 'COMPLAINT_REVIEW', suggestionType: 'SUMMARY', version: 1, status: 'DRAFT', requiresMultiSource: false, minSignals: 1, inputAllowlist: 'Complaint type, linked record ids', draftedBy: 'emp-005', approvedBy: '', disabledReason: '', requiredSourceFamilies: "[]", modelRef: "gr-003-ref", promptTemplateVersion: "v1", rateLimits: "[]", approvedAt: "", disabledBy: "acc-003", disabledAt: "", createdAt: "2026-12-11T11:40:00.000Z" },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in aiGuardrailMeta.rules. */
export const aiGuardrailRules: BusinessRule[] = [
  {
    id: 'gr-multi-source',
    type: 'guard',
    entity: 'aiGuardrail',
    description: 'AiGuardrailConfig.min_signals',
    priority: 100,
    when: { any: [{ not: { field: 'requiresMultiSource', op: 'truthy' } }, { field: 'minSignals', op: 'gte', value: 2 }] },
    field: 'minSignals',
    message: 'Multi-source checks need at least 2 signals (BR-004)',
    tests: [
      { input: { requiresMultiSource: true, minSignals: 1 }, expectErrors: ['minSignals'] },
      { input: { requiresMultiSource: true, minSignals: 2 } },
    ],
  },
]

export const entity: Entity<AiGuardrail> = {
  name: 'aiGuardrail',
  rows: aiGuardrails,
  spec: aiGuardrailSpec,
  rules: aiGuardrailRules,
  relations: [
    { field: 'draftedBy', to: 'employee' },
    { field: 'approvedBy', to: 'employee' },
    { field: 'disabledBy', to: 'account' },
  ],
}
