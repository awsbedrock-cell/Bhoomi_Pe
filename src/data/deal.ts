/** Deal — broker-facing deal stage and commission status; brokers read, staff move (Broker Deal & Commission Dashboard). */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const DEAL_STAGES = ['LEAD', 'VISIT_REQUESTED', 'VISIT_COMPLETED', 'NEGOTIATION', 'BOOKING', 'DROPPED', 'DISPUTED'] as const
export const DEAL_STATUSES = ['ACTIVE', 'ON_HOLD', 'DROPPED', 'COMPLETED'] as const
export const COMMISSION_STATUSES = ['PENDING_RULE', 'PENDING_PAYMENT', 'PAID'] as const
export const BLOCKER_CATEGORIES = ['DOCUMENT_PENDING', 'BUYER_FINANCING', 'OWNER_UNAVAILABLE', 'PRICE_GAP', 'ATTRIBUTION_DISPUTE'] as const

export type Deal = {
  id: string
  attributionClaimId: string
  brokerId: string
  listingId: string
  stage: (typeof DEAL_STAGES)[number]
  previousStage: string
  status: (typeof DEAL_STATUSES)[number]
  commissionStatus: (typeof COMMISSION_STATUSES)[number]
  blockerCategory: (typeof BLOCKER_CATEGORIES)[number] | ''
  internalNotes: string
  updatedAt: string
  lastUpdatedByAdminId: string
}

export const dealSpec: EntitySpec = {
  attributionClaimId: { label: 'Attribution claim', required: true },
  brokerId: { label: 'Broker', required: true },
  listingId: { label: 'Listing', required: true },
  internalNotes: { label: 'Internal notes', max: 2000 },
  lastUpdatedByAdminId: { label: "Last updated by admin" },
  id: { label: 'Id', required: true },
  stage: { label: 'Stage', enum: DEAL_STAGES },
  previousStage: { label: 'Previous stage' },
  status: { label: 'Status', enum: DEAL_STATUSES },
  commissionStatus: { label: 'Commission status', enum: COMMISSION_STATUSES },
  blockerCategory: { label: 'Blocker category', enum: BLOCKER_CATEGORIES },
  updatedAt: { label: 'Updated at', type: 'date' },
}

const stamp = { updatedAt: { now: true } } as const

export const dealMeta: EntityMeta = {
  key: 'deal',
  table: 'Deal',
  label: 'Deal',
  labelPlural: 'Deals',
  titleField: 'listingId',
  statusField: 'stage',
  spec: dealSpec,
  fields: [
    { key: 'attributionClaimId', input: 'ref', ref: 'attributionClaim', locked: true },
    { key: 'brokerId', input: 'ref', ref: 'broker', locked: true },
    { key: 'listingId', input: 'ref', ref: 'listing', locked: true },
    { key: 'stage', input: 'readonly', locked: true },
    { key: 'status', input: 'select', options: DEAL_STATUSES, staffOnly: true },
    { key: 'commissionStatus', input: 'readonly', locked: true },
    { key: 'blockerCategory', input: 'select', options: BLOCKER_CATEGORIES, staffOnly: true },
    { key: 'internalNotes', input: 'textarea', staffOnly: true },
    { key: 'lastUpdatedByAdminId', input: 'text', locked: true },
  ],
  transitions: [
    { action: 'commission_rule_set', label: 'Commission: rule defined', from: '*', to: { field: 'stage' }, actors: ['ADMIN', 'FINANCE'], guards: [{ field: 'commissionStatus', op: 'eq', value: 'PENDING_RULE', message: 'Commission is already past this step' }], set: { ...stamp, commissionStatus: { literal: 'PENDING_PAYMENT' } }, prdRef: 'Deal Dashboard FR-002/FR-003 commission status' },
    { action: 'commission_paid', label: 'Commission: paid', from: ['BOOKING'], to: 'BOOKING', actors: ['FINANCE'], guards: [{ field: 'commissionStatus', op: 'eq', value: 'PENDING_PAYMENT', message: 'Define the payout rule first' }], set: { ...stamp, commissionStatus: { literal: 'PAID' } }, prdRef: 'Commission Status Transitions' },
    { action: 'visit_requested', label: 'Site visit requested', from: ['LEAD'], to: 'VISIT_REQUESTED', actors: ['ADMIN', 'SUPPORT', 'BROKER_OPS'], set: { ...stamp, lastUpdatedByAdminId: { field: '_actorId' } }, prdRef: 'Deal Dashboard §17', inputs: ['internalNotes'], guards: [{ field: 'internalNotes', op: 'minLength', value: 5, message: 'Say why the deal moves (at least 5 characters)' }] },
    { action: 'visit_completed', label: 'Site visit completed', from: ['VISIT_REQUESTED'], to: 'VISIT_COMPLETED', actors: ['ADMIN', 'SUPPORT', 'BROKER_OPS'], set: { ...stamp, lastUpdatedByAdminId: { field: '_actorId' } }, prdRef: 'Deal Dashboard §17', inputs: ['internalNotes'], guards: [{ field: 'internalNotes', op: 'minLength', value: 5, message: 'Say why the deal moves (at least 5 characters)' }] },
    { action: 'negotiation', label: 'Negotiation begins', from: ['VISIT_COMPLETED'], to: 'NEGOTIATION', actors: ['ADMIN', 'SUPPORT', 'BROKER_OPS'], set: { ...stamp, lastUpdatedByAdminId: { field: '_actorId' } }, prdRef: 'Deal Dashboard §17', inputs: ['internalNotes'], guards: [{ field: 'internalNotes', op: 'minLength', value: 5, message: 'Say why the deal moves (at least 5 characters)' }] },
    { action: 'booking', label: 'Booking confirmed', from: ['NEGOTIATION'], to: 'BOOKING', actors: ['ADMIN', 'SUPPORT', 'BROKER_OPS'], set: { ...stamp, lastUpdatedByAdminId: { field: '_actorId' } }, prdRef: 'Deal Dashboard §17', inputs: ['internalNotes'], guards: [{ field: 'internalNotes', op: 'minLength', value: 5, message: 'Say why the deal moves (at least 5 characters)' }], effects: [{ kind: 'create', entity: 'commissionPayout', values: { brokerId: { field: 'brokerId' }, dealId: { field: 'id' }, claimId: { field: 'attributionClaimId' }, ruleId: { literal: '' }, saleValueInr: { literal: null }, amountInr: { literal: null }, status: { literal: 'NOT_YET_ELIGIBLE' }, claimValid: { literal: true }, brokerVerified: { literal: true }, financeNote: { literal: '' }, paymentReference: { literal: '' }, approvedBy: { literal: '' }, paidAt: { literal: '' } } }] },
    { action: 'reassign', label: 'Reassign to another broker', from: '*', to: { field: 'stage' }, actors: ['ADMIN'], inputs: ['brokerId', 'internalNotes'], guards: [{ field: 'brokerId', op: 'truthy', message: 'Pick the new broker' }, { field: 'internalNotes', op: 'minLength', value: 10, message: 'Record why the deal moves' }], set: stamp, effects: [{ kind: 'create', entity: 'notification', when: [{ field: '_before_brokerId', op: 'truthy' }], values: { recipientBrokerId: { field: '_before_brokerId' }, title: { literal: 'A deal was moved to another broker' }, body: { template: 'Listing {listingId} is no longer in your deals. Ask support if this is wrong.' }, link: { literal: '/broker/deals' }, read: { literal: false } } }, { kind: 'create', entity: 'notification', values: { recipientBrokerId: { field: 'brokerId' }, title: { literal: 'A deal was assigned to you' }, body: { template: 'Listing {listingId} is now attributed to you.' }, link: { literal: '/broker/deals' }, read: { literal: false } } }], prdRef: 'Deal Dashboard FR-004 (reassign after a dispute; both brokers told)' },
    { action: 'drop', label: 'Drop deal', from: ['LEAD', 'VISIT_REQUESTED', 'VISIT_COMPLETED', 'NEGOTIATION', 'BOOKING', 'DISPUTED'], to: 'DROPPED', actors: ['ADMIN'], set: { lastUpdatedByAdminId: { field: '_actorId' }, ...stamp, status: { literal: 'DROPPED' } }, tone: 'danger', prdRef: 'Deal Dashboard §17', inputs: ['internalNotes'], guards: [{ field: 'internalNotes', op: 'minLength', value: 5, message: 'Say why the deal moves (at least 5 characters)' }] },
    { action: 'flag_dispute', label: 'Flag attribution conflict', from: ['LEAD', 'VISIT_REQUESTED', 'VISIT_COMPLETED', 'NEGOTIATION', 'BOOKING'], to: 'DISPUTED', actors: ['ADMIN', 'SYSTEM'], set: { lastUpdatedByAdminId: { field: '_actorId' }, ...stamp, previousStage: { field: 'stage' }, blockerCategory: { literal: 'ATTRIBUTION_DISPUTE' } }, prdRef: 'Deal Dashboard §17', inputs: ['internalNotes'], guards: [{ field: 'internalNotes', op: 'minLength', value: 5, message: 'Say why the deal moves (at least 5 characters)' }] },
    { action: 'dispute_resolved', label: 'Dispute resolved (restore stage)', from: ['DISPUTED'], to: { field: 'previousStage' }, actors: ['ADMIN'], set: { lastUpdatedByAdminId: { field: '_actorId' }, ...stamp, blockerCategory: { literal: '' } }, prdRef: 'Deal Dashboard §17 (via UC-10)', inputs: ['internalNotes'], guards: [{ field: 'internalNotes', op: 'minLength', value: 5, message: 'Say why the deal moves (at least 5 characters)' }] },
  ],
  rules: [
    { kind: 'compute', id: 'deal-broker-stage', field: 'brokerStageLabel', label: 'Stage', cases: [
      { when: [{ field: 'stage', op: 'eq', value: 'LEAD' }], value: { literal: 'Lead' } },
      { when: [{ field: 'stage', op: 'in', value: ['VISIT_REQUESTED', 'VISIT_COMPLETED'] }], value: { literal: 'Visit' } },
      { when: [{ field: 'stage', op: 'eq', value: 'NEGOTIATION' }], value: { literal: 'Negotiation' } },
      { when: [{ field: 'stage', op: 'eq', value: 'BOOKING' }], value: { literal: 'Booking' } },
      { when: [{ field: 'stage', op: 'eq', value: 'DISPUTED' }], value: { literal: 'Under dispute' } },
    ], otherwise: { literal: 'Dropped' }, prdRef: 'Deal Dashboard summary (lead → visit → negotiation → booking)' },
    { kind: 'compute', id: 'deal-commission-label', field: 'commissionLabel', label: 'My commission', cases: [
      { when: [{ field: 'stage', op: 'eq', value: 'DISPUTED' }], value: { literal: 'Shown after the dispute' } },
      { when: [{ field: 'stage', op: 'eq', value: 'DROPPED' }], value: { literal: 'None' } },
      { when: [{ field: 'commissionStatus', op: 'eq', value: 'PAID' }], value: { literal: 'Paid' } },
      { when: [{ field: 'commissionStatus', op: 'eq', value: 'PENDING_PAYMENT' }], value: { literal: 'Waits for the payment' } },
    ], otherwise: { literal: 'Not set yet' }, prdRef: 'Deal Dashboard FR-002' },
    { kind: 'compute', id: 'deal-blocker-label', field: 'blockerLabel', label: 'What it waits for', cases: [
      { when: [{ field: 'stage', op: 'eq', value: 'DISPUTED' }], value: { literal: 'We compare two claims' } },
      { when: [{ field: 'blockerCategory', op: 'truthy' }], value: { literal: 'Our team clears a question' } },
    ], otherwise: { literal: 'Nothing' }, prdRef: 'Deal Dashboard FR-003 (the broker sees a safe word, never the staff note)' },
  ],
  prd: ['broker-deal-dashboard'],
  idPrefix: 'del',
}

export const deals: Deal[] = [
  { id: 'del-001', attributionClaimId: 'clm-002', brokerId: 'brk-001', listingId: 'lst-002', stage: 'NEGOTIATION', previousStage: '', status: 'ACTIVE', commissionStatus: 'PENDING_RULE', blockerCategory: 'PRICE_GAP', internalNotes: 'Buyer 10% below ask; owner thinking it over.', updatedAt: '2026-12-10T06:00:00.000Z', lastUpdatedByAdminId: "" },
  { id: 'del-002', attributionClaimId: 'clm-001', brokerId: 'brk-001', listingId: 'lst-002', stage: 'VISIT_COMPLETED', previousStage: '', status: 'ACTIVE', commissionStatus: 'PENDING_RULE', blockerCategory: '', internalNotes: '', updatedAt: '2026-11-28T08:00:00.000Z', lastUpdatedByAdminId: "" },
  { id: 'del-003', attributionClaimId: 'clm-004', brokerId: 'brk-001', listingId: 'lst-007', stage: 'DISPUTED', previousStage: 'LEAD', status: 'ON_HOLD', commissionStatus: 'PENDING_RULE', blockerCategory: 'ATTRIBUTION_DISPUTE', internalNotes: 'Competing claim from brk-003; listing also on hold.', updatedAt: '2026-11-21T06:00:00.000Z', lastUpdatedByAdminId: "" },
  { id: 'del-004', attributionClaimId: 'clm-007', brokerId: 'brk-004', listingId: 'lst-015', stage: 'NEGOTIATION', previousStage: '', status: 'ACTIVE', commissionStatus: 'PENDING_RULE', blockerCategory: '', internalNotes: 'Buyer engaged; follow up weekly.', updatedAt: '2026-12-15T06:00:00.000Z', lastUpdatedByAdminId: "" },
  { id: 'del-006', attributionClaimId: 'clm-009', brokerId: 'brk-006', listingId: 'lst-019', stage: 'NEGOTIATION', previousStage: '', status: 'ACTIVE', commissionStatus: 'PENDING_RULE', blockerCategory: '', internalNotes: 'Buyer engaged; follow up weekly.', updatedAt: '2026-12-13T06:00:00.000Z', lastUpdatedByAdminId: "" },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in dealMeta.rules. */
export const dealRules: BusinessRule[] = [
  {
    id: 'deal-paid-needs-booking',
    type: 'guard',
    entity: 'deal',
    description: 'Commission status transitions',
    priority: 100,
    when: { any: [{ not: { field: 'commissionStatus', op: 'eq', value: 'PAID' } }, { field: 'stage', op: 'eq', value: 'BOOKING' }] },
    field: 'stage',
    message: 'Commission can be paid only on a booked deal',
    tests: [
      { input: { commissionStatus: 'PAID', stage: 'BOOKING_OTHER' }, expectErrors: ['stage'] },
      { input: { commissionStatus: 'PAID', stage: 'BOOKING' } },
    ],
  },
]

export const entity: Entity<Deal> = {
  name: 'deal',
  rows: deals,
  spec: dealSpec,
  rules: dealRules,
  relations: [
    { field: 'attributionClaimId', to: 'attributionClaim' },
    { field: 'brokerId', to: 'broker' },
    { field: 'listingId', to: 'listing' },
  ],
}
