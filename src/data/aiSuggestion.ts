/** AiSuggestion — labelled AI assistance for reviewers; AI never decides, every response is recorded (AI Assistance for Internal Review). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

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
}

export const aiSuggestionSpec: EntitySpec = {
  surface: { label: 'Surface', required: true, enum: AI_SURFACES },
  subjectId: { label: 'Subject', required: true },
  suggestionType: { label: 'Suggestion type', required: true, enum: AI_SUGGESTION_TYPES },
  reviewerNote: { label: 'Reviewer note', max: 1000 },
  correctedValue: { label: 'Corrected value', max: 500 },
}

const REVIEWERS = ['VERIFIER', 'VERIFICATION_LEAD', 'ADMIN', 'SUPPORT'] as const

export const aiSuggestionMeta: EntityMeta = {
  key: 'aiSuggestion',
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
  ],
  transitions: [
    { action: 'confirm', label: 'Confirm suggestion', from: ['READY'], to: 'READY', actors: REVIEWERS, set: { reviewerAction: { literal: 'CONFIRMED' } }, prdRef: 'AI Assist BR-006' },
    { action: 'correct', label: 'Correct suggestion', from: ['READY'], to: 'READY', actors: REVIEWERS, inputs: ['correctedValue'], guards: [{ field: 'correctedValue', op: 'truthy', message: 'A correction needs the corrected value' }], set: { reviewerAction: { literal: 'CORRECTED' } }, prdRef: 'AiSuggestionAction.corrected_value required for CORRECTED' },
    { action: 'dismiss', label: 'Dismiss', from: ['READY', 'NO_RECOMMENDATION', 'CONFLICTING_SIGNALS'], to: 'DISCARDED', actors: REVIEWERS, set: { reviewerAction: { literal: 'DISMISSED' } }, prdRef: 'AI Assist BR-006' },
    { action: 'report', label: 'Report unsafe output', from: ['READY', 'NO_RECOMMENDATION', 'CONFLICTING_SIGNALS'], to: 'SUPPRESSED', actors: REVIEWERS, inputs: ['reviewerNote'], guards: [{ field: 'reviewerNote', op: 'minLength', value: 20, message: 'Describe the problem (at least 20 characters)' }], set: { reviewerAction: { literal: 'REPORTED' } }, tone: 'danger', prdRef: 'AI Assist BR-007, AiSuppression.reason ≥ 20' },
  ],
  rules: [
    { kind: 'set', id: 'ai-multi-source', when: [{ field: 'state', op: 'eq', value: 'READY' }, { field: 'distinctSourceFamilies', op: 'lt', value: 2 }], set: { state: { literal: 'NO_RECOMMENDATION' } }, prdRef: 'BR-004: no decision rests on a single signal (min_signals ≥ 2)' },
    { kind: 'compute', id: 'ai-label', field: 'assistLabel', label: 'Label', cases: [], otherwise: { literal: 'AI assistance — not a decision' }, prdRef: 'AI Assist BR-002' },
  ],
  prd: ['admin-ai-assist'],
  idPrefix: 'ai',
}

export const aiSuggestions: AiSuggestion[] = [
  { id: 'ai-001', surface: 'LISTING_REVIEW', subjectType: 'LISTING', subjectId: 'lst-005', listingId: 'lst-005', suggestionType: 'EXTRACTED_FIELDS', state: 'READY', content: 'ROR owner name: "Lakshmi Das (for Hari Das)"; khata 63; area 0.80 acre', distinctSourceFamilies: 2, minSignals: 2, reviewerAction: '', correctedValue: '', reviewerNote: '', requestedBy: 'emp-004', createdAt: '2026-12-11T06:00:00.000Z' },
  { id: 'ai-002', surface: 'LISTING_REVIEW', subjectType: 'LISTING', subjectId: 'lst-010', listingId: 'lst-010', suggestionType: 'DUPLICATE_HINTS', state: 'CONFLICTING_SIGNALS', content: 'Possible overlap with an archived listing on khata 902 (map) — text match disagrees.', distinctSourceFamilies: 2, minSignals: 2, reviewerAction: '', correctedValue: '', reviewerNote: '', requestedBy: 'emp-004', createdAt: '2026-12-16T07:00:00.000Z' },
  { id: 'ai-003', surface: 'DOCUMENT_REVIEW', subjectType: 'DOCUMENT', subjectId: 'doc-007', listingId: 'lst-003', suggestionType: 'DOCUMENT_FLAG', state: 'READY', content: 'Patta scan shows signs of editing around the survey number.', distinctSourceFamilies: 2, minSignals: 2, reviewerAction: 'CONFIRMED', correctedValue: '', reviewerNote: '', requestedBy: 'emp-004', createdAt: '2026-11-12T06:00:00.000Z' },
]
