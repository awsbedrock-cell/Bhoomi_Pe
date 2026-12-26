/** CommissionRule — Admin-configurable commission formula by state, region or all India (Broker Commission & Payout Model PD-002, BR-001). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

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
    { action: 'activate', label: 'Activate rule', from: ['DRAFT'], to: 'ACTIVE', actors: ['ADMIN', 'FINANCE'], guards: [{ field: 'termsVetted', op: 'truthy', message: 'Terms must be vetted before a rule is used for payouts (PD-004)' }, { field: 'approvedBy', op: 'truthy', message: 'Record the approver' }, { field: 'approvedBy', op: 'neqField', other: 'createdBy', message: 'The approver must be different from the creator' }], tone: 'primary', prdRef: 'PD-004' },
    { action: 'retire', label: 'Retire rule', from: ['ACTIVE'], to: 'RETIRED', actors: ['ADMIN'], tone: 'danger', prdRef: 'BR-001' },
  ],
  rules: [
    { kind: 'guard', id: 'cr-scope-value', when: [{ field: 'scope', op: 'neq', value: 'ALL_INDIA' }], require: [{ field: 'scopeValue', op: 'truthy' }], message: 'Name the state or region the rule applies to', prdRef: 'PD-002' },
    { kind: 'compute', id: 'cr-summary', field: 'formula', label: 'Formula', cases: [{ when: [{ field: 'capInr', op: 'truthy' }], value: { template: '{percentOfSale}% of sale, capped at ₹{capInr}' } }], otherwise: { template: '{percentOfSale}% of sale' }, prdRef: 'BR-001' },
  ],
  prd: ['broker-commission-payout'],
  idPrefix: 'cr',
}

/** TODO(real): commission percentages are not decided in the PRD (Finance defines payout rules) — demo values. */
export const commissionRules: CommissionRule[] = [
  { id: 'cr-001', name: 'Odisha standard', scope: 'STATE', scopeValue: 'Odisha', percentOfSale: 1, capInr: 200000, status: 'ACTIVE', termsVetted: true, createdBy: 'emp-008', approvedBy: 'emp-001', effectiveFrom: '2026-11-01' },
  { id: 'cr-002', name: 'All-India fallback', scope: 'ALL_INDIA', scopeValue: '', percentOfSale: 0.75, capInr: null, status: 'DRAFT', termsVetted: false, createdBy: 'emp-008', approvedBy: '', effectiveFrom: '2027-01-01' },
]
