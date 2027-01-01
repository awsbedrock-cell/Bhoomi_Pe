/**
 * ReferralConsent — The customer's consent.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Closed Partner Panel).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const REFERRAL_CONSENT_LANGUAGES = ['EN', 'HI', 'OD'] as const
export const REFERRAL_CONSENT_DECISIONS = ['GRANTED', 'DECLINED'] as const

/** TODO(real): the hub gives no values for referral_type, method — free text until engineering fixes the enum. */
export type ReferralConsent = {
  id: string
  referralId: string
  customerUserId: string
  partnerId: string
  referralType: string
  shareProfileId: string
  fieldsShared: string[]
  payloadHash: string
  consentTextVersion: string
  language: (typeof REFERRAL_CONSENT_LANGUAGES)[number]
  decision: (typeof REFERRAL_CONSENT_DECISIONS)[number]
  method: string
  sessionId: string
  decidedAt: string
  expiresAt: string
  withdrawnAt: string
  withdrawnBy: string
}

export const referralConsentSpec: EntitySpec = {
  referralId: { label: "Referral", required: true },
  customerUserId: { label: "Customer user", required: true },
  partnerId: { label: "Partner", required: true },
  referralType: { label: "Referral type", required: true },
  shareProfileId: { label: "Share profile", required: true },
  fieldsShared: { label: "Fields shared" },
  payloadHash: { label: "Payload hash", required: true },
  consentTextVersion: { label: "Consent text version", required: true },
  language: { label: "Language", required: true, enum: REFERRAL_CONSENT_LANGUAGES },
  decision: { label: "Decision", required: true, enum: REFERRAL_CONSENT_DECISIONS },
  method: { label: "Method", required: true },
  sessionId: { label: "Session", required: true },
  decidedAt: { label: "Decided at", required: true },
  expiresAt: { label: "Expires at" },
  withdrawnAt: { label: "Withdrawn at" },
  withdrawnBy: { label: "Withdrawn by" },
  id: { label: 'Id', required: true },
}

export const referralConsentMeta: EntityMeta = {
  key: 'referralConsent',
  table: 'ReferralConsent',
  label: "Referral consent",
  labelPlural: "Referral consents",
  titleField: 'decision',
  spec: referralConsentSpec,
  fields: [
    { key: 'referralId', input: 'ref', ref: 'partnerReferral' },
    { key: 'customerUserId', input: 'ref', ref: 'account' },
    { key: 'partnerId', input: 'ref', ref: 'partner' },
    { key: 'referralType', input: 'text' },
    { key: 'shareProfileId', input: 'ref', ref: 'documentSharingRule' },
    { key: 'fieldsShared', input: 'readonly', locked: true },
    { key: 'payloadHash', input: 'text', locked: true },
    { key: 'consentTextVersion', input: 'text' },
    { key: 'language', input: 'select', options: REFERRAL_CONSENT_LANGUAGES },
    { key: 'decision', input: 'select', options: REFERRAL_CONSENT_DECISIONS },
    { key: 'method', input: 'text' },
    { key: 'sessionId', input: 'text' },
    { key: 'decidedAt', input: 'datetime', locked: true },
    { key: 'expiresAt', input: 'datetime', locked: true },
    { key: 'withdrawnAt', input: 'datetime', locked: true },
    { key: 'withdrawnBy', input: 'ref', ref: 'account', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['closed-partner-panel'],
  idPrefix: 'rce',
}

export const referralConsents: ReferralConsent[] = [
  { id: "rce-001", referralId: "prf-001", customerUserId: "acc-001", partnerId: "ptn-001", referralType: "OTHER", shareProfileId: "dsr-001", fieldsShared: [], payloadHash: "a3f9c2e1", consentTextVersion: "v1", language: "EN", decision: "GRANTED", method: "OTHER", sessionId: "ses-001", decidedAt: "2026-11-28T05:30:00.000Z", expiresAt: "2026-11-28T05:30:00.000Z", withdrawnAt: "2026-11-28T05:30:00.000Z", withdrawnBy: "acc-001" },
  { id: "rce-002", referralId: "prf-002", customerUserId: "acc-002", partnerId: "ptn-002", referralType: "OTHER", shareProfileId: "dsr-002", fieldsShared: [], payloadHash: "7bd04e9a", consentTextVersion: "v1", language: "HI", decision: "DECLINED", method: "OTHER", sessionId: "ses-002", decidedAt: "2026-12-04T09:15:00.000Z", expiresAt: "2026-12-04T09:15:00.000Z", withdrawnAt: "2026-12-04T09:15:00.000Z", withdrawnBy: "acc-002" },
  { id: "rce-003", referralId: "prf-001", customerUserId: "acc-003", partnerId: "ptn-003", referralType: "OTHER", shareProfileId: "dsr-003", fieldsShared: [], payloadHash: "c51e88f0", consentTextVersion: "v1", language: "OD", decision: "GRANTED", method: "OTHER", sessionId: "ses-003", decidedAt: "2026-12-11T11:40:00.000Z", expiresAt: "", withdrawnAt: "", withdrawnBy: "acc-003" },
]

export const entity: Entity<ReferralConsent> = {
  name: 'referralConsent',
  rows: referralConsents,
  spec: referralConsentSpec,
  rules: [],
  relations: [
    { field: 'referralId', to: 'partnerReferral' },
    { field: 'customerUserId', to: 'account' },
    { field: 'partnerId', to: 'partner' },
    { field: 'shareProfileId', to: 'documentSharingRule' },
    { field: 'withdrawnBy', to: 'account' },
  ],
}
