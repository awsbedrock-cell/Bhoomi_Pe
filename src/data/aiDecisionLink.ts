/**
 * AiDecisionLink — Links a suggestion to the human decision.
 * Generated from the BhoomiPe project hub (Tables and fields; source: AI Assistance for Internal Review).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const AI_DECISION_LINK_DECISION_TYPES = ['VERIFICATION', 'DOCUMENT_REVIEW', 'MEDIA_REVIEW', 'COMPLAINT_DECISION'] as const

export type AiDecisionLink = {
  id: string
  decisionType: (typeof AI_DECISION_LINK_DECISION_TYPES)[number]
  decisionId: string
  suggestionId: string
  deciderId: string
  viewedByDecider: boolean
  actionsSnapshot: string
  linkedAt: string
}

export const aiDecisionLinkSpec: EntitySpec = {
  decisionType: { label: "Decision type", required: true, enum: AI_DECISION_LINK_DECISION_TYPES },
  decisionId: { label: "Decision", required: true },
  suggestionId: { label: "Suggestion" },
  deciderId: { label: "Decider", required: true },
  viewedByDecider: { label: "Viewed by decider" },
  actionsSnapshot: { label: "Actions snapshot" },
  linkedAt: { label: "Linked at", required: true },
  id: { label: 'Id', required: true },
}

export const aiDecisionLinkMeta: EntityMeta = {
  key: 'aiDecisionLink',
  table: 'AiDecisionLink',
  label: "AI decision link",
  labelPlural: "AI decision links",
  titleField: 'id',
  spec: aiDecisionLinkSpec,
  fields: [
    { key: 'decisionType', input: 'select', options: AI_DECISION_LINK_DECISION_TYPES },
    { key: 'decisionId', input: 'ref', ref: 'verificationDecision' },
    { key: 'suggestionId', input: 'ref', ref: 'aiSuggestion' },
    { key: 'deciderId', input: 'ref', ref: 'account' },
    { key: 'viewedByDecider', input: 'checkbox' },
    { key: 'actionsSnapshot', input: 'readonly', locked: true },
    { key: 'linkedAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['ai-assistance-for-internal-review'],
  idPrefix: 'adl',
}

export const aiDecisionLinks: AiDecisionLink[] = [
  { id: "adl-001", decisionType: "VERIFICATION", decisionId: "vd-001", suggestionId: "ai-001", deciderId: "acc-001", viewedByDecider: false, actionsSnapshot: "{}", linkedAt: "2026-11-28T05:30:00.000Z" },
  { id: "adl-002", decisionType: "DOCUMENT_REVIEW", decisionId: "vd-002", suggestionId: "ai-002", deciderId: "acc-002", viewedByDecider: false, actionsSnapshot: "{}", linkedAt: "2026-12-04T09:15:00.000Z" },
  { id: "adl-003", decisionType: "MEDIA_REVIEW", decisionId: "vd-003", suggestionId: "ai-003", deciderId: "acc-003", viewedByDecider: false, actionsSnapshot: "{}", linkedAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<AiDecisionLink> = {
  name: 'aiDecisionLink',
  rows: aiDecisionLinks,
  spec: aiDecisionLinkSpec,
  rules: [],
  relations: [
    { field: 'decisionId', to: 'verificationDecision' },
    { field: 'suggestionId', to: 'aiSuggestion' },
    { field: 'deciderId', to: 'account' },
  ],
}
