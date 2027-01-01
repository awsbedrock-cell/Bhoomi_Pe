/**
 * MilestoneGateCheck — The checks made at booking.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Booking-to-Registration Milestone Tracker).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const MILESTONE_GATE_CHECK_DOCUMENT_GATES = ['PASS', 'WARN', 'FAIL'] as const
export const MILESTONE_GATE_CHECK_DISPUTE_GATES = ['PASS', 'WARN', 'FAIL'] as const
export const MILESTONE_GATE_CHECK_VISIT_GATES = ['PASS', 'WARN'] as const
export const MILESTONE_GATE_CHECK_PAYMENT_GATES = ['APPROVED', 'BLOCKED'] as const

export type MilestoneGateCheck = {
  id: string
  milestoneId: string
  transitionId: string
  documentGate: (typeof MILESTONE_GATE_CHECK_DOCUMENT_GATES)[number]
  disputeGate: (typeof MILESTONE_GATE_CHECK_DISPUTE_GATES)[number]
  visitGate: (typeof MILESTONE_GATE_CHECK_VISIT_GATES)[number]
  paymentGate: (typeof MILESTONE_GATE_CHECK_PAYMENT_GATES)[number]
  checkedAt: string
}

export const milestoneGateCheckSpec: EntitySpec = {
  milestoneId: { label: "Milestone", required: true },
  transitionId: { label: "Transition", required: true },
  documentGate: { label: "Document gate", required: true, enum: MILESTONE_GATE_CHECK_DOCUMENT_GATES },
  disputeGate: { label: "Dispute gate", required: true, enum: MILESTONE_GATE_CHECK_DISPUTE_GATES },
  visitGate: { label: "Visit gate", required: true, enum: MILESTONE_GATE_CHECK_VISIT_GATES },
  paymentGate: { label: "Payment gate", required: true, enum: MILESTONE_GATE_CHECK_PAYMENT_GATES },
  checkedAt: { label: "Checked at", required: true },
  id: { label: 'Id', required: true },
}

export const milestoneGateCheckMeta: EntityMeta = {
  key: 'milestoneGateCheck',
  table: 'MilestoneGateCheck',
  label: "Milestone gate check",
  labelPlural: "Milestone gate checks",
  titleField: 'id',
  spec: milestoneGateCheckSpec,
  fields: [
    { key: 'milestoneId', input: 'ref', ref: 'transactionMilestone' },
    { key: 'transitionId', input: 'ref', ref: 'milestoneTransitionLog' },
    { key: 'documentGate', input: 'select', options: MILESTONE_GATE_CHECK_DOCUMENT_GATES },
    { key: 'disputeGate', input: 'select', options: MILESTONE_GATE_CHECK_DISPUTE_GATES },
    { key: 'visitGate', input: 'select', options: MILESTONE_GATE_CHECK_VISIT_GATES },
    { key: 'paymentGate', input: 'select', options: MILESTONE_GATE_CHECK_PAYMENT_GATES },
    { key: 'checkedAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['booking-to-registration-milestone-tracker'],
  idPrefix: 'mgc',
}

export const milestoneGateChecks: MilestoneGateCheck[] = [
  { id: "mgc-001", milestoneId: "mil-001", transitionId: "mtl-001", documentGate: "PASS", disputeGate: "PASS", visitGate: "PASS", paymentGate: "APPROVED", checkedAt: "2026-11-28T05:30:00.000Z" },
  { id: "mgc-002", milestoneId: "mil-002", transitionId: "mtl-002", documentGate: "WARN", disputeGate: "FAIL", visitGate: "WARN", paymentGate: "BLOCKED", checkedAt: "2026-12-04T09:15:00.000Z" },
  { id: "mgc-003", milestoneId: "mil-003", transitionId: "mtl-003", documentGate: "FAIL", disputeGate: "PASS", visitGate: "PASS", paymentGate: "APPROVED", checkedAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<MilestoneGateCheck> = {
  name: 'milestoneGateCheck',
  rows: milestoneGateChecks,
  spec: milestoneGateCheckSpec,
  rules: [],
  relations: [
    { field: 'milestoneId', to: 'transactionMilestone' },
    { field: 'transitionId', to: 'milestoneTransitionLog' },
  ],
}
