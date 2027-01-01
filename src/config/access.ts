/**
 * config/access.ts — which roles may open each screen. Screen-level RBAC as data;
 * record-level actions are governed by each entity's transition `actors`.
 * TODO(real): the final permission matrix is still open (User Onboarding DEP-004).
 */
import { EMPLOYEE_ROLES } from '../data/role'

const ALL_STAFF = EMPLOYEE_ROLES
const ACCOUNT_HOLDERS = ['BUYER', 'SELLER', 'BROKER'] as const

export const ACCESS = {
  public: ['GUEST', ...ACCOUNT_HOLDERS, ...ALL_STAFF],
  /** Menu-only: items shown to guests (signed-in people can still open the route). */
  guests: ['GUEST'],
  account: [...ACCOUNT_HOLDERS, ...ALL_STAFF],
  /** Every account can browse and enquire as a buyer (User Onboarding PD-007). */
  buyer: ACCOUNT_HOLDERS,
  seller: ['SELLER'],
  broker: ['BROKER'],
  /** Listing land: sellers, and brokers for the owners they work with. */
  lister: ['SELLER', 'BROKER'],
  adminOverview: ALL_STAFF,
  support: ['SUPPORT', 'ADMIN'],
  verification: ['ADMIN', 'VERIFICATION_LEAD', 'VERIFIER', 'LEGAL_RISK'],
  kyc: ['ADMIN', 'VERIFICATION_LEAD', 'VERIFIER', 'BROKER_OPS'],
  boundary: ['ADMIN', 'VERIFICATION_LEAD', 'VERIFIER'],
  documents: ['ADMIN', 'VERIFICATION_LEAD', 'VERIFIER', 'SUPPORT'],
  crm: ['SUPPORT', 'ADMIN'],
  siteVisits: ['SUPPORT', 'ADMIN', 'FIELD_AGENT'],
  bookings: ['SUPPORT', 'ADMIN'],
  complaints: ['SUPPORT', 'ADMIN', 'LEADERSHIP', 'LEGAL_RISK', 'FINANCE'],
  payments: ['FINANCE', 'ADMIN', 'SUPPORT'],
  partners: ['ADMIN', 'SUPPORT'],
  monitoring: ['ADMIN', 'SUPPORT'],
  trust: ['CONTENT_ADMIN', 'ADMIN', 'FIELD_AGENT'],
  brokers: ['BROKER_OPS', 'ADMIN', 'FINANCE', 'LEADERSHIP', 'SUPPORT'],
  /** Commission rules: Legal reads the terms before a rule is used. */
  commissionRules: ['BROKER_OPS', 'ADMIN', 'FINANCE', 'LEADERSHIP', 'SUPPORT', 'LEGAL_RISK'],
  ai: ['VERIFIER', 'VERIFICATION_LEAD', 'ADMIN', 'SUPPORT'],
  access: ['ADMIN'],
  fieldAssist: ['FIELD_AGENT', 'ADMIN'],
  /** Customer accounts: Admins and Legal / Risk Reviewers (suspend with a reason), Support reads. */
  accounts: ['ADMIN', 'LEGAL_RISK', 'SUPPORT'],
  /** Field checks asked for by verifiers are done by the field team. */
  fieldChecks: ['FIELD_AGENT', 'ADMIN', 'VERIFICATION_LEAD', 'VERIFIER'],
  /** AI safety rules are approved and switched off by Admins only. */
  aiAdmin: ['ADMIN'],
  /** Assisted invitations: field agents and support. */
  invite: ['FIELD_AGENT', 'SUPPORT', 'ADMIN'],
  /** Settings Admins change without a release. */
  settings: ['ADMIN'],
  finance: ['FINANCE', 'ADMIN'],
} as const satisfies Record<string, readonly string[]>

export type AccessKey = keyof typeof ACCESS
