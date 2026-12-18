/** Deal — broker-facing deal stage and commission status; brokers read, staff move (Broker Deal & Commission Dashboard). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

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
}

export const dealSpec: EntitySpec = {
  attributionClaimId: { label: 'Attribution claim', required: true },
  brokerId: { label: 'Broker', required: true },
  listingId: { label: 'Listing', required: true },
  internalNotes: { label: 'Internal notes', max: 2000 },
}

const STAFF = ['ADMIN', 'SUPPORT'] as const
const stamp = { updatedAt: { now: true } } as const

export const dealMeta: EntityMeta = {
  key: 'deal',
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
  ],
  transitions: [
    { action: 'visit_requested', label: 'Site visit requested', from: ['LEAD'], to: 'VISIT_REQUESTED', actors: STAFF, set: stamp, prdRef: 'Deal Dashboard §17' },
    { action: 'visit_completed', label: 'Site visit completed', from: ['VISIT_REQUESTED'], to: 'VISIT_COMPLETED', actors: STAFF, set: stamp, prdRef: 'Deal Dashboard §17' },
    { action: 'negotiation', label: 'Negotiation begins', from: ['VISIT_COMPLETED'], to: 'NEGOTIATION', actors: STAFF, set: stamp, prdRef: 'Deal Dashboard §17' },
    { action: 'booking', label: 'Booking confirmed', from: ['NEGOTIATION'], to: 'BOOKING', actors: STAFF, set: stamp, prdRef: 'Deal Dashboard §17' },
    { action: 'drop', label: 'Drop deal', from: ['LEAD', 'VISIT_REQUESTED', 'VISIT_COMPLETED', 'NEGOTIATION', 'BOOKING', 'DISPUTED'], to: 'DROPPED', actors: ['ADMIN'], set: { ...stamp, status: { literal: 'DROPPED' } }, tone: 'danger', prdRef: 'Deal Dashboard §17' },
    { action: 'flag_dispute', label: 'Flag attribution conflict', from: ['LEAD', 'VISIT_REQUESTED', 'VISIT_COMPLETED', 'NEGOTIATION', 'BOOKING'], to: 'DISPUTED', actors: ['ADMIN', 'SYSTEM'], set: { ...stamp, previousStage: { field: 'stage' }, blockerCategory: { literal: 'ATTRIBUTION_DISPUTE' } }, prdRef: 'Deal Dashboard §17' },
    { action: 'dispute_resolved', label: 'Dispute resolved (restore stage)', from: ['DISPUTED'], to: { field: 'previousStage' }, actors: ['ADMIN'], set: { ...stamp, blockerCategory: { literal: '' } }, prdRef: 'Deal Dashboard §17 (via UC-10)' },
  ],
  rules: [
    { kind: 'guard', id: 'deal-paid-needs-booking', when: [{ field: 'commissionStatus', op: 'eq', value: 'PAID' }], require: [{ field: 'stage', op: 'eq', value: 'BOOKING' }], message: 'Commission can be paid only on a booked deal', prdRef: 'Commission status transitions' },
    { kind: 'compute', id: 'deal-broker-stage', field: 'brokerStageLabel', label: 'Stage', cases: [
      { when: [{ field: 'stage', op: 'eq', value: 'LEAD' }], value: { literal: 'Lead' } },
      { when: [{ field: 'stage', op: 'in', value: ['VISIT_REQUESTED', 'VISIT_COMPLETED'] }], value: { literal: 'Visit' } },
      { when: [{ field: 'stage', op: 'eq', value: 'NEGOTIATION' }], value: { literal: 'Negotiation' } },
      { when: [{ field: 'stage', op: 'eq', value: 'BOOKING' }], value: { literal: 'Booking' } },
      { when: [{ field: 'stage', op: 'eq', value: 'DISPUTED' }], value: { literal: 'Under dispute' } },
    ], otherwise: { literal: 'Dropped' }, prdRef: 'Deal Dashboard summary (lead → visit → negotiation → booking)' },
  ],
  prd: ['broker-deal-dashboard'],
  idPrefix: 'del',
}

export const deals: Deal[] = [
  { id: 'del-001', attributionClaimId: 'clm-002', brokerId: 'brk-001', listingId: 'lst-002', stage: 'NEGOTIATION', previousStage: '', status: 'ACTIVE', commissionStatus: 'PENDING_RULE', blockerCategory: 'PRICE_GAP', internalNotes: 'Buyer 10% below ask; owner thinking it over.', updatedAt: '2026-12-10T06:00:00.000Z' },
  { id: 'del-002', attributionClaimId: 'clm-001', brokerId: 'brk-001', listingId: 'lst-002', stage: 'VISIT_COMPLETED', previousStage: '', status: 'ACTIVE', commissionStatus: 'PENDING_RULE', blockerCategory: '', internalNotes: '', updatedAt: '2026-11-28T08:00:00.000Z' },
  { id: 'del-003', attributionClaimId: 'clm-004', brokerId: 'brk-001', listingId: 'lst-007', stage: 'DISPUTED', previousStage: 'LEAD', status: 'ON_HOLD', commissionStatus: 'PENDING_RULE', blockerCategory: 'ATTRIBUTION_DISPUTE', internalNotes: 'Competing claim from brk-003; listing also on hold.', updatedAt: '2026-11-21T06:00:00.000Z' },
]
