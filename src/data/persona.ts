/**
 * Persona — demo sign-in identities for the static site. Each persona maps a role to records in the
 * other entities so every journey can be exercised without a backend. Real sign-in (phone + OTP for
 * customers, company login for staff) replaces this when the API exists.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import { ACTOR_ROLES, type ActorRole } from './role'

export type Persona = {
  id: string
  label: string
  role: ActorRole
  /** Demo Google account email (shown for the persona; real Google sign-in will match on it). */
  email: string
  accountId: string
  sellerId: string
  brokerId: string
  employeeId: string
}

export const personaSpec: EntitySpec = {
  label: { label: 'Label', required: true, min: 2, max: 80 },
  email: { label: 'Google email', type: 'email' },
  role: { label: 'Role', required: true, enum: ACTOR_ROLES },
}

export const personaMeta: EntityMeta = {
  key: 'persona',
  table: '',
  label: 'Persona',
  labelPlural: 'Personas',
  titleField: 'label',
  spec: personaSpec,
  fields: [
    { key: 'label', input: 'text' },
    { key: 'role', input: 'select', options: ACTOR_ROLES },
    { key: 'email', input: 'email' },
    { key: 'accountId', input: 'ref', ref: 'account' },
    { key: 'sellerId', input: 'ref', ref: 'seller' },
    { key: 'brokerId', input: 'ref', ref: 'broker' },
    { key: 'employeeId', input: 'ref', ref: 'employee' },
  ],
  transitions: [],
  rules: [],
  prd: ['user-onboarding-and-roles'],
  idPrefix: 'per',
}

export const personas: Persona[] = [
  { id: 'per-guest', label: 'Guest (not signed in)', role: 'GUEST', email: '', accountId: '', sellerId: '', brokerId: '', employeeId: '' },
  { id: 'per-buyer', label: 'Priya Mohanty — Buyer', role: 'BUYER', email: 'priya.mohanty@gmail.com', accountId: 'acc-002', sellerId: '', brokerId: '', employeeId: '' },
  { id: 'per-seller', label: 'Ramesh Sahoo — Seller', role: 'SELLER', email: 'ramesh.sahoo@gmail.com', accountId: 'acc-001', sellerId: 'sel-001', brokerId: '', employeeId: '' },
  { id: 'per-broker', label: 'Sanjay Behera — Broker', role: 'BROKER', email: 'sanjay.behera@gmail.com', accountId: 'acc-003', sellerId: '', brokerId: 'brk-001', employeeId: '' },
  { id: 'per-admin', label: 'Vineet Kumar — Admin', role: 'ADMIN', email: 'vineet@bhoomipe.in', accountId: '', sellerId: '', brokerId: '', employeeId: 'emp-001' },
  { id: 'per-vlead', label: 'Subhash Mishra — Verification Lead', role: 'VERIFICATION_LEAD', email: 'subhash@bhoomipe.in', accountId: '', sellerId: '', brokerId: '', employeeId: 'emp-003' },
  { id: 'per-verifier', label: 'Kavya Pradhan — Verifier', role: 'VERIFIER', email: 'kavya@bhoomipe.in', accountId: '', sellerId: '', brokerId: '', employeeId: 'emp-004' },
  { id: 'per-support', label: 'Rohit Swain — Support', role: 'SUPPORT', email: 'rohit@bhoomipe.in', accountId: '', sellerId: '', brokerId: '', employeeId: 'emp-005' },
  { id: 'per-bops', label: 'Meera Biswal — Broker Ops', role: 'BROKER_OPS', email: 'meera@bhoomipe.in', accountId: '', sellerId: '', brokerId: '', employeeId: 'emp-006' },
  { id: 'per-field', label: 'Bikash Rout — Field Agent', role: 'FIELD_AGENT', email: 'bikash.rout@gmail.com', accountId: '', sellerId: '', brokerId: '', employeeId: 'emp-007' },
  { id: 'per-finance', label: 'Nisha Senapati — Finance', role: 'FINANCE', email: 'nisha@bhoomipe.in', accountId: '', sellerId: '', brokerId: '', employeeId: 'emp-008' },
  { id: 'per-content', label: 'Arjun Panda — Content Admin', role: 'CONTENT_ADMIN', email: 'arjun@bhoomipe.in', accountId: '', sellerId: '', brokerId: '', employeeId: 'emp-009' },
  { id: 'per-legal', label: 'Sneha Mahapatra — Legal / Risk', role: 'LEGAL_RISK', email: 'sneha@bhoomipe.in', accountId: '', sellerId: '', brokerId: '', employeeId: 'emp-010' },
  { id: 'per-leadership', label: 'Gaurav Tripathy — Leadership', role: 'LEADERSHIP', email: 'gaurav@bhoomipe.in', accountId: '', sellerId: '', brokerId: '', employeeId: 'emp-011' },
]
