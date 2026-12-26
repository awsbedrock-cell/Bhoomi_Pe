/**
 * AttributionDisputeClaim — The claims involved in a dispute.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Broker Attribution Dispute Resolution).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

export const ATTRIBUTION_DISPUTE_CLAIM_OUTCOMES = ['WINNER', 'LOSER', 'SPLIT'] as const

export type AttributionDisputeClaim = {
  disputeId: string
  claimId: string
  outcome: (typeof ATTRIBUTION_DISPUTE_CLAIM_OUTCOMES)[number] | ''
}

export const attributionDisputeClaimSpec: EntitySpec = {
  disputeId: { label: "Dispute", required: true },
  claimId: { label: "Claim", required: true },
  outcome: { label: "Outcome", enum: ATTRIBUTION_DISPUTE_CLAIM_OUTCOMES },
}

export const attributionDisputeClaimMeta: EntityMeta = {
  key: 'attributionDisputeClaim',
  table: 'AttributionDisputeClaim',
  label: "Attribution dispute claim",
  labelPlural: "Attribution dispute claims",
  titleField: 'id',
  spec: attributionDisputeClaimSpec,
  fields: [
    { key: 'disputeId', input: 'ref', ref: 'attributionDispute' },
    { key: 'claimId', input: 'ref', ref: 'attributionClaim' },
    { key: 'outcome', input: 'select', options: ATTRIBUTION_DISPUTE_CLAIM_OUTCOMES },
  ],
  transitions: [],
  rules: [],
  prd: ['broker-attribution-dispute-resolution'],
  idPrefix: 'adc',
}

export const attributionDisputeClaims: AttributionDisputeClaim[] = [
  { disputeId: "dsp-001", claimId: "clm-001", outcome: "WINNER" },
  { disputeId: "dsp-002", claimId: "clm-002", outcome: "LOSER" },
  { disputeId: "dsp-001", claimId: "clm-003", outcome: "SPLIT" },
]
