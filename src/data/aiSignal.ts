/**
 * AiSignal — The checks behind a suggestion.
 * Generated from the BhoomiPe project hub (Tables and fields; source: AI Assistance for Internal Review).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const AI_SIGNAL_SOURCE_KINDS = ['OCR_EXTRACTION', 'MODEL_CLASSIFIER', 'RULE_CHECK', 'DATA_LOOKUP'] as const
export const AI_SIGNAL_VERDICTS = ['SUPPORTS', 'CONTRADICTS', 'INCONCLUSIVE'] as const

export type AiSignal = {
  id: string
  suggestionId: string
  sourceId: string
  sourceFamily: string
  sourceKind: (typeof AI_SIGNAL_SOURCE_KINDS)[number]
  verdict: (typeof AI_SIGNAL_VERDICTS)[number]
  evidence: string
}

export const aiSignalSpec: EntitySpec = {
  suggestionId: { label: "Suggestion", required: true },
  sourceId: { label: "Source", required: true },
  sourceFamily: { label: "Source family", required: true },
  sourceKind: { label: "Source kind", required: true, enum: AI_SIGNAL_SOURCE_KINDS },
  verdict: { label: "Verdict", required: true, enum: AI_SIGNAL_VERDICTS },
  evidence: { label: "Evidence" },
  id: { label: 'Id', required: true },
}

export const aiSignalMeta: EntityMeta = {
  key: 'aiSignal',
  table: 'AiSignal',
  label: "AI signal",
  labelPlural: "AI signals",
  titleField: 'id',
  spec: aiSignalSpec,
  fields: [
    { key: 'suggestionId', input: 'ref', ref: 'aiSuggestion' },
    { key: 'sourceId', input: 'text' },
    { key: 'sourceFamily', input: 'text' },
    { key: 'sourceKind', input: 'select', options: AI_SIGNAL_SOURCE_KINDS },
    { key: 'verdict', input: 'select', options: AI_SIGNAL_VERDICTS },
    { key: 'evidence', input: 'readonly', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['ai-assistance-for-internal-review'],
  idPrefix: 'asi',
}

export const aiSignals: AiSignal[] = [
  { id: "asi-001", suggestionId: "ai-001", sourceId: "AI signal source id 1", sourceFamily: "AI signal source family 1", sourceKind: "OCR_EXTRACTION", verdict: "SUPPORTS", evidence: "{}" },
  { id: "asi-002", suggestionId: "ai-002", sourceId: "AI signal source id 2", sourceFamily: "AI signal source family 2", sourceKind: "MODEL_CLASSIFIER", verdict: "CONTRADICTS", evidence: "{}" },
  { id: "asi-003", suggestionId: "ai-003", sourceId: "AI signal source id 3", sourceFamily: "AI signal source family 3", sourceKind: "RULE_CHECK", verdict: "INCONCLUSIVE", evidence: "{}" },
]

export const entity: Entity<AiSignal> = {
  name: 'aiSignal',
  rows: aiSignals,
  spec: aiSignalSpec,
  rules: [],
  relations: [
    { field: 'suggestionId', to: 'aiSuggestion' },
  ],
}
