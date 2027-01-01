/**
 * AiSuggestionView — Who saw a suggestion.
 * Generated from the BhoomiPe project hub (Tables and fields; source: AI Assistance for Internal Review).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type AiSuggestionView = {
  id: string
  suggestionId: string
  userId: string
  firstViewedAt: string
}

export const aiSuggestionViewSpec: EntitySpec = {
  suggestionId: { label: "Suggestion", required: true },
  userId: { label: "User", required: true },
  firstViewedAt: { label: "First viewed at", required: true },
  id: { label: 'Id', required: true },
}

export const aiSuggestionViewMeta: EntityMeta = {
  key: 'aiSuggestionView',
  table: 'AiSuggestionView',
  label: "AI suggestion view",
  labelPlural: "AI suggestion views",
  titleField: 'id',
  spec: aiSuggestionViewSpec,
  fields: [
    { key: 'suggestionId', input: 'ref', ref: 'aiSuggestion' },
    { key: 'userId', input: 'ref', ref: 'account' },
    { key: 'firstViewedAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['ai-assistance-for-internal-review'],
  idPrefix: 'asv',
}

export const aiSuggestionViews: AiSuggestionView[] = [
  { id: "asv-001", suggestionId: "ai-001", userId: "acc-001", firstViewedAt: "2026-11-28T05:30:00.000Z" },
  { id: "asv-002", suggestionId: "ai-002", userId: "acc-002", firstViewedAt: "2026-12-04T09:15:00.000Z" },
  { id: "asv-003", suggestionId: "ai-003", userId: "acc-003", firstViewedAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<AiSuggestionView> = {
  name: 'aiSuggestionView',
  rows: aiSuggestionViews,
  spec: aiSuggestionViewSpec,
  rules: [],
  relations: [
    { field: 'suggestionId', to: 'aiSuggestion' },
    { field: 'userId', to: 'account' },
  ],
}
