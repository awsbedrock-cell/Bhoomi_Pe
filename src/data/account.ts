/** Account — one account per phone number; journeys attach to it (User Onboarding & Roles PD-001, PD-007, BR-002). */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const LANGUAGES = ['EN', 'HI', 'OD'] as const
export const JOURNEYS = ['BUYER', 'SELLER', 'BROKER'] as const
export const SELL_INTENTS = ['OWN_LAND', 'ON_BEHALF_OF_OWNER', 'AS_BROKER'] as const
export const SIGN_IN_METHODS = ['PHONE_OTP', 'GOOGLE'] as const
export const ACCOUNT_STATUSES = ['INVITATION_PENDING', 'ACTIVE', 'SUSPENDED', 'DELETED'] as const

/** OTP rules shared by every external sign-in (PD-015, PD-026). */
export const OTP_RULES = { length: 6, validityMinutes: 10, maxWrongTries: 5, lockMinutes: 15, maxSendsPerHour: 5, maxCallsPerHour: 3 } as const
/** Current terms & privacy version; a person accepts the new version at their next sign-in after a change (User Onboarding PD-025). TODO(real): Legal publishes versions. */
export const TERMS_VERSION = 'v2'
/** Session length: 30 days for customers, 12 hours for staff, one device at a time (PD-028). */
export const SESSION_HOURS = { customer: 30 * 24, staff: 12 } as const

export type Account = {
  id: string
  name: string
  mobile: string
  language: (typeof LANGUAGES)[number]
  email: string
  journeys: (typeof JOURNEYS)[number][]
  signInMethods: (typeof SIGN_IN_METHODS)[number][]
  sellIntent: (typeof SELL_INTENTS)[number] | ''
  status: (typeof ACCOUNT_STATUSES)[number]
  nameLocked: boolean
  termsVersion: string
  deletionRequestedAt: string
  assistedBy: string
  suspendedReason: string
  recoveryReason: string
  createdAt: string
  phoneChangedAt: string
  recoveryRequestedAt: string
  recoveryNewMobile: string
  lastActiveAt: string
}

export const accountSpec: EntitySpec = {
  name: { label: 'Name', required: true, min: 2, max: 100 },
  mobile: { label: 'Mobile number', type: 'phone' },
  language: { label: 'Language', required: true, enum: LANGUAGES },
  email: { label: 'Email', type: 'email' },
  status: { label: 'Status', required: true, enum: ACCOUNT_STATUSES },
  suspendedReason: { label: 'Suspension reason', max: 500 },
  id: { label: 'Id', required: true },
  journeys: { label: 'Journeys' },
  signInMethods: { label: 'Sign in methods' },
  sellIntent: { label: 'Sell intent', enum: SELL_INTENTS },
  nameLocked: { label: 'Name locked' },
  termsVersion: { label: 'Terms version' },
  deletionRequestedAt: { label: 'Deletion requested at', type: 'date' },
  assistedBy: { label: 'Assisted by' },
  recoveryReason: { label: 'Recovery reason' },
  createdAt: { label: 'Created at', type: 'date' },
  phoneChangedAt: { label: 'Phone changed at', type: 'date' },
  recoveryRequestedAt: { label: 'Recovery requested at', type: 'date' },
  recoveryNewMobile: { label: 'Recovery new mobile' },
  lastActiveAt: { label: 'Last active at', type: 'date' },
}

export const accountMeta: EntityMeta = {
  key: 'account',
  table: 'User',
  label: 'Account',
  labelPlural: 'Accounts',
  titleField: 'name',
  statusField: 'status',
  spec: accountSpec,
  fields: [
    { key: 'name', input: 'text' },
    { key: 'mobile', input: 'phone' },
    { key: 'language', input: 'select', options: LANGUAGES },
    { key: 'email', input: 'email' },
    { key: 'journeys', input: 'multiselect', options: JOURNEYS },
    { key: 'signInMethods', input: 'multiselect', options: SIGN_IN_METHODS, locked: true },
    { key: 'sellIntent', input: 'select', options: SELL_INTENTS },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'nameLocked', input: 'checkbox', locked: true },
    { key: 'termsVersion', input: 'readonly', locked: true },
    { key: 'deletionRequestedAt', input: 'datetime', locked: true },
    { key: 'assistedBy', input: 'ref', ref: 'employee', locked: true },
    { key: 'suspendedReason', input: 'textarea', staffOnly: true, locked: true },
    { key: 'recoveryReason', input: 'textarea', staffOnly: true, locked: true },
    { key: 'phoneChangedAt', input: 'datetime', locked: true },
    { key: 'recoveryRequestedAt', input: 'datetime', locked: true, staffOnly: true },
    { key: 'recoveryNewMobile', input: 'phone', locked: true, staffOnly: true },
    { key: 'lastActiveAt', input: 'datetime', locked: true },
  ],
  transitions: [
    { action: 'confirm_invitation', label: 'Confirm invitation with OTP', from: ['INVITATION_PENDING'], to: 'ACTIVE', actors: ['BUYER', 'SELLER', 'BROKER', 'SYSTEM'], prdRef: 'PD-015' },
    { action: 'process_deletion', label: 'Delete account (keep legal records)', from: ['ACTIVE', 'SUSPENDED'], to: 'DELETED', actors: ['ADMIN', 'LEGAL_RISK'], guards: [{ field: 'deletionRequestedAt', op: 'truthy', message: 'Only a deletion the person asked for can be processed' }], tone: 'danger', prdRef: 'User Onboarding PD-020 — deal, KYC and payment records are kept for the period Legal sets; everything else is removed' },
    { action: 'suspend', label: 'Suspend account', from: ['ACTIVE'], to: 'SUSPENDED', actors: ['ADMIN', 'LEGAL_RISK'], inputs: ['suspendedReason'], guards: [{ field: 'suspendedReason', op: 'minLength', value: 20, message: 'A suspension needs a reason of at least 20 characters' }], tone: 'danger', prdRef: 'PD-020' },
    { action: 'restore', label: 'Restore account', from: ['SUSPENDED'], to: 'ACTIVE', actors: ['ADMIN', 'LEGAL_RISK'], prdRef: 'PD-020' },
    { action: 'recover', label: 'Recover account to a new number', from: ['ACTIVE'], to: 'ACTIVE', actors: ['SUPPORT', 'ADMIN'], inputs: ['mobile', 'recoveryReason'], ask: [{ key: '_idChecked', label: 'The Aadhaar check was done again (sellers and brokers)', input: 'checkbox' }], set: { recoveryRequestedAt: { literal: '' }, recoveryNewMobile: { literal: '' }, phoneChangedAt: { now: true } }, effects: [{ kind: 'create', entity: 'notification', values: { recipientAccountId: { field: 'id' }, title: { literal: 'Your account has moved to your new number' }, body: { literal: 'Sign in with the new number from now on. If this was not you, call us.' }, link: { literal: '/account' }, read: { literal: false } } }], guards: [{ field: 'mobile', op: 'truthy', message: 'Enter the new number' }, { field: 'recoveryReason', op: 'minLength', value: 20, message: 'Record how the person proved who they are (at least 20 characters)' }], prdRef: 'User Onboarding FR-009, PD-016 (support-assisted recovery)' },
    { action: 'refuse_recovery', label: 'Refuse the request', from: ['ACTIVE', 'SUSPENDED'], to: { field: 'status' }, actors: ['SUPPORT', 'ADMIN'], show: [{ field: 'recoveryRequestedAt', op: 'truthy' }], inputs: ['recoveryReason'], guards: [{ field: 'recoveryReason', op: 'minLength', value: 20, message: 'Write why the person could not prove who they are (at least 20 characters)' }], set: { recoveryRequestedAt: { literal: '' }, recoveryNewMobile: { literal: '' } }, effects: [{ kind: 'create', entity: 'notification', values: { recipientAccountId: { field: 'id' }, title: { literal: 'We did not move your account' }, body: { literal: 'Somebody asked to move it to another number and could not prove who they are. Your number stays as it is.' }, link: { literal: '/account' }, read: { literal: false } } }], tone: 'danger', prdRef: 'User Onboarding PD-029' },
    { action: 'delete', label: 'Delete on user request', from: ['ACTIVE', 'SUSPENDED'], to: 'DELETED', actors: ['ADMIN'], tone: 'danger', prdRef: 'PD-020' },
  ],
  rules: [
    { kind: 'compute', id: 'acct-mobile-display', field: 'mobileDisplay', label: 'Mobile', cases: [], otherwise: { format: 'last4', field: 'mobile' }, prdRef: 'Request Hub ADR-001' },
  ],
  prd: ['user-onboarding-and-roles'],
  idPrefix: 'acc',
}

export const accounts: Account[] = [
  { id: 'acc-001', name: 'Ramesh Sahoo', mobile: '9437012345', language: 'OD', email: '', journeys: ['SELLER', 'BUYER'], signInMethods: ['PHONE_OTP'], sellIntent: 'OWN_LAND', status: 'ACTIVE', nameLocked: true, termsVersion: 'v1', deletionRequestedAt: '', assistedBy: '', suspendedReason: '', recoveryReason: '', createdAt: '2026-10-20T05:30:00.000Z', phoneChangedAt: '', recoveryRequestedAt: '', recoveryNewMobile: '', lastActiveAt: '2026-10-20T05:30:00.000Z' },
  { id: 'acc-002', name: 'Priya Mohanty', mobile: '9861023456', language: 'EN', email: 'priya.mohanty@gmail.com', journeys: ['BUYER'], signInMethods: ['PHONE_OTP', 'GOOGLE'], sellIntent: '', status: 'ACTIVE', nameLocked: false, termsVersion: 'v1', deletionRequestedAt: '', assistedBy: '', suspendedReason: '', recoveryReason: '', createdAt: '2026-11-02T09:10:00.000Z', phoneChangedAt: '', recoveryRequestedAt: '', recoveryNewMobile: '', lastActiveAt: '2026-11-02T09:10:00.000Z' },
  { id: 'acc-003', name: 'Sanjay Behera', mobile: '7008034567', language: 'OD', email: '', journeys: ['BROKER', 'BUYER'], signInMethods: ['PHONE_OTP'], sellIntent: 'AS_BROKER', status: 'ACTIVE', nameLocked: true, termsVersion: 'v1', deletionRequestedAt: '', assistedBy: '', suspendedReason: '', recoveryReason: '', createdAt: '2026-10-25T11:00:00.000Z', phoneChangedAt: '', recoveryRequestedAt: '', recoveryNewMobile: '', lastActiveAt: '2026-10-25T11:00:00.000Z' },
  { id: 'acc-004', name: 'Lakshmi Das', mobile: '8249045678', language: 'OD', email: '', journeys: ['SELLER', 'BUYER'], signInMethods: ['PHONE_OTP'], sellIntent: 'ON_BEHALF_OF_OWNER', status: 'ACTIVE', nameLocked: false, termsVersion: 'v1', deletionRequestedAt: '', assistedBy: 'emp-007', suspendedReason: '', recoveryReason: '', createdAt: '2026-11-10T06:45:00.000Z', phoneChangedAt: '', recoveryRequestedAt: '', recoveryNewMobile: '', lastActiveAt: '2026-11-10T06:45:00.000Z' },
  { id: 'acc-005', name: 'Amit Agarwal', mobile: '9938056789', language: 'HI', email: 'amit.agarwal@mail.in', journeys: ['BUYER'], signInMethods: ['PHONE_OTP'], sellIntent: '', status: 'ACTIVE', nameLocked: false, termsVersion: 'v1', deletionRequestedAt: '', assistedBy: '', suspendedReason: '', recoveryReason: '', createdAt: '2026-11-21T14:20:00.000Z', phoneChangedAt: '', recoveryRequestedAt: '', recoveryNewMobile: '', lastActiveAt: '2026-11-21T14:20:00.000Z' },
  { id: 'acc-006', name: 'Deepak Nayak', mobile: '9776067890', language: 'OD', email: '', journeys: ['BROKER', 'BUYER'], signInMethods: ['PHONE_OTP'], sellIntent: 'AS_BROKER', status: 'ACTIVE', nameLocked: false, termsVersion: 'v1', deletionRequestedAt: '', assistedBy: '', suspendedReason: '', recoveryReason: '', createdAt: '2026-12-01T08:00:00.000Z', phoneChangedAt: '', recoveryRequestedAt: '', recoveryNewMobile: '', lastActiveAt: '2026-12-01T08:00:00.000Z' },
  { id: 'acc-007', name: 'Sunita Patra', mobile: '9040078901', language: 'OD', email: '', journeys: ['SELLER', 'BUYER'], signInMethods: ['PHONE_OTP'], sellIntent: 'OWN_LAND', status: 'INVITATION_PENDING', nameLocked: false, termsVersion: '', deletionRequestedAt: '', assistedBy: 'emp-007', suspendedReason: '', recoveryReason: '', createdAt: '2026-12-18T04:00:00.000Z', phoneChangedAt: '', recoveryRequestedAt: '', recoveryNewMobile: '', lastActiveAt: '2026-12-18T04:00:00.000Z' },
  { id: 'acc-008', name: 'Rakesh Jena', mobile: '8895089012', language: 'EN', email: '', journeys: ['BUYER'], signInMethods: ['PHONE_OTP'], sellIntent: '', status: 'SUSPENDED', nameLocked: false, termsVersion: 'v1', deletionRequestedAt: '', assistedBy: '', suspendedReason: 'Repeated fake site visit requests reported by three owners', recoveryReason: '', createdAt: '2026-11-05T10:30:00.000Z', phoneChangedAt: '', recoveryRequestedAt: '', recoveryNewMobile: '', lastActiveAt: '2026-11-05T10:30:00.000Z' },
  { id: 'acc-009', name: 'Bijay Mohapatra', mobile: '9040002608', language: 'OD', email: '', journeys: ['SELLER', 'BUYER'], signInMethods: ['PHONE_OTP'], sellIntent: 'OWN_LAND', status: 'ACTIVE', nameLocked: true, termsVersion: 'v2', deletionRequestedAt: '', assistedBy: '', suspendedReason: '', recoveryReason: '', createdAt: '2026-10-09T06:00:00.000Z', phoneChangedAt: '', recoveryRequestedAt: '', recoveryNewMobile: '', lastActiveAt: '2026-10-09T06:00:00.000Z' },
  { id: 'acc-010', name: 'Manjunath Gowda', mobile: '9437010527', language: 'EN', email: '', journeys: ['SELLER', 'BUYER'], signInMethods: ['PHONE_OTP'], sellIntent: 'OWN_LAND', status: 'ACTIVE', nameLocked: true, termsVersion: 'v2', deletionRequestedAt: '', assistedBy: '', suspendedReason: '', recoveryReason: '', createdAt: '2026-10-13T06:00:00.000Z', phoneChangedAt: '', recoveryRequestedAt: '', recoveryNewMobile: '', lastActiveAt: '2026-10-13T06:00:00.000Z' },
  { id: 'acc-011', name: 'Lakshmi Devi Kolla', mobile: '7848018446', language: 'EN', email: '', journeys: ['SELLER', 'BUYER'], signInMethods: ['PHONE_OTP'], sellIntent: 'OWN_LAND', status: 'ACTIVE', nameLocked: true, termsVersion: 'v2', deletionRequestedAt: '', assistedBy: '', suspendedReason: '', recoveryReason: '', createdAt: '2026-10-17T06:00:00.000Z', phoneChangedAt: '', recoveryRequestedAt: '', recoveryNewMobile: '', lastActiveAt: '2026-10-17T06:00:00.000Z' },
  { id: 'acc-012', name: 'Srinivas Reddy', mobile: '9938026365', language: 'EN', email: '', journeys: ['SELLER', 'BUYER'], signInMethods: ['PHONE_OTP'], sellIntent: 'OWN_LAND', status: 'ACTIVE', nameLocked: true, termsVersion: 'v2', deletionRequestedAt: '', assistedBy: '', suspendedReason: '', recoveryReason: '', createdAt: '2026-10-21T06:00:00.000Z', phoneChangedAt: '', recoveryRequestedAt: '', recoveryNewMobile: '', lastActiveAt: '2026-10-21T06:00:00.000Z' },
  { id: 'acc-013', name: 'Selvi Palanisamy', mobile: '9938034284', language: 'EN', email: '', journeys: ['SELLER', 'BUYER'], signInMethods: ['PHONE_OTP'], sellIntent: 'OWN_LAND', status: 'ACTIVE', nameLocked: true, termsVersion: 'v2', deletionRequestedAt: '', assistedBy: '', suspendedReason: '', recoveryReason: '', createdAt: '2026-10-25T06:00:00.000Z', phoneChangedAt: '', recoveryRequestedAt: '', recoveryNewMobile: '', lastActiveAt: '2026-10-25T06:00:00.000Z' },
  { id: 'acc-014', name: 'Prakash Swain', mobile: '9437042203', language: 'OD', email: '', journeys: ['SELLER', 'BUYER'], signInMethods: ['PHONE_OTP'], sellIntent: 'OWN_LAND', status: 'ACTIVE', nameLocked: true, termsVersion: 'v2', deletionRequestedAt: '', assistedBy: '', suspendedReason: '', recoveryReason: '', createdAt: '2026-10-29T06:00:00.000Z', phoneChangedAt: '', recoveryRequestedAt: '', recoveryNewMobile: '', lastActiveAt: '2026-10-29T06:00:00.000Z' },
  { id: 'acc-015', name: 'Ravi Kumar Naidu', mobile: '9938050122', language: 'EN', email: '', journeys: ['BROKER', 'BUYER'], signInMethods: ['PHONE_OTP'], sellIntent: 'AS_BROKER', status: 'ACTIVE', nameLocked: true, termsVersion: 'v2', deletionRequestedAt: '', assistedBy: '', suspendedReason: '', recoveryReason: '', createdAt: '2026-10-19T06:00:00.000Z', phoneChangedAt: '', recoveryRequestedAt: '', recoveryNewMobile: '', lastActiveAt: '2026-10-19T06:00:00.000Z' },
  { id: 'acc-016', name: 'Basavaraj Patil', mobile: '8895058041', language: 'EN', email: '', journeys: ['BROKER', 'BUYER'], signInMethods: ['PHONE_OTP'], sellIntent: 'AS_BROKER', status: 'ACTIVE', nameLocked: true, termsVersion: 'v2', deletionRequestedAt: '', assistedBy: '', suspendedReason: '', recoveryReason: '', createdAt: '2026-10-24T06:00:00.000Z', phoneChangedAt: '', recoveryRequestedAt: '', recoveryNewMobile: '', lastActiveAt: '2026-10-24T06:00:00.000Z' },
  { id: 'acc-017', name: 'Murugan Subramaniam', mobile: '8895065960', language: 'EN', email: '', journeys: ['BROKER', 'BUYER'], signInMethods: ['PHONE_OTP'], sellIntent: 'AS_BROKER', status: 'ACTIVE', nameLocked: true, termsVersion: 'v2', deletionRequestedAt: '', assistedBy: '', suspendedReason: '', recoveryReason: '', createdAt: '2026-10-29T06:00:00.000Z', phoneChangedAt: '', recoveryRequestedAt: '', recoveryNewMobile: '', lastActiveAt: '2026-10-29T06:00:00.000Z' },
  { id: 'acc-018', name: 'Ananya Iyer', mobile: '7008073879', language: 'EN', email: '', journeys: ['BUYER'], signInMethods: ['PHONE_OTP', 'GOOGLE'], sellIntent: '', status: 'ACTIVE', nameLocked: false, termsVersion: 'v2', deletionRequestedAt: '', assistedBy: '', suspendedReason: '', recoveryReason: '', createdAt: '2026-11-08T06:00:00.000Z', phoneChangedAt: '', recoveryRequestedAt: '', recoveryNewMobile: '', lastActiveAt: '2026-11-08T06:00:00.000Z' },
  { id: 'acc-019', name: 'Rohit Sharma', mobile: '9040081798', language: 'EN', email: '', journeys: ['BUYER'], signInMethods: ['PHONE_OTP'], sellIntent: '', status: 'ACTIVE', nameLocked: false, termsVersion: 'v2', deletionRequestedAt: '', assistedBy: '', suspendedReason: '', recoveryReason: '', createdAt: '2026-11-11T06:00:00.000Z', phoneChangedAt: '', recoveryRequestedAt: '', recoveryNewMobile: '', lastActiveAt: '2026-11-11T06:00:00.000Z' },
  { id: 'acc-020', name: 'Kiran Rao', mobile: '9040089717', language: 'EN', email: '', journeys: ['BUYER'], signInMethods: ['PHONE_OTP', 'GOOGLE'], sellIntent: '', status: 'ACTIVE', nameLocked: false, termsVersion: 'v2', deletionRequestedAt: '', assistedBy: '', suspendedReason: '', recoveryReason: '', createdAt: '2026-11-14T06:00:00.000Z', phoneChangedAt: '', recoveryRequestedAt: '', recoveryNewMobile: '', lastActiveAt: '2026-11-14T06:00:00.000Z' },
  { id: 'acc-021', name: 'Deepa Nair', mobile: '6370097636', language: 'EN', email: '', journeys: ['BUYER'], signInMethods: ['PHONE_OTP'], sellIntent: '', status: 'ACTIVE', nameLocked: false, termsVersion: 'v2', deletionRequestedAt: '', assistedBy: '', suspendedReason: '', recoveryReason: '', createdAt: '2026-11-17T06:00:00.000Z', phoneChangedAt: '', recoveryRequestedAt: '', recoveryNewMobile: '', lastActiveAt: '2026-11-17T06:00:00.000Z' },
  { id: 'acc-022', name: 'Arjun Mehta', mobile: '7008005555', language: 'EN', email: '', journeys: ['BUYER'], signInMethods: ['PHONE_OTP', 'GOOGLE'], sellIntent: '', status: 'ACTIVE', nameLocked: false, termsVersion: 'v2', deletionRequestedAt: '', assistedBy: '', suspendedReason: '', recoveryReason: '', createdAt: '2026-11-20T06:00:00.000Z', phoneChangedAt: '', recoveryRequestedAt: '', recoveryNewMobile: '', lastActiveAt: '2026-11-20T06:00:00.000Z' },
  { id: 'acc-023', name: 'Pooja Hegde', mobile: '9938013474', language: 'EN', email: '', journeys: ['BUYER'], signInMethods: ['PHONE_OTP'], sellIntent: '', status: 'ACTIVE', nameLocked: false, termsVersion: 'v2', deletionRequestedAt: '', assistedBy: '', suspendedReason: '', recoveryReason: '', createdAt: '2026-11-23T06:00:00.000Z', phoneChangedAt: '', recoveryRequestedAt: '', recoveryNewMobile: '', lastActiveAt: '2026-11-23T06:00:00.000Z' },
  { id: 'acc-024', name: 'Suresh Babu', mobile: '9938021393', language: 'EN', email: '', journeys: ['BUYER'], signInMethods: ['PHONE_OTP', 'GOOGLE'], sellIntent: '', status: 'ACTIVE', nameLocked: false, termsVersion: 'v2', deletionRequestedAt: '', assistedBy: '', suspendedReason: '', recoveryReason: '', createdAt: '2026-11-26T06:00:00.000Z', phoneChangedAt: '', recoveryRequestedAt: '', recoveryNewMobile: '', lastActiveAt: '2026-11-26T06:00:00.000Z' },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in accountMeta.rules. */
export const accountRules: BusinessRule[] = [
  {
    id: 'acct-mobile',
    type: 'guard',
    entity: 'account',
    description: 'PD-001, PD-027 — only a deleted account has no number',
    priority: 100,
    when: { any: [{ field: 'status', op: 'eq', value: 'DELETED' }, { field: 'mobile', op: 'notEmpty' }] },
    field: 'mobile',
    message: 'An account needs a mobile number',
    tests: [
      { input: { status: 'ACTIVE', mobile: '' }, expectErrors: ['mobile'] },
      { input: { status: 'DELETED', mobile: '' } },
    ],
  },
  {
    id: 'acct-journey-sell-intent',
    type: 'guard',
    entity: 'account',
    description: 'PD-022',
    priority: 100,
    when: { any: [{ not: { field: 'sellIntent', op: 'eq', value: 'AS_BROKER' } }, { field: 'journeys', op: 'matches', value: '(^|,)BROKER(,|$)' }] },
    field: 'journeys',
    message: 'A broker intent needs the broker journey',
    tests: [
      { input: { sellIntent: 'AS_BROKER', journeys: [] }, expectErrors: ['journeys'] },
      { input: { sellIntent: 'AS_BROKER', journeys: ['BROKER'] } },
    ],
  },
]

export const entity: Entity<Account> = {
  name: 'account',
  rows: accounts,
  spec: accountSpec,
  rules: accountRules,
  relations: [
    { field: 'assistedBy', to: 'employee' },
  ],
}
