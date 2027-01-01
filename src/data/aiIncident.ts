/**
 * AiIncident — Unsafe or unfair AI output reported.
 * Generated from the BhoomiPe project hub (Tables and fields; source: AI Assistance for Internal Review).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const AI_INCIDENT_TYPES = ['SCOPE_ERROR', 'HALLUCINATION', 'UNSAFE_OUTPUT', 'OTHER'] as const
export const AI_INCIDENT_SOURCES = ['REVIEWER', 'ADMIN', 'SYSTEM'] as const
export const AI_INCIDENT_STATUSES = ['OPEN', 'REVIEWED', 'CLOSED'] as const

/** TODO(real): the hub gives no values for decision_type — free text until engineering fixes the enum. */
export type AiIncident = {
  id: string
  type: (typeof AI_INCIDENT_TYPES)[number]
  source: (typeof AI_INCIDENT_SOURCES)[number]
  suggestionId: string
  decisionType: string
  decisionId: string
  description: string
  reportedBy: string
  status: (typeof AI_INCIDENT_STATUSES)[number]
  reviewedBy: string
  resolutionNote: string
  createdAt: string
}

export const aiIncidentSpec: EntitySpec = {
  type: { label: "Type", required: true, enum: AI_INCIDENT_TYPES },
  source: { label: "Source", required: true, enum: AI_INCIDENT_SOURCES },
  suggestionId: { label: "Suggestion" },
  decisionType: { label: "Decision type" },
  decisionId: { label: "Decision" },
  description: { label: "Description", required: true, min: 10, max: 2000 },
  reportedBy: { label: "Reported by" },
  status: { label: "Status", required: true, enum: AI_INCIDENT_STATUSES },
  reviewedBy: { label: "Reviewed by" },
  resolutionNote: { label: "Resolution note" },
  createdAt: { label: "Created at", required: true },
  id: { label: 'Id', required: true },
}

export const aiIncidentMeta: EntityMeta = {
  key: 'aiIncident',
  table: 'AiIncident',
  label: "AI incident",
  labelPlural: "AI incidents",
  titleField: 'type',
  statusField: 'status',
  spec: aiIncidentSpec,
  fields: [
    { key: 'type', input: 'select', options: AI_INCIDENT_TYPES },
    { key: 'source', input: 'select', options: AI_INCIDENT_SOURCES },
    { key: 'suggestionId', input: 'ref', ref: 'aiSuggestion' },
    { key: 'decisionType', input: 'text' },
    { key: 'decisionId', input: 'ref', ref: 'verificationDecision' },
    { key: 'description', input: 'textarea' },
    { key: 'reportedBy', input: 'ref', ref: 'employee', locked: true },
    { key: 'status', input: 'select', options: AI_INCIDENT_STATUSES, locked: true },
    { key: 'reviewedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'resolutionNote', input: 'textarea' },
    { key: 'createdAt', input: 'datetime', locked: true },
  ],
  transitions: [
    { action: 'close', label: 'Close', from: ['REVIEWED'], to: 'CLOSED', actors: ['ADMIN'], tone: 'primary', prdRef: 'AI Assist TR-017' },
    { action: 'review', label: 'Mark as reviewed', from: ['OPEN'], to: 'REVIEWED', actors: ['ADMIN'], inputs: ['resolutionNote'], guards: [{ field: 'resolutionNote', op: 'minLength', value: 10, message: 'Write what you found (at least 10 characters)' }], set: { reviewedBy: { field: '_actorId' } }, prdRef: 'AI Assist TR-017' },
  ],
  rules: [],
  prd: ['ai-assistance-for-internal-review'],
  idPrefix: 'aii',
}

export const aiIncidents: AiIncident[] = [
  { id: "aii-001", type: "SCOPE_ERROR", source: "REVIEWER", suggestionId: "ai-001", decisionType: "", decisionId: "vd-001", description: "Boundary stone missing near the road side.", reportedBy: "emp-001", status: "OPEN", reviewedBy: "acc-001", resolutionNote: "Called the buyer; will visit on Saturday.", createdAt: "2026-11-28T05:30:00.000Z" },
  { id: "aii-002", type: "HALLUCINATION", source: "ADMIN", suggestionId: "ai-002", decisionType: "", decisionId: "vd-002", description: "Buyer reported the plot size differs from the ROR.", reportedBy: "emp-002", status: "REVIEWED", reviewedBy: "acc-002", resolutionNote: "Owner confirmed boundary stones on the north side.", createdAt: "2026-12-04T09:15:00.000Z" },
  { id: "aii-003", type: "UNSAFE_OUTPUT", source: "SYSTEM", suggestionId: "ai-003", decisionType: "", decisionId: "vd-003", description: "Partner asked for documents outside the agreed list.", reportedBy: "emp-003", status: "CLOSED", reviewedBy: "acc-003", resolutionNote: "Waiting for the clear scan from the seller.", createdAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<AiIncident> = {
  name: 'aiIncident',
  rows: aiIncidents,
  spec: aiIncidentSpec,
  rules: [],
  relations: [
    { field: 'suggestionId', to: 'aiSuggestion' },
    { field: 'decisionId', to: 'verificationDecision' },
    { field: 'reportedBy', to: 'employee' },
    { field: 'reviewedBy', to: 'account' },
  ],
}
