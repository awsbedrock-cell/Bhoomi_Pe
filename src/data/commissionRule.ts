/** CommissionRule — Admin-configurable commission formula by state, region or all India (Broker Commission & Payout Model PD-002, BR-001). */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const RULE_SCOPES = ['ALL_INDIA', 'STATE', 'REGION'] as const
export const RULE_STATUSES = ['DRAFT', 'ACTIVE', 'RETIRED'] as const

export type CommissionRule = {
  id: string
  name: string
  scope: (typeof RULE_SCOPES)[number]
  scopeValue: string
  percentOfSale: number
  capInr: number | null
  status: (typeof RULE_STATUSES)[number]
  termsVetted: boolean
  createdBy: string
  approvedBy: string
  effectiveFrom: string
}

export const commissionRuleSpec: EntitySpec = {
  name: { label: 'Rule name', required: true, min: 3, max: 80 },
  scope: { label: 'Scope', required: true, enum: RULE_SCOPES },
  scopeValue: { label: 'State / region', max: 80 },
  percentOfSale: { label: '% of sale value', required: true, type: 'number', min: 0, max: 10 },
  capInr: { label: 'Cap (INR)', type: 'number', min: 0 },
  effectiveFrom: { label: 'Effective from', required: true, type: 'date' },
  id: { label: 'Id', required: true },
  status: { label: 'Status', enum: RULE_STATUSES },
  termsVetted: { label: 'Terms vetted' },
  createdBy: { label: 'Created by' },
  approvedBy: { label: 'Approved by' },
}

export const commissionRuleMeta: EntityMeta = {
  key: 'commissionRule',
  table: '',
  label: 'Commission rule',
  labelPlural: 'Commission rules',
  titleField: 'name',
  statusField: 'status',
  spec: commissionRuleSpec,
  fields: [
    { key: 'name', input: 'text' },
    { key: 'scope', input: 'select', options: RULE_SCOPES },
    { key: 'scopeValue', input: 'text' },
    { key: 'percentOfSale', input: 'number' },
    { key: 'capInr', input: 'money' },
    { key: 'effectiveFrom', input: 'date' },
    { key: 'termsVetted', input: 'checkbox' },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'createdBy', input: 'ref', ref: 'employee', locked: true },
    { key: 'approvedBy', input: 'ref', ref: 'employee' },
  ],
  transitions: [
    { action: 'vet', label: 'I have read the terms and they are fine', from: ['DRAFT'], to: { field: 'status' }, actors: ['LEGAL_RISK'], show: [{ field: 'termsVetted', op: 'falsy' }], set: { termsVetted: { literal: true } }, prdRef: 'Commission PD-004 — Legal reads the terms' },
    { action: 'activate', label: 'Activate rule', from: ['DRAFT'], to: 'ACTIVE', actors: ['ADMIN', 'FINANCE'], guards: [{ field: 'termsVetted', op: 'truthy', message: 'Terms must be vetted before a rule is used for payouts' }, { field: 'createdBy', op: 'neqField', other: '_actorId', message: 'Someone else must approve, not the person who wrote it' }], tone: 'primary', prdRef: 'PD-004', set: { approvedBy: { field: '_actorId' } } },
    { action: 'retire', label: 'Retire rule', from: ['ACTIVE'], to: 'RETIRED', actors: ['ADMIN'], tone: 'danger', prdRef: 'BR-001' },
  ],
  rules: [
    { kind: 'compute', id: 'cr-summary', field: 'formula', label: 'Formula', cases: [{ when: [{ field: 'percentOfSale', op: 'eq', value: 0 }], value: { template: 'A fixed ₹{capInr} per sale' } }, { when: [{ field: 'capInr', op: 'truthy' }], value: { template: '{percentOfSale}% of sale, capped at ₹{capInr}' } }], otherwise: { template: '{percentOfSale}% of sale' }, prdRef: 'BR-001' },
  ],
  prd: ['broker-commission-payout'],
  idPrefix: 'cr',
}

/** TODO(real): commission percentages are not decided in the PRD (Finance defines payout rules) — demo values. */
export const commissionRules: CommissionRule[] = [
  { id: 'cr-001', name: 'Odisha standard', scope: 'STATE', scopeValue: 'Odisha', percentOfSale: 1, capInr: 200000, status: 'ACTIVE', termsVetted: true, createdBy: 'emp-008', approvedBy: 'emp-001', effectiveFrom: '2026-11-01' },
  { id: 'cr-002', name: 'All-India fallback', scope: 'ALL_INDIA', scopeValue: '', percentOfSale: 0.75, capInr: null, status: 'DRAFT', termsVetted: false, createdBy: 'emp-008', approvedBy: '', effectiveFrom: '2027-01-01' },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in commissionRuleMeta.rules. */
export const commissionRuleRules: BusinessRule[] = [
  {
    id: 'cr-scope-value',
    type: 'guard',
    entity: 'commissionRule',
    description: 'PD-002',
    priority: 100,
    when: { any: [{ not: { field: 'scope', op: 'neq', value: 'ALL_INDIA' } }, { field: 'scopeValue', op: 'notEmpty' }] },
    field: 'scopeValue',
    message: 'Name the state or region the rule applies to',
    tests: [
      { input: { scope: 'ALL_INDIA_OTHER', scopeValue: '' }, expectErrors: ['scopeValue'] },
      { input: { scope: 'ALL_INDIA_OTHER', scopeValue: 'x' } },
    ],
  },
]

export const entity: Entity<CommissionRule> = {
  name: 'commissionRule',
  rows: commissionRules,
  spec: commissionRuleSpec,
  rules: commissionRuleRules,
  relations: [
    { field: 'createdBy', to: 'employee' },
    { field: 'approvedBy', to: 'employee' },
  ],
}
