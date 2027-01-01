/** AttributionDispute — admin-operated resolution of competing broker claims; no automated transitions (Broker Attribution Dispute Resolution). */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const DISPUTE_STATUSES = ['OPEN', 'PENDING', 'ESCALATED', 'RESOLVED', 'REJECTED', 'APPEALED'] as const
/** Six fixed decision reasons plus Other (Dispute Resolution PD-004). The broker sees only this safe label. */
export const DECISION_CATEGORIES = ['FIRST_SUBMITTED', 'BUYER_OR_OWNER_CONFIRMED', 'BUYER_DENIED_REFERRAL', 'DUPLICATE_CLAIM', 'INSUFFICIENT_EVIDENCE', 'FRAUD_SUSPECTED', 'OTHER'] as const
export const APPEAL_LIMIT = 2
export const APPEAL_WINDOW_DAYS = 30
export const DISPUTE_OUTCOMES = ['WINNER', 'SPLIT_MANUAL', 'NO_VALID_CLAIM'] as const

export type AttributionDispute = {
  id: string
  claimIds: string[]
  listingId: string
  status: (typeof DISPUTE_STATUSES)[number]
  triggerType: 'AUTO' | 'MANUAL'
  createdByAdminId: string
  outcome: (typeof DISPUTE_OUTCOMES)[number] | ''
  winningClaimId: string
  decisionCategory: (typeof DECISION_CATEGORIES)[number] | ''
  decisionReason: string
  decidedBy: string
  previousStatus: string
  appealCount: number
  appealReason: string
  appealedByBrokerId: string
  resolvedAt: string
  createdAt: string
}

export const attributionDisputeSpec: EntitySpec = {
  listingId: { label: 'Listing' },
  triggerType: { label: 'Trigger', required: true, enum: ['AUTO', 'MANUAL'] },
  decisionReason: { label: 'Decision reason', max: 2000 },
  decisionCategory: { label: 'Decision reason category', enum: DECISION_CATEGORIES },
  appealReason: { label: 'Appeal reason', max: 1000 },
  id: { label: 'Id', required: true },
  claimIds: { label: 'Claim ids' },
  status: { label: 'Status', enum: DISPUTE_STATUSES },
  createdByAdminId: { label: 'Created by admin' },
  outcome: { label: 'Outcome', enum: DISPUTE_OUTCOMES },
  winningClaimId: { label: 'Winning claim' },
  decidedBy: { label: 'Decided by' },
  previousStatus: { label: 'Previous status' },
  appealCount: { label: 'Appeal count', type: 'number' },
  appealedByBrokerId: { label: 'Appealed by broker' },
  resolvedAt: { label: 'Resolved at', type: 'date' },
  createdAt: { label: 'Created at', type: 'date' },
}

const decide = (actors: readonly string[]) => [
  { action: 'resolve', label: 'Resolve (record decision)', to: 'RESOLVED', actors, inputs: ['outcome', 'winningClaimId', 'decisionCategory', 'decisionReason'], guards: [
    { field: 'outcome', op: 'truthy', message: 'Pick the outcome' },
    { field: 'decisionCategory', op: 'truthy', message: 'Pick the decision reason' },
    { field: 'decisionReason', op: 'minLength', value: 20, message: 'A decision needs a reason of at least 20 characters' },
  ], set: { resolvedAt: { now: true }, decidedBy: { field: '_actorId' } }, effects: [
    { kind: 'update', entity: 'attributionClaim', foreignKey: 'id', localKey: 'claimIds', match: 'in', values: { status: { literal: 'REJECTED' }, adminReason: { template: 'Dispute {id}: {decisionReason}' } } },
    { kind: 'update', entity: 'attributionClaim', foreignKey: 'id', localKey: 'winningClaimId', when: [{ field: 'outcome', op: 'in', value: ['WINNER', 'SPLIT_MANUAL'] }], values: { status: { literal: 'VALID' } } },
  ], tone: 'primary' },
  { action: 'reject', label: 'Reject dispute', to: 'REJECTED', actors, inputs: ['decisionCategory', 'decisionReason'], guards: [{ field: 'decisionCategory', op: 'truthy', message: 'Pick the decision reason' }, { field: 'decisionReason', op: 'minLength', value: 20, message: 'A decision needs a reason of at least 20 characters' }], set: { resolvedAt: { now: true }, decidedBy: { field: '_actorId' } }, effects: [{ kind: 'update', entity: 'attributionClaim', foreignKey: 'id', localKey: 'claimIds', match: 'in', values: { status: { literal: 'REJECTED' } } }], tone: 'danger' },
] as const

export const attributionDisputeMeta: EntityMeta = {
  key: 'attributionDispute',
  table: 'AttributionDispute',
  label: 'Attribution dispute',
  labelPlural: 'Attribution disputes',
  titleField: 'listingId',
  statusField: 'status',
  spec: attributionDisputeSpec,
  fields: [
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'claimIds', input: 'multiselect', ref: 'attributionClaim' },
    { key: 'triggerType', input: 'select', options: ['AUTO', 'MANUAL'], locked: true },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'outcome', input: 'select', options: DISPUTE_OUTCOMES, locked: true },
    { key: 'winningClaimId', input: 'ref', ref: 'attributionClaim', locked: true },
    { key: 'decisionCategory', input: 'select', options: DECISION_CATEGORIES, locked: true },
    { key: 'decisionReason', input: 'textarea', locked: true },
    { key: 'decidedBy', input: 'ref', ref: 'employee', locked: true },
    { key: 'appealCount', input: 'readonly', locked: true },
    { key: 'appealReason', input: 'textarea', locked: true },
    { key: 'createdByAdminId', input: 'ref', ref: 'employee', locked: true },
  ],
  transitions: [
    ...decide(['BROKER_OPS', 'ADMIN']).map((t) => ({ ...t, from: ['OPEN', 'PENDING'], prdRef: 'Dispute §17' })),
    { action: 'need_info', label: 'Need more info', from: ['OPEN'], to: 'PENDING', actors: ['BROKER_OPS', 'ADMIN'], prdRef: 'Dispute §17' },
    { action: 'escalate', label: 'Escalate to Leadership', from: ['OPEN', 'PENDING'], to: 'ESCALATED', actors: ['BROKER_OPS', 'ADMIN'], effects: [{ kind: 'create', entity: 'notification', values: { recipientRole: { literal: 'LEADERSHIP' }, title: { literal: 'Attribution dispute escalated' }, body: { template: 'Dispute {id} on listing {listingId} needs a Leadership decision.' }, link: { literal: '/admin/brokers' }, read: { literal: false } } }], prdRef: 'Dispute §17, FR-004 (leadership queue)' },
    ...decide(['ADMIN', 'LEADERSHIP']).map((t) => ({ ...t, action: `${t.action}_escalated`, from: ['ESCALATED'], prdRef: 'Dispute §17 (Leadership decision)' })),
    { action: 'reopen', label: 'Reopen', from: ['RESOLVED', 'REJECTED'], to: 'OPEN', actors: ['ADMIN'], set: { resolvedAt: { literal: '' } }, prdRef: 'Dispute §17 — ADMIN role only, never BROKER_OPS' },
    { action: 'uphold_appeal', label: 'Keep the decision', from: ['APPEALED'], to: { field: 'previousStatus' }, actors: ['ADMIN', 'LEADERSHIP'], guards: [{ field: 'decidedBy', op: 'neqField', other: '_actorId', message: 'The admin who made the decision cannot review the appeal' }], effects: [{ kind: 'create', entity: 'notification', when: [{ field: 'appealedByBrokerId', op: 'truthy' }], values: { recipientBrokerId: { field: 'appealedByBrokerId' }, title: { literal: 'Your appeal was reviewed — the decision stands' }, body: { literal: 'A different person looked at it again.' }, link: { literal: '/broker/claims' }, read: { literal: false } } }], prdRef: 'Dispute PD-005, BR-002' },
    { action: 'overturn_appeal', label: 'Reopen for a new decision', from: ['APPEALED'], to: 'OPEN', actors: ['ADMIN', 'LEADERSHIP'], guards: [{ field: 'decidedBy', op: 'neqField', other: '_actorId', message: 'The admin who made the decision cannot review the appeal' }], set: { resolvedAt: { literal: '' }, outcome: { literal: '' }, winningClaimId: { literal: '' } }, effects: [{ kind: 'create', entity: 'notification', when: [{ field: 'appealedByBrokerId', op: 'truthy' }], values: { recipientBrokerId: { field: 'appealedByBrokerId' }, title: { literal: 'Your appeal was accepted — the dispute is reopened' }, body: { field: 'appealReason' }, link: { literal: '/broker/claims' }, read: { literal: false } } }], prdRef: 'Dispute PD-005, BR-002' },
  ],
  rules: [
  ],
  prd: ['broker-dispute-resolution'],
  idPrefix: 'dsp',
}

export const attributionDisputes: AttributionDispute[] = [
  { id: 'dsp-001', claimIds: ['clm-003', 'clm-004'], listingId: 'lst-007', status: 'OPEN', triggerType: 'AUTO', createdByAdminId: '', outcome: '', winningClaimId: '', decisionCategory: '', decisionReason: '', decidedBy: '', previousStatus: '', appealCount: 0, appealReason: '', appealedByBrokerId: '', resolvedAt: '', createdAt: '2026-11-19T07:01:00.000Z' },
  { id: 'dsp-002', claimIds: ['clm-006'], listingId: 'lst-003', status: 'REJECTED', triggerType: 'MANUAL', createdByAdminId: 'emp-006', outcome: 'NO_VALID_CLAIM', winningClaimId: '', decisionCategory: 'INSUFFICIENT_EVIDENCE', decisionReason: 'Owner did not confirm the referral and no call record was provided.', decidedBy: 'emp-006', previousStatus: '', appealCount: 0, appealReason: '', appealedByBrokerId: '', resolvedAt: '2026-12-10T09:00:00.000Z', createdAt: '2026-12-02T07:00:00.000Z' },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in attributionDisputeMeta.rules. */
export const attributionDisputeRules: BusinessRule[] = [
  {
    id: 'dsp-winner',
    type: 'guard',
    entity: 'attributionDispute',
    description: 'AttributionDispute.winning_claim_id',
    priority: 100,
    when: { any: [{ not: { field: 'outcome', op: 'eq', value: 'WINNER' } }, { field: 'winningClaimId', op: 'notEmpty' }] },
    field: 'winningClaimId',
    message: 'Pick the winning claim',
    tests: [
      { input: { outcome: 'WINNER', winningClaimId: '' }, expectErrors: ['winningClaimId'] },
      { input: { outcome: 'WINNER', winningClaimId: 'x' } },
    ],
  },
]

export const entity: Entity<AttributionDispute> = {
  name: 'attributionDispute',
  rows: attributionDisputes,
  spec: attributionDisputeSpec,
  rules: attributionDisputeRules,
  relations: [
    { field: 'listingId', to: 'listing' },
    { field: 'claimIds', to: 'attributionClaim' },
    { field: 'winningClaimId', to: 'attributionClaim' },
    { field: 'decidedBy', to: 'employee' },
    { field: 'createdByAdminId', to: 'employee' },
  ],
}
