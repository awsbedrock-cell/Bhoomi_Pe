/** Role — Phase 1 role list (User Onboarding & Roles, "Employee roles for Phase 1") plus customer journeys. */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const CUSTOMER_ROLES = ['GUEST', 'BUYER', 'SELLER', 'BROKER'] as const
export const EMPLOYEE_ROLES = [
  'ADMIN', 'VERIFICATION_LEAD', 'VERIFIER', 'SUPPORT', 'BROKER_OPS',
  'CONTENT_ADMIN', 'FIELD_AGENT', 'FINANCE', 'LEGAL_RISK', 'LEADERSHIP',
] as const
export const ACTOR_ROLES = [...CUSTOMER_ROLES, ...EMPLOYEE_ROLES, 'SYSTEM'] as const
/**
 * New-employee wizard: ten roles reached through teams, three options or fewer on each screen
 * (User Onboarding prototype "New employee · team and role"). TODO(real): HR confirms team names.
 */
export const EMPLOYEE_TEAMS = {
  VERIFICATION: ['VERIFICATION_LEAD', 'VERIFIER', 'LEGAL_RISK'],
  CUSTOMERS: ['SUPPORT', 'FIELD_AGENT', 'CONTENT_ADMIN'],
  MONEY_AND_BROKERS: ['BROKER_OPS', 'FINANCE'],
  LEADERSHIP: ['ADMIN', 'LEADERSHIP'],
} as const satisfies Record<string, readonly (typeof EMPLOYEE_ROLES)[number][]>

export type CustomerRole = (typeof CUSTOMER_ROLES)[number]
export type EmployeeRole = (typeof EMPLOYEE_ROLES)[number]
export type ActorRole = (typeof ACTOR_ROLES)[number]

export type Role = {
  id: string
  roleKey: ActorRole
  label: string
  kind: 'CUSTOMER' | 'EMPLOYEE' | 'SYSTEM'
  usedIn: string
  /** Admin-level roles need a second Admin's approval to grant (PD-012, PD-019). */
  adminLevel: boolean
  isAdminLevel: boolean
}

export const roleSpec: EntitySpec = {
  roleKey: { label: 'Role key', required: true, enum: ACTOR_ROLES },
  label: { label: 'Label', required: true, min: 2, max: 60 },
  kind: { label: 'Kind', required: true, enum: ['CUSTOMER', 'EMPLOYEE', 'SYSTEM'] },
  usedIn: { label: 'Used in', max: 200 },
  isAdminLevel: { label: "Is admin level" },
  id: { label: 'Id', required: true },
  adminLevel: { label: 'Admin level' },
}

export const roleMeta: EntityMeta = {
  key: 'role',
  table: 'Role',
  label: 'Role',
  labelPlural: 'Roles',
  titleField: 'label',
  spec: roleSpec,
  fields: [
    { key: 'roleKey', input: 'select', options: ACTOR_ROLES, locked: true },
    { key: 'label', input: 'text' },
    { key: 'kind', input: 'select', options: ['CUSTOMER', 'EMPLOYEE', 'SYSTEM'], locked: true },
    { key: 'usedIn', input: 'textarea' },
    { key: 'adminLevel', input: 'checkbox', locked: true },
    { key: 'isAdminLevel', input: 'checkbox', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['user-onboarding-and-roles'],
  idPrefix: 'rol',
}

export const roles: Role[] = [
  { id: 'rol-guest', roleKey: 'GUEST', label: 'Guest', kind: 'CUSTOMER', usedIn: 'Browsing and opening property pages without an account (PD-005)', adminLevel: false, isAdminLevel: false },
  { id: 'rol-buyer', roleKey: 'BUYER', label: 'Buyer', kind: 'CUSTOMER', usedIn: 'Search, property pages, request hub, saves, bookings', adminLevel: false, isAdminLevel: true },
  { id: 'rol-seller', roleKey: 'SELLER', label: 'Seller / Landowner', kind: 'CUSTOMER', usedIn: 'Seller onboarding, listing submission, status, documents, demand', adminLevel: false, isAdminLevel: false },
  { id: 'rol-broker', roleKey: 'BROKER', label: 'Broker', kind: 'CUSTOMER', usedIn: 'Broker onboarding, claims, deals, payouts, share cards', adminLevel: false, isAdminLevel: true },
  { id: 'rol-admin', roleKey: 'ADMIN', label: 'Admin', kind: 'EMPLOYEE', usedIn: 'Employee management, overrides, escalations', adminLevel: true, isAdminLevel: false },
  { id: 'rol-vlead', roleKey: 'VERIFICATION_LEAD', label: 'Verification Lead', kind: 'EMPLOYEE', usedIn: 'Listing verification decisions, placing a listing on hold', adminLevel: false, isAdminLevel: true },
  { id: 'rol-verifier', roleKey: 'VERIFIER', label: 'Verifier / Verification Team', kind: 'EMPLOYEE', usedIn: 'Boundary, media and document review', adminLevel: false, isAdminLevel: false },
  { id: 'rol-support', roleKey: 'SUPPORT', label: 'Support / Sales', kind: 'EMPLOYEE', usedIn: 'Leads, qualification, site visits, complaints', adminLevel: false, isAdminLevel: true },
  { id: 'rol-bops', roleKey: 'BROKER_OPS', label: 'Broker Operations', kind: 'EMPLOYEE', usedIn: 'Broker KYC, attribution claims, disputes', adminLevel: false, isAdminLevel: false },
  { id: 'rol-content', roleKey: 'CONTENT_ADMIN', label: 'Content Admin', kind: 'EMPLOYEE', usedIn: 'Trust content review and publishing', adminLevel: false, isAdminLevel: true },
  { id: 'rol-field', roleKey: 'FIELD_AGENT', label: 'Field Agent / Field Executive', kind: 'EMPLOYEE', usedIn: 'Assisted sign-up, field checks, monitoring reports', adminLevel: false, isAdminLevel: false },
  { id: 'rol-finance', roleKey: 'FINANCE', label: 'Finance', kind: 'EMPLOYEE', usedIn: 'Payments, refunds, payout checks', adminLevel: false, isAdminLevel: true },
  { id: 'rol-legal', roleKey: 'LEGAL_RISK', label: 'Legal / Risk Reviewer', kind: 'EMPLOYEE', usedIn: 'Held and disputed listings', adminLevel: false, isAdminLevel: false },
  { id: 'rol-leadership', roleKey: 'LEADERSHIP', label: 'Leadership', kind: 'EMPLOYEE', usedIn: 'Escalated disputes', adminLevel: false, isAdminLevel: true },
  { id: 'rol-system', roleKey: 'SYSTEM', label: 'System', kind: 'SYSTEM', usedIn: 'Automatic transitions (duplicate detection, routing, timers)', adminLevel: false, isAdminLevel: false },
]

export const entity: Entity<Role> = {
  name: 'role',
  rows: roles,
  spec: roleSpec,
  rules: [],
  relations: [],
}
