/**
 * AiSuggestionAction — What the reviewer did with it.
 * Generated from the BhoomiPe project hub (Tables and fields; source: AI Assistance for Internal Review).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const AI_SUGGESTION_ACTION_ACTIONS = ['CONFIRMED', 'CORRECTED', 'DISMISSED', 'REPORTED'] as const

/** TODO(real): the hub gives no values for reason_code — free text until engineering fixes the enum. */
export type AiSuggestionAction = {
  id: string
  suggestionId: string
  itemKey: string
  action: (typeof AI_SUGGESTION_ACTION_ACTIONS)[number]
  correctedValue: string
  reasonCode: string
  note: string
  patternKey: string
  actorId: string
  createdAt: string
}

export const aiSuggestionActionSpec: EntitySpec = {
  suggestionId: { label: "Suggestion", required: true },
  itemKey: { label: "Item key" },
  action: { label: "Action", required: true, enum: AI_SUGGESTION_ACTION_ACTIONS },
  correctedValue: { label: "Corrected value" },
  reasonCode: { label: "Reason code" },
  note: { label: "Note" },
  patternKey: { label: "Pattern key", required: true },
  actorId: { label: "Actor", required: true },
  createdAt: { label: "Created at", required: true },
  id: { label: 'Id', required: true },
}

export const aiSuggestionActionMeta: EntityMeta = {
  key: 'aiSuggestionAction',
  table: 'AiSuggestionAction',
  label: "AI suggestion action",
  labelPlural: "AI suggestion actions",
  titleField: 'id',
  spec: aiSuggestionActionSpec,
  fields: [
    { key: 'suggestionId', input: 'ref', ref: 'aiSuggestion' },
    { key: 'itemKey', input: 'text' },
    { key: 'action', input: 'select', options: AI_SUGGESTION_ACTION_ACTIONS },
    { key: 'correctedValue', input: 'readonly', locked: true },
    { key: 'reasonCode', input: 'text' },
    { key: 'note', input: 'textarea', staffOnly: true },
    { key: 'patternKey', input: 'text' },
    { key: 'actorId', input: 'ref', ref: 'account' },
    { key: 'createdAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['ai-assistance-for-internal-review'],
  idPrefix: 'asa',
}

export const aiSuggestionActions: AiSuggestionAction[] = [
  { id: "asa-001", suggestionId: "ai-001", itemKey: "aisuggestionaction_1", action: "CONFIRMED", correctedValue: "{}", reasonCode: "", note: "Called the buyer; will visit on Saturday.", patternKey: "aisuggestionaction_1", actorId: "acc-001", createdAt: "2026-11-28T05:30:00.000Z" },
  { id: "asa-002", suggestionId: "ai-002", itemKey: "aisuggestionaction_2", action: "CORRECTED", correctedValue: "{}", reasonCode: "", note: "Owner confirmed boundary stones on the north side.", patternKey: "aisuggestionaction_2", actorId: "acc-002", createdAt: "2026-12-04T09:15:00.000Z" },
  { id: "asa-003", suggestionId: "ai-003", itemKey: "aisuggestionaction_3", action: "DISMISSED", correctedValue: "{}", reasonCode: "", note: "Waiting for the clear scan from the seller.", patternKey: "aisuggestionaction_3", actorId: "acc-003", createdAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<AiSuggestionAction> = {
  name: 'aiSuggestionAction',
  rows: aiSuggestionActions,
  spec: aiSuggestionActionSpec,
  rules: [],
  relations: [
    { field: 'suggestionId', to: 'aiSuggestion' },
    { field: 'actorId', to: 'account' },
  ],
}
