/** AiSuggestion — labelled AI assistance for reviewers; AI never decides, every response is recorded (AI Assistance for Internal Review). */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const AI_SURFACES = ['LISTING_REVIEW', 'DOCUMENT_REVIEW', 'MEDIA_REVIEW', 'COMPLAINT_REVIEW'] as const
export const AI_SUGGESTION_TYPES = ['EXTRACTED_FIELDS', 'RISK_FLAGS', 'DUPLICATE_HINTS', 'SUMMARY', 'DOCUMENT_FLAG'] as const
export const AI_STATES = ['GENERATING', 'READY', 'NO_RECOMMENDATION', 'CONFLICTING_SIGNALS', 'FAILED', 'DISCARDED', 'STALE', 'SUPPRESSED'] as const
export const REVIEWER_ACTIONS = ['CONFIRMED', 'CORRECTED', 'DISMISSED', 'REPORTED'] as const

export type AiSuggestion = {
  id: string
  surface: (typeof AI_SURFACES)[number]
  subjectType: 'LISTING' | 'DOCUMENT' | 'MEDIA_ASSET' | 'COMPLAINT'
  subjectId: string
  listingId: string
  suggestionType: (typeof AI_SUGGESTION_TYPES)[number]
  state: (typeof AI_STATES)[number]
  content: string
  distinctSourceFamilies: number
  minSignals: number
  reviewerAction: (typeof REVIEWER_ACTIONS)[number] | ''
  correctedValue: string
  reviewerNote: string
  requestedBy: string
  createdAt: string
  subjectVersionHash: string
  stateReason: string
  minSignalsSnapshot: number
  guardrailConfigId: string
  modelRef: string
  modelVersion: string
  promptTemplateVersion: string
  inputRefs: string
  inputHash: string
  requestedVia: string
  completedAt: string
}

export const aiSuggestionSpec: EntitySpec = {
  surface: { label: 'Surface', required: true, enum: AI_SURFACES },
  subjectId: { label: 'Subject', required: true },
  suggestionType: { label: 'Suggestion type', required: true, enum: AI_SUGGESTION_TYPES },
  reviewerNote: { label: 'Reviewer note', max: 1000 },
  correctedValue: { label: 'Corrected value', max: 500 },
  subjectVersionHash: { label: "Subject version hash" },
  stateReason: { label: "State reason" },
  minSignalsSnapshot: { label: "Min signals snapshot", type: 'number' },
  guardrailConfigId: { label: "Guardrail config" },
  modelRef: { label: "Model ref" },
  modelVersion: { label: "Model version" },
  promptTemplateVersion: { label: "Prompt template version" },
  inputRefs: { label: "Input refs" },
  inputHash: { label: "Input hash" },
  requestedVia: { label: "Requested via" },
  completedAt: { label: "Completed at" },
  id: { label: 'Id', required: true },
  subjectType: { label: 'Subject type' },
  listingId: { label: 'Listing' },
  state: { label: 'State', enum: AI_STATES },
  content: { label: 'Content' },
  distinctSourceFamilies: { label: 'Distinct source families', type: 'number' },
  minSignals: { label: 'Min signals', type: 'number' },
  reviewerAction: { label: 'Reviewer action', enum: REVIEWER_ACTIONS },
  requestedBy: { label: 'Requested by' },
  createdAt: { label: 'Created at', type: 'date' },
}

const REVIEWERS = ['VERIFIER', 'VERIFICATION_LEAD', 'ADMIN', 'SUPPORT'] as const

export const aiSuggestionMeta: EntityMeta = {
  key: 'aiSuggestion',
  table: 'AiSuggestion',
  label: 'AI suggestion',
  labelPlural: 'AI suggestions',
  titleField: 'suggestionType',
  statusField: 'state',
  spec: aiSuggestionSpec,
  fields: [
    { key: 'surface', input: 'select', options: AI_SURFACES, locked: true },
    { key: 'subjectType', input: 'readonly', locked: true },
    { key: 'subjectId', input: 'readonly', locked: true },
    { key: 'listingId', input: 'ref', ref: 'listing', locked: true },
    { key: 'suggestionType', input: 'select', options: AI_SUGGESTION_TYPES, locked: true },
    { key: 'state', input: 'readonly', locked: true },
    { key: 'content', input: 'readonly', locked: true },
    { key: 'distinctSourceFamilies', input: 'readonly', locked: true },
    { key: 'minSignals', input: 'readonly', locked: true },
    { key: 'reviewerAction', input: 'select', options: REVIEWER_ACTIONS, locked: true },
    { key: 'correctedValue', input: 'text', locked: true },
    { key: 'reviewerNote', input: 'textarea', locked: true },
    { key: 'subjectVersionHash', input: 'text', locked: true },
    { key: 'stateReason', input: 'text', locked: true },
    { key: 'minSignalsSnapshot', input: 'number', locked: true },
    { key: 'guardrailConfigId', input: 'ref', ref: 'aiGuardrail', locked: true },
    { key: 'modelRef', input: 'text', locked: true },
    { key: 'modelVersion', input: 'text', locked: true },
    { key: 'promptTemplateVersion', input: 'text', locked: true },
    { key: 'inputRefs', input: 'readonly', locked: true },
    { key: 'inputHash', input: 'text', locked: true },
    { key: 'requestedVia', input: 'text', locked: true },
    { key: 'completedAt', input: 'datetime', locked: true },
  ],
  transitions: [
    { action: 'confirm', label: 'Confirm suggestion', from: ['READY'], to: 'READY', actors: REVIEWERS, set: { reviewerAction: { literal: 'CONFIRMED' } }, prdRef: 'AI Assist BR-006', effects: [{ kind: 'create', entity: 'aiSuggestionAction', values: { suggestionId: { field: 'id' }, itemKey: { field: 'suggestionType' }, action: { literal: 'CONFIRMED' }, correctedValue: { field: 'correctedValue' }, reasonCode: { literal: '' }, note: { field: 'reviewerNote' }, patternKey: { field: 'suggestionType' }, actorId: { field: '_actorId' }, createdAt: { now: true } } }] },
    { action: 'correct', label: 'Correct suggestion', from: ['READY'], to: 'READY', actors: REVIEWERS, inputs: ['correctedValue'], guards: [{ field: 'correctedValue', op: 'truthy', message: 'A correction needs the corrected value' }], set: { reviewerAction: { literal: 'CORRECTED' } }, prdRef: 'AiSuggestionAction.corrected_value required for CORRECTED', effects: [{ kind: 'create', entity: 'aiSuggestionAction', values: { suggestionId: { field: 'id' }, itemKey: { field: 'suggestionType' }, action: { literal: 'CORRECTED' }, correctedValue: { field: 'correctedValue' }, reasonCode: { literal: '' }, note: { field: 'reviewerNote' }, patternKey: { field: 'suggestionType' }, actorId: { field: '_actorId' }, createdAt: { now: true } } }] },
    { action: 'dismiss', label: 'Dismiss', from: ['READY', 'NO_RECOMMENDATION', 'CONFLICTING_SIGNALS'], to: { field: 'state' }, actors: REVIEWERS, set: { reviewerAction: { literal: 'DISMISSED' } }, prdRef: 'AI Assist BR-006', effects: [{ kind: 'create', entity: 'aiSuggestionAction', values: { suggestionId: { field: 'id' }, itemKey: { field: 'suggestionType' }, action: { literal: 'DISMISSED' }, correctedValue: { field: 'correctedValue' }, reasonCode: { literal: '' }, note: { field: 'reviewerNote' }, patternKey: { field: 'suggestionType' }, actorId: { field: '_actorId' }, createdAt: { now: true } } }] },
    { action: 'report', label: 'Report unsafe output', from: ['READY', 'NO_RECOMMENDATION', 'CONFLICTING_SIGNALS'], to: 'SUPPRESSED', actors: REVIEWERS, inputs: ['reviewerNote'], guards: [{ field: 'reviewerNote', op: 'minLength', value: 20, message: 'Describe the problem (at least 20 characters)' }], set: { reviewerAction: { literal: 'REPORTED' } }, tone: 'danger', prdRef: 'AI Assist BR-007, AiSuppression.reason ≥ 20', effects: [{ kind: 'create', entity: 'aiSuggestionAction', values: { suggestionId: { field: 'id' }, itemKey: { field: 'suggestionType' }, action: { literal: 'REPORTED' }, correctedValue: { field: 'correctedValue' }, reasonCode: { literal: '' }, note: { field: 'reviewerNote' }, patternKey: { field: 'suggestionType' }, actorId: { field: '_actorId' }, createdAt: { now: true } } }, { kind: 'create', entity: 'aiIncident', values: { type: { literal: 'UNSAFE_OUTPUT' }, source: { literal: 'REVIEWER' }, suggestionId: { field: 'id' }, decisionType: { literal: '' }, decisionId: { literal: '' }, description: { field: 'reviewerNote' }, reportedBy: { field: '_actorId' }, status: { literal: 'OPEN' }, reviewedBy: { literal: '' }, resolutionNote: { literal: '' }, createdAt: { now: true } } }] },
  ],
  rules: [
    { kind: 'compute', id: 'ai-label', field: 'assistLabel', label: 'Label', cases: [], otherwise: { literal: 'AI assistance — not a decision' }, prdRef: 'AI Assist BR-002' },
  ],
  prd: ['admin-ai-assist'],
  idPrefix: 'ai',
}

export const aiSuggestions: AiSuggestion[] = [
  { id: 'ai-001', surface: 'LISTING_REVIEW', subjectType: 'LISTING', subjectId: 'lst-005', listingId: 'lst-005', suggestionType: 'EXTRACTED_FIELDS', state: 'READY', content: 'ROR owner name: "Lakshmi Das (for Hari Das)"; khata 63; area 0.80 acre', distinctSourceFamilies: 2, minSignals: 2, reviewerAction: '', correctedValue: '', reviewerNote: '', requestedBy: 'emp-004', createdAt: '2026-12-11T06:00:00.000Z', subjectVersionHash: "a3f9c2e1", stateReason: "UNREADABLE", minSignalsSnapshot: 1, guardrailConfigId: "gr-001", modelRef: "ai-001-ref", modelVersion: "v1", promptTemplateVersion: "v1", inputRefs: "[]", inputHash: "a3f9c2e1", requestedVia: "TASK_OPEN", completedAt: "2026-11-28T05:30:00.000Z" },
  { id: 'ai-002', surface: 'LISTING_REVIEW', subjectType: 'LISTING', subjectId: 'lst-010', listingId: 'lst-010', suggestionType: 'DUPLICATE_HINTS', state: 'CONFLICTING_SIGNALS', content: 'Possible overlap with an archived listing on khata 902 (map) — text match disagrees.', distinctSourceFamilies: 2, minSignals: 2, reviewerAction: '', correctedValue: '', reviewerNote: '', requestedBy: 'emp-004', createdAt: '2026-12-16T07:00:00.000Z', subjectVersionHash: "7bd04e9a", stateReason: "UNCERTAIN", minSignalsSnapshot: 2, guardrailConfigId: "gr-002", modelRef: "ai-002-ref", modelVersion: "v1", promptTemplateVersion: "v1", inputRefs: "[]", inputHash: "7bd04e9a", requestedVia: "REFRESH", completedAt: "2026-12-04T09:15:00.000Z" },
  { id: 'ai-003', surface: 'DOCUMENT_REVIEW', subjectType: 'DOCUMENT', subjectId: 'doc-007', listingId: 'lst-003', suggestionType: 'DOCUMENT_FLAG', state: 'READY', content: 'Patta scan shows signs of editing around the survey number.', distinctSourceFamilies: 2, minSignals: 2, reviewerAction: 'CONFIRMED', correctedValue: '', reviewerNote: '', requestedBy: 'emp-004', createdAt: '2026-11-12T06:00:00.000Z', subjectVersionHash: "c51e88f0", stateReason: "INSUFFICIENT_SIGNALS", minSignalsSnapshot: 0, guardrailConfigId: "gr-003", modelRef: "ai-003-ref", modelVersion: "v1", promptTemplateVersion: "v1", inputRefs: "[]", inputHash: "c51e88f0", requestedVia: "TASK_OPEN", completedAt: "" },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in aiSuggestionMeta.rules. */
export const aiSuggestionRules: BusinessRule[] = [
  {
    id: 'ai-multi-source',
    type: 'set',
    entity: 'aiSuggestion',
    description: 'BR-004: no decision rests on a single signal (min_signals ≥ 2)',
    priority: 10,
    when: { all: [{ field: 'state', op: 'eq', value: 'READY' }, { field: 'distinctSourceFamilies', op: 'lt', value: 2 }] },
    field: 'state',
    value: 'NO_RECOMMENDATION',
    tests: [
      { input: { state: 'READY', distinctSourceFamilies: 1 }, expectPatch: { state: 'NO_RECOMMENDATION' } },
    ],
  },
]

export const entity: Entity<AiSuggestion> = {
  name: 'aiSuggestion',
  rows: aiSuggestions,
  spec: aiSuggestionSpec,
  rules: aiSuggestionRules,
  relations: [
    { field: 'listingId', to: 'listing' },
    { field: 'guardrailConfigId', to: 'aiGuardrail' },
  ],
}
