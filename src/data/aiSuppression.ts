/**
 * AiSuppression — AI output that is hidden.
 * Generated from the BhoomiPe project hub (Tables and fields; source: AI Assistance for Internal Review).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const AI_SUPPRESSION_SCOPES = ['SUGGESTION', 'SUGGESTION_TYPE', 'SURFACE'] as const
export const AI_SUPPRESSION_SURFACES = ['SUGGESTION_TYPE', 'SURFACE'] as const

/** TODO(real): the hub gives no values for suggestion_type — free text until engineering fixes the enum. */
export type AiSuppression = {
  id: string
  scope: (typeof AI_SUPPRESSION_SCOPES)[number]
  suggestionId: string
  surface: (typeof AI_SUPPRESSION_SURFACES)[number] | ''
  suggestionType: string
  reason: string
  incidentId: string
  createdBy: string
  createdAt: string
  liftedBy: string
  liftedAt: string
}

export const aiSuppressionSpec: EntitySpec = {
  scope: { label: "Scope", required: true, enum: AI_SUPPRESSION_SCOPES },
  suggestionId: { label: "Suggestion" },
  surface: { label: "Surface", enum: AI_SUPPRESSION_SURFACES },
  suggestionType: { label: "Suggestion type" },
  reason: { label: "Reason", required: true, min: 20 },
  incidentId: { label: "Incident" },
  createdBy: { label: "Created by", required: true },
  createdAt: { label: "Created at", required: true },
  liftedBy: { label: "Lifted by" },
  liftedAt: { label: "Lifted at" },
  id: { label: 'Id', required: true },
}

export const aiSuppressionMeta: EntityMeta = {
  key: 'aiSuppression',
  table: 'AiSuppression',
  label: "AI suppression",
  labelPlural: "AI suppressions",
  titleField: 'id',
  spec: aiSuppressionSpec,
  fields: [
    { key: 'scope', input: 'select', options: AI_SUPPRESSION_SCOPES },
    { key: 'suggestionId', input: 'ref', ref: 'aiSuggestion' },
    { key: 'surface', input: 'select', options: AI_SUPPRESSION_SURFACES },
    { key: 'suggestionType', input: 'text' },
    { key: 'reason', input: 'textarea' },
    { key: 'incidentId', input: 'ref', ref: 'accessIncident' },
    { key: 'createdBy', input: 'ref', ref: 'account', locked: true },
    { key: 'createdAt', input: 'datetime', locked: true },
    { key: 'liftedBy', input: 'ref', ref: 'employee', locked: true },
    { key: 'liftedAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['ai-assistance-for-internal-review'],
  idPrefix: 'asi2',
}

export const aiSuppressions: AiSuppression[] = [
  { id: "asi2-001", scope: "SUGGESTION", suggestionId: "ai-001", surface: "SUGGESTION_TYPE", suggestionType: "", reason: "Checked against the ROR and seller documents.", incidentId: "aic-001", createdBy: "acc-001", createdAt: "2026-11-28T05:30:00.000Z", liftedBy: "emp-001", liftedAt: "2026-11-28T05:30:00.000Z" },
  { id: "asi2-002", scope: "SUGGESTION_TYPE", suggestionId: "ai-002", surface: "SURFACE", suggestionType: "", reason: "Duplicate of an earlier entry; merged.", incidentId: "aic-002", createdBy: "acc-002", createdAt: "2026-12-04T09:15:00.000Z", liftedBy: "emp-002", liftedAt: "2026-12-04T09:15:00.000Z" },
  { id: "asi2-003", scope: "SURFACE", suggestionId: "ai-003", surface: "SUGGESTION_TYPE", suggestionType: "", reason: "Customer asked by phone; recorded by support.", incidentId: "aic-003", createdBy: "acc-003", createdAt: "2026-12-11T11:40:00.000Z", liftedBy: "emp-003", liftedAt: "" },
]

export const entity: Entity<AiSuppression> = {
  name: 'aiSuppression',
  rows: aiSuppressions,
  spec: aiSuppressionSpec,
  rules: [],
  relations: [
    { field: 'suggestionId', to: 'aiSuggestion' },
    { field: 'incidentId', to: 'accessIncident' },
    { field: 'createdBy', to: 'account' },
    { field: 'liftedBy', to: 'employee' },
  ],
}
