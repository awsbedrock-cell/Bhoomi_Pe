/** TransactionMilestone — booking-to-registration tracker; BhoomiPe holds no escrow in Phase 1 (Booking-to-Registration Milestone Tracker). */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const MILESTONE_STAGES = ['INTERESTED', 'SITE_VISIT_DONE', 'NEGOTIATION', 'BOOKING_INITIATED', 'AGREEMENT', 'REGISTERED', 'CLOSED', 'DROPPED'] as const
export const DROP_REASONS = ['PRICE_MISMATCH', 'DOCUMENT_ISSUE', 'FAMILY_DECISION', 'FINANCING_FAILED', 'BOUGHT_ELSEWHERE', 'SELLER_WITHDREW', 'OTHER'] as const
export const GATE_RESULTS = ['PASS', 'WARN', 'FAIL', 'BLOCKED'] as const
export const BLOCKER_TYPES = ['DOCUMENT_PENDING', 'TITLE_QUESTION', 'BUYER_FINANCING', 'FAMILY_APPROVAL', 'OWNER_UNAVAILABLE', 'PRICE_GAP'] as const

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
  blockers: (typeof BLOCKER_TYPES)[number][]
  documentGate: (typeof GATE_RESULTS)[number]
  disputeGate: (typeof GATE_RESULTS)[number]
  visitGate: (typeof GATE_RESULTS)[number]
  paymentGate: (typeof GATE_RESULTS)[number]
  estimatedNextContact: string
  agreedPriceInr: number | null
  agreedOn: string
  agreedPriceRecordedBy: string
  priceDisputed: boolean
  priceDisputeNote: string
  ownerKycStatus: 'NOT_CAPTURED' | 'CAPTURED'
  ownerKycRef: string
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
  agreedPriceInr: { label: 'Agreed price (INR)', type: 'number', min: 1 },
  agreedOn: { label: 'Agreed on', type: 'date' },
  priceDisputeNote: { label: 'What is wrong with the price?', max: 500 },
  ownerKycRef: { label: 'Owner KYC reference (masked)', max: 40 },
  id: { label: 'Id', required: true },
  buyerId: { label: 'Buyer' },
  brokerAttributionId: { label: 'Broker attribution' },
  stage: { label: 'Stage', enum: MILESTONE_STAGES },
  stale: { label: 'Stale' },
  blockers: { label: 'Blockers' },
  documentGate: { label: 'Document gate', enum: GATE_RESULTS },
  disputeGate: { label: 'Dispute gate', enum: GATE_RESULTS },
  visitGate: { label: 'Visit gate', enum: GATE_RESULTS },
  paymentGate: { label: 'Payment gate', enum: GATE_RESULTS },
  estimatedNextContact: { label: 'Estimated next contact' },
  agreedPriceRecordedBy: { label: 'Agreed price recorded by' },
  priceDisputed: { label: 'Price disputed' },
  ownerKycStatus: { label: 'Owner kyc status' },
  createdAt: { label: 'Created at', type: 'date' },
  updatedAt: { label: 'Updated at', type: 'date' },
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
  table: 'TransactionMilestone',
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
    { key: 'blockers', input: 'multiselect', options: BLOCKER_TYPES, staffOnly: true },
    { key: 'agreedPriceInr', input: 'money', staffOnly: true, locked: true },
    { key: 'agreedOn', input: 'date', staffOnly: true, locked: true },
    { key: 'agreedPriceRecordedBy', input: 'text', staffOnly: true, locked: true },
    { key: 'priceDisputed', input: 'checkbox', staffOnly: true, locked: true },
    { key: 'priceDisputeNote', input: 'textarea', staffOnly: true, locked: true },
    { key: 'ownerKycStatus', input: 'readonly', staffOnly: true, locked: true },
    { key: 'ownerKycRef', input: 'text', staffOnly: true, locked: true },
  ],
  transitions: [
    { action: 'override_checks', label: 'Go on in spite of a failed check', from: ['NEGOTIATION', 'BOOKING_INITIATED'], to: { field: 'stage' }, actors: ['ADMIN'], guards: [{ field: '_reason', op: 'minLength', value: 20, message: 'Give a reason of at least 20 characters' }], ask: [{ key: '_reason', label: 'Why it is safe to go on', input: 'textarea' }], set: { documentGate: { literal: 'WARN' }, disputeGate: { literal: 'WARN' }, updatedAt: { now: true } }, effects: [{ kind: 'create', entity: 'milestoneGateCheck', values: { milestoneId: { field: 'id' }, transitionId: { literal: '' }, documentGate: { literal: 'WARN' }, disputeGate: { literal: 'WARN' }, visitGate: { field: 'visitGate' }, paymentGate: { literal: 'BLOCKED' }, checkedAt: { now: true } }, saveAs: '_checkId' }, { kind: 'create', entity: 'gateCheckOverride', values: { gateCheckId: { field: '_checkId' }, gate: { literal: 'DOCUMENT' }, adminId: { field: '_actorId' }, reason: { field: '_reason' } } }], tone: 'danger', prdRef: 'Milestone PD-002' },
    { action: 'visit_done', label: 'Site visit done', from: ['INTERESTED'], to: 'SITE_VISIT_DONE', actors: STAFF, inputs: stepInputs, guards: stepGuards, set: stamp, prdRef: 'Milestone §17' },
    { action: 'negotiate', label: 'Start negotiation', from: ['INTERESTED', 'SITE_VISIT_DONE', 'BOOKING_INITIATED'], to: 'NEGOTIATION', actors: STAFF, inputs: stepInputs, guards: stepGuards, set: stamp, prdRef: 'Milestone §17 (step-back from booking allowed)' },
    { action: 'initiate_booking', label: 'Initiate booking', from: ['NEGOTIATION'], to: 'BOOKING_INITIATED', actors: STAFF, inputs: stepInputs, guards: [
      ...stepGuards,
      { field: 'agreedPriceInr', op: 'truthy', message: 'Record the agreed price first — the listing’s broker or owner records it after negotiating offline (PD-006)' },
      { field: 'priceDisputed', op: 'falsy', message: 'The buyer disputed the recorded price. Support must check it before the deal moves on (PD-006)' },
      { field: 'documentGate', op: 'neq', value: 'FAIL', message: 'The document check failed. An Admin can override it with a reason (PD-002)' },
      { field: 'disputeGate', op: 'neq', value: 'FAIL', message: 'The dispute check failed. An Admin can override it with a reason (PD-002)' },
    ], set: stamp, tone: 'primary', prdRef: 'Milestone FR-003, BR-003 automated gate checks' },
    { action: 'agreement', label: 'Sale agreement signed', from: ['BOOKING_INITIATED'], to: 'AGREEMENT', actors: STAFF, inputs: stepInputs, guards: [...stepGuards, { field: 'ownerKycStatus', op: 'eq', value: 'CAPTURED', message: 'Record the owner’s KYC for this deal before the agreement (PD-005)' }], set: stamp, prdRef: 'Milestone PD-001' },
    { action: 'capture_owner_kyc', label: 'Record owner KYC for this deal', from: ['BOOKING_INITIATED', 'AGREEMENT'], to: { field: 'stage' }, actors: ['ADMIN', 'FINANCE', 'LEGAL_RISK'], inputs: ['ownerKycRef'], guards: [{ field: 'ownerKycRef', op: 'minLength', value: 4, message: 'Enter the masked KYC reference (e.g. XXXX-XXXX-1180)' }], set: { ownerKycStatus: { literal: 'CAPTURED' }, ...stamp }, prdRef: 'Milestone PD-005 — owner KYC is taken again at booking, kept with the deal, never shown to buyer or broker' },
    { action: 'resolve_price_dispute', label: 'Price checked — clear the dispute', from: ['NEGOTIATION', 'BOOKING_INITIATED'], to: { field: 'stage' }, actors: STAFF, inputs: ['note'], guards: [{ field: 'note', op: 'minLength', value: 10, message: 'Note what was checked (10+ characters)' }], set: { priceDisputed: { literal: false }, ...stamp }, prdRef: 'Milestone PD-006 (support checks a disputed price)' },
    { action: 'registered', label: 'Registration done', from: ['AGREEMENT'], to: 'REGISTERED', actors: STAFF, inputs: stepInputs, guards: stepGuards, set: stamp, prdRef: 'Milestone §17' },
    { action: 'close', label: 'Close deal', from: ['REGISTERED'], to: 'CLOSED', actors: STAFF, inputs: stepInputs, guards: stepGuards, set: stamp, prdRef: 'Milestone §17' },
    { action: 'report_outside_payment', label: 'Record payment made outside the platform', from: ['INTERESTED', 'SITE_VISIT_DONE', 'NEGOTIATION', 'BOOKING_INITIATED', 'AGREEMENT'], to: { field: 'stage' }, actors: ['SUPPORT', 'ADMIN'], inputs: ['note'], guards: [{ field: 'note', op: 'minLength', value: 10, message: 'Describe who was paid, how much and when' }], effects: [
      { kind: 'create', entity: 'complaint', values: { ticketNo: { literal: '' }, complaintType: { literal: 'PAYMENT_ISSUE' }, source: { literal: 'STAFF_LOGGED' }, listingId: { field: 'listingId' }, complainantAccountId: { field: 'buyerId' }, priority: { literal: 'HIGH' }, status: { literal: 'ESCALATED' }, ownerId: { literal: '' }, description: { template: 'Uncontrolled payment reported on milestone {id}: {note}' }, decisionAction: { literal: '' }, decisionReason: { literal: '' }, communicationComplete: { literal: false }, linkedVisitId: { literal: '' }, linkedOrderId: { literal: '' }, linkedClaimId: { literal: '' }, firstResponseDueAt: { literal: '' }, resolutionDueAt: { literal: '' }, closureOutcome: { literal: '' }, closureReason: { literal: '' }, reportCount: { literal: 1 }, reopenedCount: { literal: 0 } } },
      { kind: 'create', entity: 'notification', values: { recipientRole: { literal: 'LEGAL_RISK' }, title: { literal: 'Payment outside the controlled process' }, body: { field: 'note' }, link: { literal: '/admin/complaints' }, read: { literal: false } } },
    ], tone: 'danger', prdRef: 'Milestone FR-008 (escalated to Admin and legal)' },
    { action: 'drop', label: 'Drop deal', from: ['INTERESTED', 'SITE_VISIT_DONE', 'NEGOTIATION', 'BOOKING_INITIATED', 'AGREEMENT', 'REGISTERED'], to: 'DROPPED', actors: STAFF, inputs: ['dropReason', ...stepInputs], guards: [{ field: 'dropReason', op: 'truthy', message: 'Pick a drop reason' }, ...stepGuards], set: stamp, tone: 'danger', prdRef: 'Milestone: DROPPED is terminal and needs drop_reason' },
  ],
  rules: [
    { kind: 'compute', id: 'ms-stale', field: 'staleLabel', label: 'Stale (30 days, no update)', cases: [{ when: [{ field: 'stage', op: 'notIn', value: ['CLOSED', 'DROPPED'] }, { field: 'updatedAt', op: 'olderThanDays', value: 30 }], value: { literal: 'Stale' } }], otherwise: { literal: 'Active' }, prdRef: 'Milestone FR-007' },
    { kind: 'compute', id: 'ms-buyer-label', field: 'buyerStageLabel', label: 'Stage (buyer view)', cases: [
      { when: [{ field: 'stage', op: 'eq', value: 'INTERESTED' }], value: { literal: 'Interest registered' } },
      { when: [{ field: 'stage', op: 'eq', value: 'SITE_VISIT_DONE' }], value: { literal: 'Site visit done' } },
      { when: [{ field: 'stage', op: 'eq', value: 'NEGOTIATION' }], value: { literal: 'Negotiating' } },
      { when: [{ field: 'stage', op: 'eq', value: 'BOOKING_INITIATED' }], value: { literal: 'Booking in progress' } },
      { when: [{ field: 'stage', op: 'eq', value: 'AGREEMENT' }], value: { literal: 'Agreement signed' } },
      { when: [{ field: 'stage', op: 'eq', value: 'REGISTERED' }], value: { literal: 'Registered' } },
      { when: [{ field: 'stage', op: 'eq', value: 'CLOSED' }], value: { literal: 'Completed' } },
    ], otherwise: { literal: 'Stopped' }, prdRef: 'Milestone buyer-facing view' },
    { kind: 'compute', id: 'ms-guidance', field: 'buyerGuidance', label: 'What happens next', cases: [
      { when: [{ field: 'stage', op: 'eq', value: 'INTERESTED' }], value: { literal: "We arrange a visit so that you can see the land first." } },
      { when: [{ field: 'stage', op: 'eq', value: 'SITE_VISIT_DONE' }], value: { literal: "Tell us if you want to go on. Support then talks to the owner." } },
      { when: [{ field: 'stage', op: 'eq', value: 'NEGOTIATION' }], value: { literal: "You and the owner agree the price. Support writes it down." } },
      { when: [{ field: 'stage', op: 'eq', value: 'BOOKING_INITIATED' }], value: { literal: "Papers and the owner’s identity are checked before any agreement." } },
      { when: [{ field: 'stage', op: 'eq', value: 'AGREEMENT' }], value: { literal: "Registration at the sub-registrar office comes next." } },
      { when: [{ field: 'stage', op: 'eq', value: 'REGISTERED' }], value: { literal: "Support closes the deal once you have the registered deed." } },
      { when: [{ field: 'stage', op: 'eq', value: 'CLOSED' }], value: { literal: "The purchase is complete." } },
    ], otherwise: { literal: "This purchase has stopped. Support can help you start again." }, prdRef: 'Milestone US-002' },
  ],
  prd: ['buyer-booking-milestone'],
  idPrefix: 'mil',
}

export const transactionMilestones: TransactionMilestone[] = [
  { id: 'mil-001', leadId: 'led-002', listingId: 'lst-002', buyerId: 'acc-005', brokerAttributionId: 'clm-002', stage: 'NEGOTIATION', stale: false, note: 'Buyer offered 10% below the expected price; owner considering.', nextAction: 'Call owner with counter-offer', nextActionOwner: 'Rohit (Support)', dropReason: '', blockers: ['PRICE_GAP', 'BUYER_FINANCING'], documentGate: 'PASS', disputeGate: 'PASS', visitGate: 'PASS', paymentGate: 'BLOCKED', estimatedNextContact: '2026-12-20T06:00:00.000Z', agreedPriceInr: null, agreedOn: '', agreedPriceRecordedBy: '', priceDisputed: false, priceDisputeNote: '', ownerKycStatus: 'NOT_CAPTURED', ownerKycRef: '', createdAt: '2026-11-25T08:01:00.000Z', updatedAt: '2026-12-10T06:00:00.000Z' },
  { id: 'mil-002', leadId: 'led-007', listingId: 'lst-001', buyerId: 'acc-002', brokerAttributionId: '', stage: 'SITE_VISIT_DONE', stale: false, note: 'Visit completed on 6 Dec; buyer wants the EC before negotiating.', nextAction: 'Deliver EC via document request', nextActionOwner: 'Rohit (Support)', dropReason: '', blockers: [], documentGate: 'WARN', disputeGate: 'PASS', visitGate: 'PASS', paymentGate: 'BLOCKED', estimatedNextContact: '2026-12-19T06:00:00.000Z', agreedPriceInr: null, agreedOn: '', agreedPriceRecordedBy: '', priceDisputed: false, priceDisputeNote: '', ownerKycStatus: 'NOT_CAPTURED', ownerKycRef: '', createdAt: '2026-12-14T10:01:00.000Z', updatedAt: '2026-12-14T10:30:00.000Z' },
  { id: 'mil-003', leadId: 'led-008', listingId: 'lst-013', buyerId: 'acc-018', brokerAttributionId: '', stage: 'SITE_VISIT_DONE', stale: false, note: 'Visit done; buyer liked the access road.', nextAction: 'Share EC with buyer', nextActionOwner: 'Support', dropReason: '', blockers: ['DOCUMENT_PENDING'], documentGate: 'WARN', disputeGate: 'PASS', visitGate: 'WARN', paymentGate: 'BLOCKED', estimatedNextContact: '2026-12-20T06:00:00.000Z', agreedPriceInr: null, agreedOn: '', agreedPriceRecordedBy: '', priceDisputed: false, priceDisputeNote: '', ownerKycStatus: 'NOT_CAPTURED', ownerKycRef: '', createdAt: '2026-11-28T06:00:00.000Z', updatedAt: '2026-12-16T06:00:00.000Z' },
  { id: 'mil-004', leadId: 'led-009', listingId: 'lst-014', buyerId: 'acc-002', brokerAttributionId: '', stage: 'NEGOTIATION', stale: false, note: 'Both sides talking on price by phone.', nextAction: 'Record agreed price once settled', nextActionOwner: 'Support', dropReason: '', blockers: [], documentGate: 'WARN', disputeGate: 'PASS', visitGate: 'PASS', paymentGate: 'BLOCKED', estimatedNextContact: '2026-12-20T06:00:00.000Z', agreedPriceInr: null, agreedOn: '', agreedPriceRecordedBy: '', priceDisputed: false, priceDisputeNote: '', ownerKycStatus: 'NOT_CAPTURED', ownerKycRef: '', createdAt: '2026-11-29T06:00:00.000Z', updatedAt: '2026-12-04T06:00:00.000Z' },
  { id: 'mil-005', leadId: 'led-010', listingId: 'lst-015', buyerId: 'acc-020', brokerAttributionId: '', stage: 'BOOKING_INITIATED', stale: false, note: 'Price agreed; booking checks running.', nextAction: 'Collect owner KYC for the deal', nextActionOwner: 'Support', dropReason: '', blockers: [], documentGate: 'PASS', disputeGate: 'PASS', visitGate: 'PASS', paymentGate: 'BLOCKED', estimatedNextContact: '2026-12-20T06:00:00.000Z', agreedPriceInr: 4650000, agreedOn: '2026-12-15', agreedPriceRecordedBy: 'Owner', priceDisputed: false, priceDisputeNote: '', ownerKycStatus: 'NOT_CAPTURED', ownerKycRef: '', createdAt: '2026-11-30T06:00:00.000Z', updatedAt: '2026-11-22T06:00:00.000Z' },
  { id: 'mil-006', leadId: 'led-011', listingId: 'lst-016', buyerId: 'acc-021', brokerAttributionId: '', stage: 'INTERESTED', stale: false, note: 'Buyer wants to book after one more visit.', nextAction: 'Schedule second visit', nextActionOwner: 'Support', dropReason: '', blockers: [], documentGate: 'WARN', disputeGate: 'PASS', visitGate: 'PASS', paymentGate: 'BLOCKED', estimatedNextContact: '2026-12-20T06:00:00.000Z', agreedPriceInr: null, agreedOn: '', agreedPriceRecordedBy: '', priceDisputed: false, priceDisputeNote: '', ownerKycStatus: 'NOT_CAPTURED', ownerKycRef: '', createdAt: '2026-12-01T06:00:00.000Z', updatedAt: '2026-11-10T06:00:00.000Z' },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in transactionMilestoneMeta.rules. */
export const transactionMilestoneRules: BusinessRule[] = [
  {
    id: 'ms-drop-reason',
    type: 'guard',
    entity: 'transactionMilestone',
    description: 'TransactionMilestone.drop_reason',
    priority: 100,
    when: { any: [{ not: { field: 'stage', op: 'eq', value: 'DROPPED' } }, { field: 'dropReason', op: 'notEmpty' }] },
    field: 'dropReason',
    message: 'A dropped deal needs a drop reason',
    tests: [
      { input: { stage: 'DROPPED', dropReason: '' }, expectErrors: ['dropReason'] },
      { input: { stage: 'DROPPED', dropReason: 'x' } },
    ],
  },
]

export const entity: Entity<TransactionMilestone> = {
  name: 'transactionMilestone',
  rows: transactionMilestones,
  spec: transactionMilestoneSpec,
  rules: transactionMilestoneRules,
  relations: [
    { field: 'leadId', to: 'buyerLead' },
    { field: 'listingId', to: 'listing' },
    { field: 'buyerId', to: 'account' },
    { field: 'brokerAttributionId', to: 'attributionClaim' },
  ],
}
