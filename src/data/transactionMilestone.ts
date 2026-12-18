/** TransactionMilestone — booking-to-registration tracker; BhoomiPe holds no escrow in Phase 1 (Booking-to-Registration Milestone Tracker). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

export const MILESTONE_STAGES = ['INTERESTED', 'SITE_VISIT_DONE', 'NEGOTIATION', 'BOOKING_INITIATED', 'AGREEMENT', 'REGISTERED', 'CLOSED', 'DROPPED'] as const
export const DROP_REASONS = ['PRICE_MISMATCH', 'DOCUMENT_ISSUE', 'FAMILY_DECISION', 'FINANCING_FAILED', 'BOUGHT_ELSEWHERE', 'SELLER_WITHDREW', 'OTHER'] as const
export const GATE_RESULTS = ['PASS', 'WARN', 'FAIL', 'BLOCKED'] as const

export type TransactionMilestone = {
  id: string
  leadId: string
  listingId: string
  buyerId: string
  brokerAttributionId: string
  stage: (typeof MILESTONE_STAGES)[number]
  stale: boolean
  note: string
  nextAction: string
  nextActionOwner: string
  dropReason: (typeof DROP_REASONS)[number] | ''
  documentGate: (typeof GATE_RESULTS)[number]
  disputeGate: (typeof GATE_RESULTS)[number]
  visitGate: (typeof GATE_RESULTS)[number]
  paymentGate: (typeof GATE_RESULTS)[number]
  estimatedNextContact: string
  createdAt: string
  updatedAt: string
}

export const transactionMilestoneSpec: EntitySpec = {
  leadId: { label: 'Lead', required: true },
  listingId: { label: 'Listing', required: true },
  note: { label: 'Note', max: 2000 },
  nextAction: { label: 'Next action', max: 500 },
  nextActionOwner: { label: 'Next action owner', max: 100 },
  dropReason: { label: 'Drop reason', enum: DROP_REASONS },
}

const STAFF = ['SUPPORT', 'ADMIN'] as const
const stepGuards = [
  { field: 'note', op: 'minLength', value: 10, message: 'Every stage change needs a note of at least 10 characters (BR-001)' },
  { field: 'nextAction', op: 'minLength', value: 3, message: 'Every stage change needs a next action (BR-001)' },
  { field: 'nextActionOwner', op: 'minLength', value: 2, message: 'Name the owner of the next action (BR-001)' },
] as const
const stepInputs = ['note', 'nextAction', 'nextActionOwner'] as const
const stamp = { updatedAt: { now: true } } as const

export const transactionMilestoneMeta: EntityMeta = {
  key: 'transactionMilestone',
  label: 'Transaction milestone',
  labelPlural: 'Transaction milestones',
  titleField: 'listingId',
  statusField: 'stage',
  spec: transactionMilestoneSpec,
  fields: [
    { key: 'leadId', input: 'ref', ref: 'buyerLead', locked: true },
    { key: 'listingId', input: 'ref', ref: 'listing', locked: true },
    { key: 'buyerId', input: 'ref', ref: 'account', locked: true },
    { key: 'brokerAttributionId', input: 'ref', ref: 'attributionClaim', locked: true },
    { key: 'stage', input: 'readonly', locked: true },
    { key: 'documentGate', input: 'select', options: GATE_RESULTS, staffOnly: true },
    { key: 'disputeGate', input: 'select', options: GATE_RESULTS, staffOnly: true },
    { key: 'visitGate', input: 'select', options: GATE_RESULTS, staffOnly: true },
    { key: 'paymentGate', input: 'readonly', locked: true },
    { key: 'note', input: 'textarea', locked: true },
    { key: 'nextAction', input: 'text', locked: true },
    { key: 'nextActionOwner', input: 'text', locked: true },
    { key: 'estimatedNextContact', input: 'datetime' },
    { key: 'dropReason', input: 'select', options: DROP_REASONS, locked: true },
  ],
  transitions: [
    { action: 'visit_done', label: 'Site visit done', from: ['INTERESTED'], to: 'SITE_VISIT_DONE', actors: STAFF, inputs: stepInputs, guards: stepGuards, set: stamp, prdRef: 'Milestone §17' },
    { action: 'negotiate', label: 'Start negotiation', from: ['INTERESTED', 'SITE_VISIT_DONE', 'BOOKING_INITIATED'], to: 'NEGOTIATION', actors: STAFF, inputs: stepInputs, guards: stepGuards, set: stamp, prdRef: 'Milestone §17 (step-back from booking allowed)' },
    { action: 'initiate_booking', label: 'Initiate booking', from: ['NEGOTIATION'], to: 'BOOKING_INITIATED', actors: STAFF, inputs: stepInputs, guards: [
      ...stepGuards,
      { field: 'documentGate', op: 'neq', value: 'FAIL', message: 'Document gate fails: a required document is missing or rejected (BR-003)' },
      { field: 'disputeGate', op: 'neq', value: 'FAIL', message: 'Dispute gate fails: there is an active attribution dispute (BR-003)' },
    ], set: stamp, tone: 'primary', prdRef: 'Milestone BR-003 gate checks' },
    { action: 'agreement', label: 'Sale agreement signed', from: ['BOOKING_INITIATED'], to: 'AGREEMENT', actors: STAFF, inputs: stepInputs, guards: [...stepGuards, { field: 'paymentGate', op: 'eq', value: 'PASS', message: 'Payment gate BLOCKED: no active payment process for this listing (PD-001, BR-002) — no admin override' }], set: stamp, prdRef: 'Milestone PD-001' },
    { action: 'registered', label: 'Registration done', from: ['AGREEMENT'], to: 'REGISTERED', actors: STAFF, inputs: stepInputs, guards: stepGuards, set: stamp, prdRef: 'Milestone §17' },
    { action: 'close', label: 'Close deal', from: ['REGISTERED'], to: 'CLOSED', actors: STAFF, inputs: stepInputs, guards: stepGuards, set: stamp, prdRef: 'Milestone §17' },
    { action: 'drop', label: 'Drop deal', from: ['INTERESTED', 'SITE_VISIT_DONE', 'NEGOTIATION', 'BOOKING_INITIATED', 'AGREEMENT', 'REGISTERED'], to: 'DROPPED', actors: STAFF, inputs: ['dropReason', ...stepInputs], guards: [{ field: 'dropReason', op: 'truthy', message: 'Pick a drop reason' }, ...stepGuards], set: stamp, tone: 'danger', prdRef: 'Milestone: DROPPED is terminal and needs drop_reason' },
  ],
  rules: [
    { kind: 'guard', id: 'ms-drop-reason', when: [{ field: 'stage', op: 'eq', value: 'DROPPED' }], require: [{ field: 'dropReason', op: 'truthy' }], message: 'A dropped deal needs a drop reason', prdRef: 'TransactionMilestone.drop_reason' },
    { kind: 'compute', id: 'ms-buyer-label', field: 'buyerStageLabel', label: 'Stage (buyer view)', cases: [
      { when: [{ field: 'stage', op: 'eq', value: 'INTERESTED' }], value: { literal: 'Interest registered' } },
      { when: [{ field: 'stage', op: 'eq', value: 'SITE_VISIT_DONE' }], value: { literal: 'Site visit done' } },
      { when: [{ field: 'stage', op: 'eq', value: 'NEGOTIATION' }], value: { literal: 'Negotiating' } },
      { when: [{ field: 'stage', op: 'eq', value: 'BOOKING_INITIATED' }], value: { literal: 'Booking in progress' } },
      { when: [{ field: 'stage', op: 'eq', value: 'AGREEMENT' }], value: { literal: 'Agreement signed' } },
      { when: [{ field: 'stage', op: 'eq', value: 'REGISTERED' }], value: { literal: 'Registered' } },
      { when: [{ field: 'stage', op: 'eq', value: 'CLOSED' }], value: { literal: 'Completed' } },
    ], otherwise: { literal: 'Stopped' }, prdRef: 'Milestone buyer-facing view' },
  ],
  prd: ['buyer-booking-milestone'],
  idPrefix: 'mil',
}

export const transactionMilestones: TransactionMilestone[] = [
  { id: 'mil-001', leadId: 'led-002', listingId: 'lst-002', buyerId: 'acc-005', brokerAttributionId: 'clm-002', stage: 'NEGOTIATION', stale: false, note: 'Buyer offered 10% below the expected price; owner considering.', nextAction: 'Call owner with counter-offer', nextActionOwner: 'Rohit (Support)', dropReason: '', documentGate: 'PASS', disputeGate: 'PASS', visitGate: 'PASS', paymentGate: 'BLOCKED', estimatedNextContact: '2026-12-20T06:00:00.000Z', createdAt: '2026-11-25T08:01:00.000Z', updatedAt: '2026-12-10T06:00:00.000Z' },
  { id: 'mil-002', leadId: 'led-007', listingId: 'lst-001', buyerId: 'acc-002', brokerAttributionId: '', stage: 'SITE_VISIT_DONE', stale: false, note: 'Visit completed on 6 Dec; buyer wants the EC before negotiating.', nextAction: 'Deliver EC via document request', nextActionOwner: 'Rohit (Support)', dropReason: '', documentGate: 'WARN', disputeGate: 'PASS', visitGate: 'PASS', paymentGate: 'BLOCKED', estimatedNextContact: '2026-12-19T06:00:00.000Z', createdAt: '2026-12-14T10:01:00.000Z', updatedAt: '2026-12-14T10:30:00.000Z' },
]
