/** PartnerReferral — consent-first referral to a reviewed partner with minimum data shared (Closed Partner Panel). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import { PARTNER_CATEGORIES } from './partner'

export const REFERRAL_STATUSES = ['NEED_OPEN', 'PARTNER_SELECTED', 'CONSENT_REQUESTED', 'CONSENT_GRANTED', 'HANDED_OFF', 'IN_PROGRESS', 'CLOSED'] as const
export const REFERRAL_SOURCES = ['FINANCING_CANDIDATE', 'SUPPORT_RAISED', 'ADMIN_CREATED'] as const
export const REFERRAL_OUTCOMES = ['COMPLETED', 'NOT_PROCEEDED', 'DECLINED_BY_CUSTOMER', 'WITHDRAWN_BY_CUSTOMER', 'PARTNER_UNRESPONSIVE', 'CANCELLED_BY_ADMIN'] as const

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
}

export const partnerReferralSpec: EntitySpec = {
  referralType: { label: 'Referral type', required: true, enum: PARTNER_CATEGORIES },
  source: { label: 'Source', required: true, enum: REFERRAL_SOURCES },
  customerUserId: { label: 'Customer', required: true },
  reason: { label: 'Reason', required: true, min: 20, max: 1000 },
  closureNote: { label: 'Closure note', max: 1000 },
}

export const partnerReferralMeta: EntityMeta = {
  key: 'partnerReferral',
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
  ],
  transitions: [
    { action: 'select_partner', label: 'Select reviewed partner', from: ['NEED_OPEN'], to: 'PARTNER_SELECTED', actors: ['ADMIN'], inputs: ['partnerId'], guards: [{ field: 'partnerId', op: 'truthy', message: 'Pick a partner from the closed panel' }], prdRef: 'Partner Panel BR-001' },
    { action: 'request_consent', label: 'Request customer consent', from: ['PARTNER_SELECTED'], to: 'CONSENT_REQUESTED', actors: ['ADMIN', 'SUPPORT'], prdRef: 'Partner Panel BR-002' },
    { action: 'consent_granted', label: 'Customer consented', from: ['CONSENT_REQUESTED'], to: 'CONSENT_GRANTED', actors: ['BUYER', 'SELLER', 'ADMIN'], set: { consentGiven: { literal: true } }, prdRef: 'Partner Panel BR-002' },
    { action: 'hand_off', label: 'Hand off (minimum details)', from: ['CONSENT_GRANTED'], to: 'HANDED_OFF', actors: ['ADMIN'], inputs: ['handoffChannel'], guards: [{ field: 'consentGiven', op: 'truthy', message: 'No referral without the customer’s consent (BR-002)' }, { field: 'handoffChannel', op: 'truthy', message: 'Pick an approved hand-off channel' }], tone: 'primary', prdRef: 'Partner Panel BR-003' },
    { action: 'acknowledged', label: 'Partner acknowledged', from: ['HANDED_OFF'], to: 'IN_PROGRESS', actors: ['ADMIN'], prdRef: 'Partner Panel §17' },
    { action: 'close', label: 'Close with outcome', from: ['NEED_OPEN', 'PARTNER_SELECTED', 'CONSENT_REQUESTED', 'CONSENT_GRANTED', 'HANDED_OFF', 'IN_PROGRESS'], to: 'CLOSED', actors: ['ADMIN'], inputs: ['closureOutcome', 'closureNote'], guards: [{ field: 'closureOutcome', op: 'truthy', message: 'Record the outcome so partner quality can be learned (BR-004)' }], prdRef: 'Partner Panel BR-004' },
  ],
  rules: [
    { kind: 'set', id: 'prf-no', when: [{ field: 'referralNo', op: 'falsy' }], set: { referralNo: { template: 'R-{id}' } }, prdRef: 'PartnerReferral.referral_no unique, from a sequence' },
  ],
  prd: ['admin-partner-panel', 'buyer-financing-capture'],
  idPrefix: 'prf',
}

export const partnerReferrals: PartnerReferral[] = [
  { id: 'prf-001', referralNo: 'R-000001', referralType: 'FINANCE', source: 'FINANCING_CANDIDATE', customerUserId: 'acc-005', listingId: 'lst-002', reason: 'Buyer needs about 60% financing for the Patia plot and agreed to a referral.', partnerId: 'ptn-001', status: 'CONSENT_GRANTED', consentGiven: true, handoffChannel: '', closureOutcome: '', closureNote: '', createdAt: '2026-11-27T06:00:00.000Z' },
  { id: 'prf-002', referralNo: 'R-000002', referralType: 'LEGAL', source: 'SUPPORT_RAISED', customerUserId: 'acc-002', listingId: 'lst-001', reason: 'Buyer wants an independent title check before negotiating.', partnerId: '', status: 'NEED_OPEN', consentGiven: false, handoffChannel: '', closureOutcome: '', closureNote: '', createdAt: '2026-12-15T06:00:00.000Z' },
]
