/** PartnerReferral — consent-first referral to a reviewed partner with minimum data shared (Closed Partner Panel). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'
/** The same list as in data/partner.ts; a test keeps them equal. Copied because an entity file loads on its own. */
const PARTNER_CATEGORIES = ['FINANCE', 'LEGAL', 'DOCUMENT_HELP'] as const

export const REFERRAL_STATUSES = ['NEED_OPEN', 'PARTNER_SELECTED', 'CONSENT_REQUESTED', 'CONSENT_GRANTED', 'HANDED_OFF', 'IN_PROGRESS', 'CLOSED'] as const
export const REFERRAL_SOURCES = ['FINANCING_CANDIDATE', 'SUPPORT_RAISED', 'ADMIN_CREATED'] as const
export const REFERRAL_OUTCOMES = ['COMPLETED', 'NOT_PROCEEDED', 'DECLINED_BY_CUSTOMER', 'WITHDRAWN_BY_CUSTOMER', 'PARTNER_UNRESPONSIVE', 'CANCELLED_BY_ADMIN', 'STOPPED_INCIDENT'] as const

export type PartnerReferral = {
  id: string
  referralNo: string
  referralType: (typeof PARTNER_CATEGORIES)[number]
  source: (typeof REFERRAL_SOURCES)[number]
  customerUserId: string
  listingId: string
  reason: string
  partnerId: string
  status: (typeof REFERRAL_STATUSES)[number]
  consentGiven: boolean
  handoffChannel: 'SECURE_LINK' | 'ADMIN_MANUAL' | ''
  closureOutcome: (typeof REFERRAL_OUTCOMES)[number] | ''
  closureNote: string
  createdAt: string
  sourceRef: string
  needCode: string
  needApprovedBy: string
  needApprovedAt: string
  consentId: string
  payloadHash: string
  handedOffBy: string
  handedOffAt: string
  partnerAcknowledgedAt: string
  closedBy: string
  closedAt: string
  createdBy: string
  updatedAt: string
  stoppedReason: string
}

export const partnerReferralSpec: EntitySpec = {
  referralType: { label: 'Referral type', required: true, enum: PARTNER_CATEGORIES },
  source: { label: 'Source', required: true, enum: REFERRAL_SOURCES },
  customerUserId: { label: 'Customer', required: true },
  reason: { label: 'Reason', required: true, min: 20, max: 1000 },
  closureNote: { label: 'Closure note', max: 1000 },
  sourceRef: { label: "Source ref" },
  needCode: { label: "Need code" },
  needApprovedBy: { label: "Need approved by" },
  needApprovedAt: { label: "Need approved at" },
  consentId: { label: "Consent" },
  payloadHash: { label: "Payload hash" },
  handedOffBy: { label: "Handed off by" },
  handedOffAt: { label: "Handed off at" },
  partnerAcknowledgedAt: { label: "Partner acknowledged at" },
  closedBy: { label: "Closed by" },
  closedAt: { label: "Closed at" },
  createdBy: { label: "Created by" },
  updatedAt: { label: "Updated at" },
  id: { label: 'Id', required: true },
  referralNo: { label: 'Referral no' },
  listingId: { label: 'Listing' },
  partnerId: { label: 'Partner' },
  status: { label: 'Status', enum: REFERRAL_STATUSES },
  consentGiven: { label: 'Consent given' },
  handoffChannel: { label: 'Handoff channel' },
  closureOutcome: { label: 'Closure outcome', enum: REFERRAL_OUTCOMES },
  createdAt: { label: 'Created at', type: 'date' },
  stoppedReason: { label: 'Why it was stopped' },
}

export const partnerReferralMeta: EntityMeta = {
  key: 'partnerReferral',
  table: 'PartnerReferral',
  label: 'Partner referral',
  labelPlural: 'Partner referrals',
  titleField: 'referralNo',
  statusField: 'status',
  spec: partnerReferralSpec,
  fields: [
    { key: 'referralNo', input: 'readonly', locked: true },
    { key: 'referralType', input: 'select', options: PARTNER_CATEGORIES },
    { key: 'source', input: 'select', options: REFERRAL_SOURCES },
    { key: 'customerUserId', input: 'ref', ref: 'account' },
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'reason', input: 'textarea' },
    { key: 'partnerId', input: 'ref', ref: 'partner', locked: true },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'consentGiven', input: 'checkbox', locked: true },
    { key: 'handoffChannel', input: 'select', options: ['SECURE_LINK', 'ADMIN_MANUAL'], locked: true },
    { key: 'closureOutcome', input: 'select', options: REFERRAL_OUTCOMES, locked: true },
    { key: 'closureNote', input: 'textarea', locked: true },
    { key: 'sourceRef', input: 'text', locked: true },
    { key: 'needCode', input: 'text', locked: true },
    { key: 'needApprovedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'needApprovedAt', input: 'datetime', locked: true },
    { key: 'consentId', input: 'text', locked: true },
    { key: 'payloadHash', input: 'text', locked: true },
    { key: 'handedOffBy', input: 'ref', ref: 'account', locked: true },
    { key: 'handedOffAt', input: 'datetime', locked: true },
    { key: 'partnerAcknowledgedAt', input: 'datetime', locked: true },
    { key: 'closedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'closedAt', input: 'datetime', locked: true },
    { key: 'createdBy', input: 'ref', ref: 'account', locked: true },
    { key: 'updatedAt', input: 'datetime', locked: true },
    { key: 'stoppedReason', input: 'textarea', locked: true },
  ],
  transitions: [
    { action: 'stop', label: 'Stop the hand-off', from: ['HANDED_OFF', 'IN_PROGRESS'], to: 'CLOSED', actors: ['ADMIN'], inputs: ['stoppedReason'], guards: [{ field: 'stoppedReason', op: 'minLength', value: 20, message: 'Say what went wrong (at least 20 characters)' }], set: { closureOutcome: { literal: 'STOPPED_INCIDENT' }, closedAt: { now: true } }, effects: [{ kind: 'update', entity: 'handoffPacket', foreignKey: 'referralId', values: { revokedAt: { now: true }, revokedBy: { field: '_actorId' } } }, { kind: 'create', entity: 'partnerIncident', values: { partnerId: { field: 'partnerId' }, referralId: { field: 'id' }, kind: { literal: 'OVER_SHARING' }, description: { field: 'stoppedReason' }, status: { literal: 'OPEN' }, createdAt: { now: true }, openedBy: { field: '_actorId' } } }], tone: 'danger', prdRef: 'Partner Panel TR-014' },
    { action: 'withdraw', label: 'Take back my yes', from: ['CONSENT_GRANTED', 'HANDED_OFF', 'IN_PROGRESS'], to: 'CLOSED', actors: ['BUYER', 'SELLER', 'BROKER', 'SUPPORT'], set: { closureOutcome: { literal: 'WITHDRAWN_BY_CUSTOMER' }, consentGiven: { literal: false }, closedAt: { now: true } }, effects: [{ kind: 'update', entity: 'referralConsent', foreignKey: 'referralId', values: { withdrawnAt: { now: true }, withdrawnBy: { field: '_actorId' } } }, { kind: 'update', entity: 'handoffPacket', foreignKey: 'referralId', values: { revokedAt: { now: true }, revokedBy: { field: '_actorId' } } }], tone: 'danger', prdRef: 'Partner Panel TR-005' },
    { action: 'decline', label: 'No, do not share', from: ['CONSENT_REQUESTED'], to: 'CLOSED', actors: ['BUYER', 'SELLER', 'BROKER'], set: { closureOutcome: { literal: 'DECLINED_BY_CUSTOMER' }, closedAt: { now: true } }, effects: [{ kind: 'create', entity: 'referralConsent', saveAs: '_consentId', values: { referralId: { field: 'id' }, customerUserId: { field: 'customerUserId' }, partnerId: { field: 'partnerId' }, referralType: { field: 'referralType' }, shareProfileId: { literal: '' }, fieldsShared: { literal: ['name', 'mobile', 'district', 'reason'] }, payloadHash: { literal: '' }, consentTextVersion: { literal: 'v1' }, language: { field: '_language' }, decision: { literal: 'DECLINED' }, method: { literal: 'APP' }, sessionId: { literal: '' }, decidedAt: { now: true }, expiresAt: { daysFromNow: 30 }, withdrawnAt: { literal: '' }, withdrawnBy: { literal: '' } } }, { kind: 'create', entity: 'notification', values: { recipientRole: { literal: 'ADMIN' }, title: { literal: 'A customer said no to a partner referral' }, body: { template: '{referralNo}' }, link: { template: '/admin/partners/referrals/{id}' }, read: { literal: false } } }], prdRef: 'Partner Panel EC-002' },
    { action: 'select_partner', label: 'Select reviewed partner', from: ['NEED_OPEN'], to: 'PARTNER_SELECTED', actors: ['ADMIN'], inputs: ['partnerId'], guards: [{ field: 'referralType', op: 'neq', value: 'FINANCE', message: 'Finance referrals are switched off for now' }, { field: 'partnerId', op: 'truthy', message: 'Pick a partner from the closed panel' }], prdRef: 'Partner Panel BR-001', related: [{ entity: 'partner', foreignKey: 'id', localKey: 'partnerId', where: [{ field: 'status', op: 'eq', value: 'REVIEWED' }, { field: 'agreementValidUntil', op: 'future', message: undefined }], expect: 'some', message: 'The partner must be reviewed and have a valid agreement' }] },
    { action: 'request_consent', label: 'Request customer consent', from: ['PARTNER_SELECTED', 'CONSENT_GRANTED'], to: 'CONSENT_REQUESTED', actors: ['ADMIN', 'SUPPORT'], prdRef: 'Partner Panel BR-002', related: [{ entity: 'partner', foreignKey: 'id', localKey: 'partnerId', where: [{ field: 'status', op: 'eq', value: 'REVIEWED' }, { field: 'agreementValidUntil', op: 'future', message: undefined }], expect: 'some', message: 'The partner must be reviewed and have a valid agreement' }], effects: [{ kind: 'create', entity: 'notification', values: { recipientAccountId: { field: 'customerUserId' }, title: { literal: 'A partner can help you. May we share your details?' }, body: { literal: 'Read what we would share, then say yes or no.' }, link: { template: '/consent/{id}' }, read: { literal: false } } }] },
    { action: 'consent_granted', label: 'Yes, share my details', from: ['CONSENT_REQUESTED'], to: 'CONSENT_GRANTED', actors: ['BUYER', 'SELLER', 'BROKER'], set: { consentGiven: { literal: true } }, prdRef: 'Partner Panel BR-002', guards: [{ field: 'customerUserId', op: 'neq', value: '', message: 'This request has no customer' }], effects: [{ kind: 'create', entity: 'referralConsent', saveAs: '_consentId', values: { referralId: { field: 'id' }, customerUserId: { field: 'customerUserId' }, partnerId: { field: 'partnerId' }, referralType: { field: 'referralType' }, shareProfileId: { literal: '' }, fieldsShared: { literal: ['name', 'mobile', 'district', 'reason'] }, payloadHash: { literal: '' }, consentTextVersion: { literal: 'v1' }, language: { field: '_language' }, decision: { literal: 'GRANTED' }, method: { literal: 'APP' }, sessionId: { literal: '' }, decidedAt: { now: true }, expiresAt: { daysFromNow: 30 }, withdrawnAt: { literal: '' }, withdrawnBy: { literal: '' } } }, { kind: 'create', entity: 'notification', values: { recipientRole: { literal: 'ADMIN' }, title: { literal: 'A customer agreed to a partner referral' }, body: { template: '{referralNo}' }, link: { template: '/admin/partners/referrals/{id}' }, read: { literal: false } } }] },
    { action: 'hand_off', label: 'Hand off (minimum details)', from: ['CONSENT_GRANTED'], to: 'HANDED_OFF', actors: ['ADMIN'], inputs: ['handoffChannel'], guards: [{ field: 'consentGiven', op: 'truthy', message: 'No referral without the customer’s consent' }, { field: 'handoffChannel', op: 'truthy', message: 'Pick an approved hand-off channel' }], tone: 'primary', prdRef: 'Partner Panel BR-003', related: [{ entity: 'partner', foreignKey: 'id', localKey: 'partnerId', where: [{ field: 'status', op: 'eq', value: 'REVIEWED' }, { field: 'agreementValidUntil', op: 'future', message: undefined }], expect: 'some', message: 'The partner must be reviewed and have a valid agreement' }, { entity: 'referralConsent', foreignKey: 'referralId', where: [{ field: 'decision', op: 'eq', value: 'GRANTED' }, { field: 'withdrawnAt', op: 'falsy' }, { field: 'expiresAt', op: 'future', message: undefined }], expect: 'some', message: 'The customer has not agreed, or took it back' }], effects: [{ kind: 'create', entity: 'handoffPacket', values: { referralId: { field: 'id' }, payloadEncrypted: { literal: '' }, payloadHash: { literal: '' }, tokenHash: { literal: '' }, contactId: { literal: '' }, expiresAt: { daysFromNow: 3 }, maxViews: { literal: 3 }, viewCount: { literal: 0 }, viewLimit: { literal: 3 }, viewsUsed: { literal: 0 }, accessCode: { literal: '4821' }, revokedAt: { literal: '' }, revokedBy: { literal: '' }, payloadPurgedAt: { literal: '' }, createdAt: { now: true } } }], set: { handedOffBy: { field: '_actorId' }, handedOffAt: { now: true } } },
    { action: 'acknowledged', label: 'Partner acknowledged', from: ['HANDED_OFF'], to: 'IN_PROGRESS', actors: ['ADMIN'], prdRef: 'Partner Panel §17', set: { partnerAcknowledgedAt: { now: true } } },
    { action: 'close', label: 'Close with outcome', from: ['NEED_OPEN', 'PARTNER_SELECTED', 'CONSENT_REQUESTED', 'CONSENT_GRANTED', 'HANDED_OFF', 'IN_PROGRESS'], to: 'CLOSED', actors: ['ADMIN'], inputs: ['closureOutcome', 'closureNote'], guards: [{ field: 'closureOutcome', op: 'truthy', message: 'Record the outcome so partner quality can be learned' }], prdRef: 'Partner Panel BR-004', set: { closedBy: { field: '_actorId' }, closedAt: { now: true } } },
  ],
  rules: [
    { kind: 'set', id: 'prf-no', when: [{ field: 'referralNo', op: 'falsy' }], set: { referralNo: { template: 'R-{id}' } }, prdRef: 'PartnerReferral.referral_no unique, from a sequence' },
  ],
  prd: ['admin-partner-panel', 'buyer-financing-capture'],
  idPrefix: 'prf',
}

export const partnerReferrals: PartnerReferral[] = [
  { id: 'prf-001', referralNo: 'R-000001', referralType: 'FINANCE', source: 'FINANCING_CANDIDATE', customerUserId: 'acc-005', listingId: 'lst-002', reason: 'Buyer needs about 60% financing for the Patia plot and agreed to a referral.', partnerId: 'ptn-001', status: 'CONSENT_GRANTED', consentGiven: true, handoffChannel: '', closureOutcome: '', closureNote: '', createdAt: '2026-11-27T06:00:00.000Z', sourceRef: "prf-001-source", needCode: "PAR-01", needApprovedBy: "acc-001", needApprovedAt: "2026-11-28T05:30:00.000Z", consentId: "", payloadHash: "a3f9c2e1", handedOffBy: "acc-001", handedOffAt: "2026-11-28T05:30:00.000Z", partnerAcknowledgedAt: "2026-11-28T05:30:00.000Z", closedBy: "acc-001", closedAt: "2026-11-28T05:30:00.000Z", createdBy: "acc-001", updatedAt: "2026-11-27T06:00:00.000Z", stoppedReason: '' },
  { id: 'prf-002', referralNo: 'R-000002', referralType: 'LEGAL', source: 'SUPPORT_RAISED', customerUserId: 'acc-002', listingId: 'lst-001', reason: 'Buyer wants an independent title check before negotiating.', partnerId: '', status: 'NEED_OPEN', consentGiven: false, handoffChannel: '', closureOutcome: '', closureNote: '', createdAt: '2026-12-15T06:00:00.000Z', sourceRef: "prf-002-source", needCode: "PAR-02", needApprovedBy: "acc-002", needApprovedAt: "2026-12-04T09:15:00.000Z", consentId: "", payloadHash: "7bd04e9a", handedOffBy: "acc-002", handedOffAt: "2026-12-04T09:15:00.000Z", partnerAcknowledgedAt: "2026-12-04T09:15:00.000Z", closedBy: "acc-002", closedAt: "2026-12-04T09:15:00.000Z", createdBy: "acc-002", updatedAt: "2026-12-15T06:00:00.000Z", stoppedReason: '' },
]

export const entity: Entity<PartnerReferral> = {
  name: 'partnerReferral',
  rows: partnerReferrals,
  spec: partnerReferralSpec,
  rules: [],
  relations: [
    { field: 'customerUserId', to: 'account' },
    { field: 'listingId', to: 'listing' },
    { field: 'partnerId', to: 'partner' },
    { field: 'needApprovedBy', to: 'account' },
    { field: 'handedOffBy', to: 'account' },
    { field: 'closedBy', to: 'account' },
    { field: 'createdBy', to: 'account' },
    { field: 'consentId', to: 'referralConsent' },
  ],
}
