/** FinancingNeedRecord — capture only: no loan workflow, bank integration or scoring in Phase 1 (Financing Need Capture). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const NEED_SIGNALS = ['UNKNOWN', 'YES', 'NO', 'NOT_SURE'] as const
export const FINANCING_STATUSES = ['PENDING_SUPPORT_CALL', 'CALL_COMPLETED', 'HANDOFF_CANDIDATE', 'CLOSED'] as const
export const CHECKLIST_CATEGORIES = ['SALARY_SLIPS', 'BANK_STATEMENTS', 'ITR', 'ID_PROOF', 'ADDRESS_PROOF'] as const

export type FinancingNeedRecord = {
  id: string
  leadId: string
  listingId: string
  buyerId: string
  needSignal: (typeof NEED_SIGNALS)[number]
  budget: number | null
  ownContribution: number | null
  checklistHave: (typeof CHECKLIST_CATEGORIES)[number][]
  handoffCandidate: boolean
  supportNote: string
  status: (typeof FINANCING_STATUSES)[number]
  createdAt: string
  checklist: string
  updatedAt: string
  propertyPapers: string
}

export const financingNeedSpec: EntitySpec = {
  leadId: { label: 'Lead', required: true },
  needSignal: { label: 'Need financing?', required: true, enum: NEED_SIGNALS },
  budget: { label: 'Budget (INR)', type: 'number', min: 0 },
  ownContribution: { label: 'Own contribution (INR)', type: 'number', min: 0 },
  supportNote: { label: 'Support note', max: 2000 },
  checklist: { label: "Checklist" },
  updatedAt: { label: "Updated at" },
  id: { label: 'Id', required: true },
  listingId: { label: 'Listing' },
  buyerId: { label: 'Buyer' },
  checklistHave: { label: 'Checklist have' },
  handoffCandidate: { label: 'Handoff candidate' },
  status: { label: 'Status', enum: FINANCING_STATUSES },
  createdAt: { label: 'Created at', type: 'date' },
  propertyPapers: { label: 'Property papers', enum: ['HAVE', 'NEED_HELP', 'NOT_SURE'] },
}

export const financingNeedMeta: EntityMeta = {
  key: 'financingNeed',
  table: 'FinancingNeedRecord',
  label: 'Financing need',
  labelPlural: 'Financing needs',
  titleField: 'leadId',
  statusField: 'status',
  spec: financingNeedSpec,
  fields: [
    { key: 'leadId', input: 'ref', ref: 'buyerLead', locked: true },
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'needSignal', input: 'select', options: NEED_SIGNALS },
    { key: 'budget', input: 'money' },
    { key: 'ownContribution', input: 'money' },
    { key: 'checklistHave', input: 'multiselect', options: CHECKLIST_CATEGORIES },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'handoffCandidate', input: 'checkbox', staffOnly: true, locked: true },
    { key: 'supportNote', input: 'textarea', staffOnly: true },
    { key: 'checklist', input: 'readonly', locked: true },
    { key: 'updatedAt', input: 'datetime', locked: true },
    { key: 'propertyPapers', input: 'select', options: ['HAVE', 'NEED_HELP', 'NOT_SURE'], locked: true },
  ],
  transitions: [
    { action: 'call_done', label: 'Support call completed', from: ['PENDING_SUPPORT_CALL'], to: 'CALL_COMPLETED', actors: ['SUPPORT', 'ADMIN'], inputs: ['supportNote'], guards: [{ field: 'supportNote', op: 'minLength', value: 10, message: 'Write what was discussed (at least 10 characters)' }], prdRef: 'Financing Need §17' },
    { action: 'mark_handoff', label: 'Mark as partner hand-off candidate', from: ['CALL_COMPLETED'], to: 'HANDOFF_CANDIDATE', actors: ['SUPPORT', 'ADMIN'], set: { handoffCandidate: { literal: true } }, prdRef: 'Financing Need → Closed Partner Panel' },
    { action: 'close', label: 'Close', from: ['PENDING_SUPPORT_CALL', 'CALL_COMPLETED', 'HANDOFF_CANDIDATE'], to: 'CLOSED', actors: ['SUPPORT', 'ADMIN'], prdRef: 'Financing Need §17' },
  ],
  rules: [
    { kind: 'guard', id: 'fin-contribution', require: [{ field: 'ownContribution', op: 'lteField', other: 'budget' }], message: 'Own contribution cannot be more than the budget', prdRef: 'Financing Need FR (budget and own contribution)' },
    { kind: 'compute', id: 'fin-gap', field: 'loanGapLabel', label: 'Indicative gap', cases: [{ when: [{ field: 'budget', op: 'falsy' }], value: { literal: '—' } }], otherwise: { template: 'Budget {budget} · own {ownContribution}' }, prdRef: 'Financing Need summary' },
  ],
  prd: ['buyer-financing-capture'],
  idPrefix: 'fin',
}

export const financingNeeds: FinancingNeedRecord[] = [
  { id: 'fin-001', leadId: 'led-005', listingId: 'lst-002', buyerId: 'acc-005', needSignal: 'YES', budget: 8000000, ownContribution: 3200000, checklistHave: ['SALARY_SLIPS', 'BANK_STATEMENTS', 'ID_PROOF'], handoffCandidate: true, supportNote: 'Salaried; wants a home-loan style product for land. Consent for partner referral captured.', status: 'HANDOFF_CANDIDATE', createdAt: '2026-11-26T08:01:00.000Z', checklist: "[]", updatedAt: "2026-11-26T08:01:00.000Z", propertyPapers: 'NOT_SURE' },
  { id: 'fin-002', leadId: 'led-001', listingId: 'lst-001', buyerId: 'acc-002', needSignal: 'NOT_SURE', budget: 4500000, ownContribution: 2500000, checklistHave: ['ID_PROOF'], handoffCandidate: false, supportNote: '', status: 'PENDING_SUPPORT_CALL', createdAt: '2026-12-02T10:02:00.000Z', checklist: "[]", updatedAt: "2026-12-02T10:02:00.000Z", propertyPapers: 'HAVE' },
  { id: 'fin-003', leadId: 'led-011', listingId: 'lst-021', buyerId: 'acc-021', needSignal: 'YES', budget: 12430000, ownContribution: 3550000, checklistHave: ['ID_PROOF', 'BANK_STATEMENTS'], handoffCandidate: false, supportNote: 'Self-employed; needs 60% funding.', status: 'PENDING_SUPPORT_CALL', createdAt: '2026-12-10T06:00:00.000Z', checklist: "[]", updatedAt: "2026-12-10T06:00:00.000Z", propertyPapers: 'NEED_HELP' },
  { id: 'fin-004', leadId: 'led-012', listingId: 'lst-022', buyerId: 'acc-022', needSignal: 'NOT_SURE', budget: 12810000, ownContribution: 3660000, checklistHave: ['ID_PROOF'], handoffCandidate: false, supportNote: 'Exploring only.', status: 'CALL_COMPLETED', createdAt: '2026-12-11T06:00:00.000Z', checklist: "[]", updatedAt: "2026-12-11T06:00:00.000Z", propertyPapers: 'NOT_SURE' },
  { id: 'fin-005', leadId: 'led-013', listingId: 'lst-023', buyerId: 'acc-023', needSignal: 'YES', budget: 5660000, ownContribution: 1620000, checklistHave: ['SALARY_SLIPS', 'BANK_STATEMENTS', 'ID_PROOF'], handoffCandidate: true, supportNote: 'Salaried; partner referral consent captured.', status: 'HANDOFF_CANDIDATE', createdAt: '2026-12-12T06:00:00.000Z', checklist: "[]", updatedAt: "2026-12-12T06:00:00.000Z", propertyPapers: 'HAVE' },
]

export const entity: Entity<FinancingNeedRecord> = {
  name: 'financingNeed',
  rows: financingNeeds,
  spec: financingNeedSpec,
  rules: [],
  relations: [
    { field: 'leadId', to: 'buyerLead' },
    { field: 'listingId', to: 'listing' },
    { field: 'buyerId', to: 'account' },
  ],
}
