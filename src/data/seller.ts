/** Seller — seller profile and identity verification (Seller Onboarding: Seller, KycReview, KYC state machine). */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const SELLER_ROLES = ['OWNER', 'DEVELOPER', 'REPRESENTATIVE'] as const
export const SELLER_KYC_STATUSES = ['OWNER_CONFIRMATION_PENDING', 'KYC_PENDING', 'KYC_SUBMITTED', 'KYC_APPROVED', 'KYC_REJECTED', 'KYC_HOLD', 'SUSPENDED'] as const
/** Safe categories a seller may see — the internal reason never leaves staff screens (KycReview). */
export const SELLER_REASON_CATEGORIES = ['NAME_MISMATCH', 'AADHAAR_AUTH_FAILED', 'DOCUMENT_UNREADABLE', 'DUPLICATE_PROFILE', 'OTHER'] as const

export type Seller = {
  id: string
  accountId: string
  role: (typeof SELLER_ROLES)[number]
  kycStatus: (typeof SELLER_KYC_STATUSES)[number]
  assistedOnboarding: boolean
  agentId: string
  district: string
  address: string
  aadhaarMaskedReference: string
  rejectionCount: number
  reapplyAllowedAt: string
  kycSubmittedAt: string
  sellerReasonCategory: (typeof SELLER_REASON_CATEGORIES)[number] | ''
  internalReason: string
  createdAt: string
}

export const sellerSpec: EntitySpec = {
  accountId: { label: 'Account', required: true },
  role: { label: 'Seller type', required: true, enum: SELLER_ROLES },
  district: { label: 'District', required: true },
  address: { label: 'Address', required: true, min: 10, max: 300 },
  aadhaarMaskedReference: { label: 'Aadhaar reference', pattern: /^(X{4}-X{4}-\d{4})?$/, patternName: 'must be masked as XXXX-XXXX-1234 — the full number is never stored (PD-005)' },
  rejectionCount: { label: 'Rejections', type: 'number', min: 0 },
  internalReason: { label: 'Internal reason', max: 2000 },
  id: { label: 'Id', required: true },
  kycStatus: { label: 'Kyc status', enum: SELLER_KYC_STATUSES },
  assistedOnboarding: { label: 'Assisted onboarding' },
  agentId: { label: 'Agent' },
  reapplyAllowedAt: { label: 'Reapply allowed at', type: 'date' },
  kycSubmittedAt: { label: 'Kyc submitted at', type: 'date' },
  sellerReasonCategory: { label: 'Seller reason category', enum: SELLER_REASON_CATEGORIES },
  createdAt: { label: 'Created at', type: 'date' },
}

const REVIEWERS = ['ADMIN', 'VERIFICATION_LEAD', 'VERIFIER'] as const

export const sellerMeta: EntityMeta = {
  key: 'seller',
  table: 'Seller',
  label: 'Seller',
  labelPlural: 'Sellers',
  titleField: 'accountId',
  statusField: 'kycStatus',
  spec: sellerSpec,
  fields: [
    { key: 'accountId', input: 'ref', ref: 'account' },
    { key: 'role', input: 'select', options: SELLER_ROLES },
    { key: 'district', input: 'ref', ref: 'geography', refFilter: { type: 'DISTRICT' } },
    { key: 'address', input: 'textarea' },
    { key: 'kycStatus', input: 'readonly', locked: true },
    { key: 'assistedOnboarding', input: 'checkbox', locked: true },
    { key: 'agentId', input: 'ref', ref: 'employee', locked: true },
    { key: 'aadhaarMaskedReference', input: 'readonly', locked: true },
    { key: 'rejectionCount', input: 'readonly', locked: true },
    { key: 'sellerReasonCategory', input: 'select', options: SELLER_REASON_CATEGORIES, locked: true },
    { key: 'internalReason', input: 'textarea', staffOnly: true, locked: true },
  ],
  transitions: [
    { action: 'name_mismatch', label: 'Name differs from Aadhaar', from: ['KYC_SUBMITTED'], to: 'KYC_HOLD', actors: REVIEWERS, inputs: ['internalReason'], guards: [{ field: 'internalReason', op: 'minLength', value: 20, message: 'Write both names and what differs (at least 20 characters)' }], set: { sellerReasonCategory: { literal: 'NAME_MISMATCH' } }, effects: [{ kind: 'create', entity: 'notification', values: { recipientRole: { literal: 'LEGAL_RISK' }, title: { literal: 'Name does not match Aadhaar' }, body: { template: '{internalReason}' }, link: { template: '/admin/kyc/{id}' }, read: { literal: false } } }, { kind: 'create', entity: 'notification', values: { recipientSellerId: { field: 'id' }, title: { literal: 'The name on your profile differs from your Aadhaar' }, body: { literal: 'Support will help you correct it. Your lands stay saved.' }, link: { literal: '/seller' }, read: { literal: false } } }], prdRef: 'User Onboarding PD-025' },
    { action: 'owner_confirms', label: 'Owner confirms invitation (OTP)', from: ['OWNER_CONFIRMATION_PENDING'], to: 'KYC_PENDING', actors: ['SELLER'], prdRef: 'Seller Onboarding §17' },
    { action: 'aadhaar_auth', label: 'Complete Aadhaar authentication', from: ['KYC_PENDING', 'KYC_HOLD'], to: 'KYC_SUBMITTED', actors: ['SELLER', 'FIELD_AGENT'], set: { kycSubmittedAt: { now: true }, aadhaarMaskedReference: { literal: 'XXXX-XXXX-4821' } }, prdRef: 'Seller Onboarding §17' },
    { action: 'approve', label: 'Approve KYC', from: ['KYC_SUBMITTED'], to: 'KYC_APPROVED', actors: REVIEWERS, prdRef: 'TR: only ADMIN / VERIFICATION_TEAM approve; never automatic', effects: [{ kind: 'create', entity: 'notification', values: { recipientSellerId: { field: 'id' }, title: { literal: 'Your identity check is approved' }, body: { literal: 'Your lands can now go live after review, and you can add documents.' }, link: { literal: '/seller' }, read: { literal: false } } }, { kind: 'update', entity: 'account', foreignKey: 'id', localKey: 'accountId', values: { nameLocked: { literal: true } } }] },
    { action: 'more_info', label: 'Request more info', from: ['KYC_SUBMITTED'], to: 'KYC_HOLD', actors: REVIEWERS, inputs: ['sellerReasonCategory', 'internalReason'], guards: [{ field: 'sellerReasonCategory', op: 'truthy', message: 'Pick the reason category the seller will see' }], prdRef: 'Seller Onboarding §17', effects: [{ kind: 'create', entity: 'notification', values: { recipientSellerId: { field: 'id' }, title: { literal: 'We need one more thing for your identity check' }, body: { template: 'Reason: {sellerReasonCategory}. Open your seller page to continue.' }, link: { literal: '/seller' }, read: { literal: false } } }] },
    { action: 'reject', label: 'Reject KYC', from: ['KYC_SUBMITTED'], to: 'KYC_REJECTED', actors: REVIEWERS, inputs: ['sellerReasonCategory', 'internalReason'], guards: [{ field: 'sellerReasonCategory', op: 'truthy', message: 'Pick the reason category the seller will see' }], set: { rejectionCount: { increment: 'rejectionCount' }, reapplyAllowedAt: { daysFromNow: 1 } }, tone: 'danger', prdRef: 'Seller Onboarding §17, PD-006', effects: [{ kind: 'create', entity: 'notification', values: { recipientSellerId: { field: 'id' }, title: { literal: 'Your identity check was not approved' }, body: { template: 'Reason: {sellerReasonCategory}. You can try again after 24 hours.' }, link: { literal: '/seller' }, read: { literal: false } } }] },
    { action: 'reapply', label: 'Reapply', from: ['KYC_REJECTED'], to: 'KYC_SUBMITTED', actors: ['SELLER'], guards: [{ field: 'rejectionCount', op: 'lt', value: 3, message: 'After three rejections only an Admin can allow another attempt (PD-006)' }, { field: 'reapplyAllowedAt', op: 'past', message: 'You can reapply 24 hours after a rejection (PD-006)' }], set: { kycSubmittedAt: { now: true } }, prdRef: 'PD-006' },
    { action: 'allow_attempt', label: 'Allow another attempt', from: ['KYC_REJECTED'], to: 'KYC_PENDING', actors: ['ADMIN'], guards: [{ field: 'rejectionCount', op: 'gte', value: 3, message: 'Needed only after three rejections' }], prdRef: 'PD-006' },
    { action: 'suspend', label: 'Suspend (fraud / risk)', from: '*', to: 'SUSPENDED', actors: ['ADMIN'], inputs: ['internalReason'], guards: [{ field: 'internalReason', op: 'minLength', value: 20, message: 'A suspension needs a reason of at least 20 characters' }], tone: 'danger', prdRef: 'Seller Onboarding §17' },
    { action: 'reinstate', label: 'Reinstate', from: ['SUSPENDED'], to: 'KYC_PENDING', actors: ['ADMIN'], prdRef: 'Seller Onboarding §17' },
  ],
  rules: [
    { kind: 'compute', id: 'seller-kyc-age', field: 'kycWaiting', label: 'KYC waiting', cases: [{ when: [{ field: 'kycStatus', op: 'eq', value: 'KYC_SUBMITTED' }, { field: 'kycSubmittedAt', op: 'olderThanDays', value: 1 }], value: { literal: 'Over 24 h — Verification Lead' } }, { when: [{ field: 'kycStatus', op: 'eq', value: 'KYC_SUBMITTED' }], value: { literal: 'Within 24 h' } }], otherwise: { literal: '—' }, prdRef: 'Seller Onboarding PD-008 — a manual KYC review waiting over 24 hours goes to the Verification Lead' },
    { kind: 'compute', id: 'seller-can-list', field: 'canSubmitListing', label: 'Listings can go live', cases: [{ when: [{ field: 'kycStatus', op: 'eq', value: 'KYC_APPROVED' }], value: { literal: true } }], otherwise: { literal: false }, prdRef: 'BR-001, FR-004 (starting and submitting a listing is allowed before KYC; going live is not)' },
  ],
  prd: ['seller-onboarding'],
  idPrefix: 'sel',
}

export const sellers: Seller[] = [
  { id: 'sel-001', accountId: 'acc-001', role: 'OWNER', kycStatus: 'KYC_APPROVED', assistedOnboarding: false, agentId: '', district: 'geo-khordha', address: 'Plot 12, Patia Road, Bhubaneswar', aadhaarMaskedReference: 'XXXX-XXXX-1180', rejectionCount: 0, reapplyAllowedAt: '', kycSubmittedAt: '', sellerReasonCategory: '', internalReason: '', createdAt: '2026-10-20T06:00:00.000Z' },
  { id: 'sel-002', accountId: 'acc-004', role: 'REPRESENTATIVE', kycStatus: 'KYC_SUBMITTED', assistedOnboarding: true, agentId: 'emp-007', district: 'geo-puri', address: 'Near Panchayat office, Pipili, Puri', aadhaarMaskedReference: 'XXXX-XXXX-5532', rejectionCount: 0, reapplyAllowedAt: '', kycSubmittedAt: '2026-11-10T08:00:00.000Z', sellerReasonCategory: '', internalReason: '', createdAt: '2026-11-10T07:00:00.000Z' },
  { id: 'sel-003', accountId: 'acc-007', role: 'OWNER', kycStatus: 'OWNER_CONFIRMATION_PENDING', assistedOnboarding: true, agentId: 'emp-007', district: 'geo-cuttack', address: 'Village road, Banki, Cuttack', aadhaarMaskedReference: '', rejectionCount: 0, reapplyAllowedAt: '', kycSubmittedAt: '', sellerReasonCategory: '', internalReason: '', createdAt: '2026-12-18T04:05:00.000Z' },
  { id: 'sel-004', accountId: 'acc-009', role: 'OWNER', kycStatus: 'KYC_APPROVED', assistedOnboarding: false, agentId: '', district: 'geo-khordha', address: 'Near Jatni railway station, Jatni', aadhaarMaskedReference: 'XXXX-XXXX-1200', rejectionCount: 0, reapplyAllowedAt: '', kycSubmittedAt: '', sellerReasonCategory: '', internalReason: '', createdAt: '2026-10-10T06:00:00.000Z' },
  { id: 'sel-005', accountId: 'acc-010', role: 'OWNER', kycStatus: 'KYC_APPROVED', assistedOnboarding: false, agentId: '', district: 'geo-mysuru', address: 'Near Kabini canal bridge, Hullahalli', aadhaarMaskedReference: 'XXXX-XXXX-1337', rejectionCount: 0, reapplyAllowedAt: '', kycSubmittedAt: '', sellerReasonCategory: '', internalReason: '', createdAt: '2026-10-14T06:00:00.000Z' },
  { id: 'sel-006', accountId: 'acc-011', role: 'OWNER', kycStatus: 'KYC_APPROVED', assistedOnboarding: true, agentId: 'emp-007', district: 'geo-guntur', address: 'Near Kaza toll plaza, Kaza', aadhaarMaskedReference: 'XXXX-XXXX-1474', rejectionCount: 0, reapplyAllowedAt: '', kycSubmittedAt: '', sellerReasonCategory: '', internalReason: '', createdAt: '2026-10-18T06:00:00.000Z' },
  { id: 'sel-007', accountId: 'acc-012', role: 'OWNER', kycStatus: 'KYC_APPROVED', assistedOnboarding: false, agentId: '', district: 'geo-rangareddy', address: 'Near Kothur industrial area gate, Kothur', aadhaarMaskedReference: 'XXXX-XXXX-1611', rejectionCount: 0, reapplyAllowedAt: '', kycSubmittedAt: '', sellerReasonCategory: '', internalReason: '', createdAt: '2026-10-22T06:00:00.000Z' },
  { id: 'sel-008', accountId: 'acc-013', role: 'OWNER', kycStatus: 'KYC_APPROVED', assistedOnboarding: true, agentId: 'emp-007', district: 'geo-coimbatore', address: 'Near Kinathukadavu bus stand, Kinathukadavu', aadhaarMaskedReference: 'XXXX-XXXX-1748', rejectionCount: 0, reapplyAllowedAt: '', kycSubmittedAt: '', sellerReasonCategory: '', internalReason: '', createdAt: '2026-10-26T06:00:00.000Z' },
  { id: 'sel-009', accountId: 'acc-014', role: 'OWNER', kycStatus: 'KYC_APPROVED', assistedOnboarding: false, agentId: '', district: 'geo-cuttack', address: 'Near Athagarh bus stand, Athagarh', aadhaarMaskedReference: 'XXXX-XXXX-1885', rejectionCount: 0, reapplyAllowedAt: '', kycSubmittedAt: '', sellerReasonCategory: '', internalReason: '', createdAt: '2026-10-30T06:00:00.000Z' },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in sellerMeta.rules. */
export const sellerRules: BusinessRule[] = [
  {
    id: 'seller-assisted-agent',
    type: 'guard',
    entity: 'seller',
    description: 'BR-002',
    priority: 100,
    when: { any: [{ not: { field: 'assistedOnboarding', op: 'truthy' } }, { field: 'agentId', op: 'notEmpty' }] },
    field: 'agentId',
    message: 'Assisted onboarding must record the field agent (BR-002)',
    tests: [
      { input: { assistedOnboarding: true, agentId: '' }, expectErrors: ['agentId'] },
      { input: { assistedOnboarding: true, agentId: 'x' } },
    ],
  },
]

export const entity: Entity<Seller> = {
  name: 'seller',
  rows: sellers,
  spec: sellerSpec,
  rules: sellerRules,
  relations: [
    { field: 'accountId', to: 'account' },
    { field: 'district', to: 'geography' },
    { field: 'agentId', to: 'employee' },
  ],
}
