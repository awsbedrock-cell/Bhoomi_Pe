/** BrokerShareEvent — a verified broker shares a listing card with attribution; only allowlisted public fields (Verified Property Marketing Assets). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

export const SHARE_CHANNELS = ['WHATSAPP', 'COPY_LINK'] as const
/** Public fields a share card may carry — never documents, owner contact or buyer data. */
export const SHARE_ALLOWLIST = ['title', 'locationText', 'sizeDisplay', 'priceDisplay', 'propertyType', 'verifiedBadge'] as const

export type BrokerShareEvent = {
  id: string
  brokerId: string
  listingId: string
  channel: (typeof SHARE_CHANNELS)[number]
  brokerIsVerifiedAtShare: boolean
  refAttached: boolean
  cardLanguage: string
  contactName: string
  contactMobile: string
  includesBoundary: boolean
  clicks: number
  createdAt: string
}

export const brokerShareEventSpec: EntitySpec = {
  brokerId: { label: 'Broker', required: true },
  listingId: { label: 'Listing', required: true },
  channel: { label: 'Channel', required: true, enum: SHARE_CHANNELS },
  cardLanguage: { label: 'Card language', required: true, enum: ['EN', 'HI', 'OD'] },
  contactName: { label: 'Shared with', max: 100 },
  contactMobile: { label: 'Their mobile', type: 'phone' },
}

export const brokerShareEventMeta: EntityMeta = {
  key: 'brokerShareEvent',
  label: 'Share event',
  labelPlural: 'Share events',
  titleField: 'listingId',
  spec: brokerShareEventSpec,
  fields: [
    { key: 'brokerId', input: 'ref', ref: 'broker', locked: true },
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'channel', input: 'select', options: SHARE_CHANNELS },
    { key: 'cardLanguage', input: 'select', options: ['EN', 'HI', 'OD'] },
    { key: 'contactName', input: 'text' },
    { key: 'contactMobile', input: 'phone' },
    { key: 'includesBoundary', input: 'checkbox', locked: true },
    { key: 'brokerIsVerifiedAtShare', input: 'checkbox', locked: true },
    { key: 'refAttached', input: 'checkbox', locked: true },
    { key: 'clicks', input: 'readonly', locked: true },
  ],
  transitions: [],
  rules: [
    { kind: 'set', id: 'share-ref-only-verified', when: [{ field: 'brokerIsVerifiedAtShare', op: 'falsy' }], set: { refAttached: { literal: false } }, prdRef: 'Marketing Assets: attribution ref only for verified brokers' },
  ],
  prd: ['broker-marketing-assets'],
  idPrefix: 'shr',
}

export const brokerShareEvents: BrokerShareEvent[] = [
  { id: 'shr-001', brokerId: 'brk-001', listingId: 'lst-002', channel: 'WHATSAPP', brokerIsVerifiedAtShare: true, refAttached: true, cardLanguage: 'OD', contactName: 'Amit Agarwal', contactMobile: '9938056789', includesBoundary: true, clicks: 23, createdAt: '2026-11-20T05:00:00.000Z' },
  { id: 'shr-002', brokerId: 'brk-001', listingId: 'lst-001', channel: 'COPY_LINK', brokerIsVerifiedAtShare: true, refAttached: true, cardLanguage: 'EN', contactName: 'Amit Agarwal', contactMobile: '9938056789', includesBoundary: true, clicks: 7, createdAt: '2026-12-05T05:00:00.000Z' },
]
