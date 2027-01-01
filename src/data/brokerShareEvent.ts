/** BrokerShareEvent — a verified broker shares a listing card with attribution; only allowlisted public fields (Verified Property Marketing Assets). */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const SHARE_CHANNELS = ['WHATSAPP', 'COPY_LINK', 'SMS'] as const
export const CARD_LANGUAGES = ['EN', 'HI', 'OD', 'KN', 'TE', 'TA'] as const
export const MESSAGE_STATUSES = ['NONE', 'SENT', 'HELD_FOR_REVIEW', 'APPROVED', 'REJECTED', 'REPORTED'] as const
export const MESSAGE_MAX = 300
/** Claims a broker's own message may not make; a match holds the message for review (Marketing Assets PD-010). TODO(real): Legal to confirm the list. */
export const BLOCKED_CLAIMS = ['guaranteed return', 'guaranteed profit', 'government approved', 'govt approved', 'clear title', '100% safe', 'no dispute', 'double your money', 'rera approved'] as const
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
  personalMessage: string
  messageStatus: (typeof MESSAGE_STATUSES)[number]
  heldReason: string
  createdAt: string
  payloadSnapshot: string
}

export const brokerShareEventSpec: EntitySpec = {
  brokerId: { label: 'Broker', required: true },
  listingId: { label: 'Listing', required: true },
  channel: { label: 'Channel', required: true, enum: SHARE_CHANNELS },
  cardLanguage: { label: 'Card language', required: true, enum: CARD_LANGUAGES },
  personalMessage: { label: 'Your message', max: MESSAGE_MAX },
  messageStatus: { label: 'Message', enum: MESSAGE_STATUSES },
  heldReason: { label: 'Review note', max: 500 },
  contactName: { label: 'Shared with', max: 100 },
  contactMobile: { label: 'Their mobile', type: 'phone' },
  payloadSnapshot: { label: "Payload snapshot" },
  id: { label: 'Id', required: true },
  brokerIsVerifiedAtShare: { label: 'Broker is verified at share' },
  refAttached: { label: 'Ref attached' },
  includesBoundary: { label: 'Includes boundary' },
  clicks: { label: 'Clicks', type: 'number' },
  createdAt: { label: 'Created at', type: 'date' },
}

export const brokerShareEventMeta: EntityMeta = {
  key: 'brokerShareEvent',
  table: 'BrokerShareEvent',
  label: 'Share event',
  labelPlural: 'Share events',
  titleField: 'listingId',
  spec: brokerShareEventSpec,
  fields: [
    { key: 'brokerId', input: 'ref', ref: 'broker', locked: true },
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'channel', input: 'select', options: SHARE_CHANNELS },
    { key: 'cardLanguage', input: 'select', options: CARD_LANGUAGES },
    { key: 'personalMessage', input: 'textarea', locked: true },
    { key: 'messageStatus', input: 'readonly', locked: true },
    { key: 'heldReason', input: 'textarea' },
    { key: 'contactName', input: 'text' },
    { key: 'contactMobile', input: 'phone' },
    { key: 'includesBoundary', input: 'checkbox', locked: true },
    { key: 'brokerIsVerifiedAtShare', input: 'checkbox', locked: true },
    { key: 'refAttached', input: 'checkbox', locked: true },
    { key: 'clicks', input: 'readonly', locked: true },
    { key: 'payloadSnapshot', input: 'readonly', locked: true },
  ],
  statusField: 'messageStatus',
  transitions: [
    { action: 'approve_message', label: 'Approve message', from: ['HELD_FOR_REVIEW', 'REPORTED'], to: 'APPROVED', actors: ['BROKER_OPS', 'ADMIN'], effects: [{ kind: 'create', entity: 'notification', values: { recipientBrokerId: { field: 'brokerId' }, title: { literal: 'Your share message was approved' }, body: { field: 'personalMessage' }, link: { literal: '/broker/share' }, read: { literal: false } } }], prdRef: 'Marketing Assets PD-010' },
    { action: 'reject_message', label: 'Reject message', from: ['HELD_FOR_REVIEW', 'REPORTED'], to: 'REJECTED', actors: ['BROKER_OPS', 'ADMIN'], inputs: ['heldReason'], guards: [{ field: 'heldReason', op: 'minLength', value: 10, message: 'Tell the broker why (10+ characters)' }], effects: [{ kind: 'create', entity: 'notification', values: { recipientBrokerId: { field: 'brokerId' }, title: { literal: 'Your share message was not approved' }, body: { field: 'heldReason' }, link: { literal: '/broker/share' }, read: { literal: false } } }], prdRef: 'Marketing Assets PD-010' },
    { action: 'report_message', label: 'Report this message', from: ['SENT', 'APPROVED'], to: 'REPORTED', actors: ['BUYER', 'ADMIN', 'SUPPORT'], effects: [{ kind: 'create', entity: 'notification', values: { recipientRole: { literal: 'BROKER_OPS' }, title: { literal: 'A broker share message was reported' }, body: { field: 'personalMessage' }, link: { template: '/admin/brokers/messages/{id}' }, read: { literal: false } } }], prdRef: 'Marketing Assets PD-010 (buyers and admins can report a message)' },
  ],
  rules: [
  ],
  prd: ['broker-marketing-assets'],
  idPrefix: 'shr',
}

export const brokerShareEvents: BrokerShareEvent[] = [
  { id: 'shr-001', brokerId: 'brk-001', listingId: 'lst-002', channel: 'WHATSAPP', brokerIsVerifiedAtShare: true, refAttached: true, cardLanguage: 'OD', contactName: 'Amit Agarwal', contactMobile: '9938056789', includesBoundary: true, clicks: 23, personalMessage: '', messageStatus: 'NONE', heldReason: '', createdAt: '2026-11-20T05:00:00.000Z', payloadSnapshot: "{}" },
  { id: 'shr-002', brokerId: 'brk-001', listingId: 'lst-001', channel: 'COPY_LINK', brokerIsVerifiedAtShare: true, refAttached: true, cardLanguage: 'EN', contactName: 'Amit Agarwal', contactMobile: '9938056789', includesBoundary: true, clicks: 7, personalMessage: '', messageStatus: 'NONE', heldReason: '', createdAt: '2026-12-05T05:00:00.000Z', payloadSnapshot: "{}" },
  { id: 'shr-003', brokerId: 'brk-004', listingId: 'lst-015', channel: 'WHATSAPP', brokerIsVerifiedAtShare: true, refAttached: true, cardLanguage: 'TE', contactName: 'Venkatesh Rao', contactMobile: '9692011223', includesBoundary: true, clicks: 4, personalMessage: 'Namaskaram, this land is near my village — happy to show it any morning.', messageStatus: 'SENT', heldReason: '', createdAt: '2026-12-14T06:00:00.000Z', payloadSnapshot: "{}" },
  { id: 'shr-004', brokerId: 'brk-005', listingId: 'lst-011', channel: 'WHATSAPP', brokerIsVerifiedAtShare: true, refAttached: true, cardLanguage: 'KN', contactName: 'Shivakumar M', contactMobile: '7848012345', includesBoundary: true, clicks: 0, personalMessage: 'Clear title land, guaranteed returns in 2 years!', messageStatus: 'HELD_FOR_REVIEW', heldReason: 'Held for review — the message says: clear title, guaranteed return. Only approved listing facts may be claimed.', createdAt: '2026-12-17T06:00:00.000Z', payloadSnapshot: "{}" },
  { id: 'shr-005', brokerId: 'brk-001', listingId: 'lst-011', channel: 'COPY_LINK', brokerIsVerifiedAtShare: true, refAttached: true, cardLanguage: 'TE', contactName: 'Srinivas Rao', contactMobile: '9000012345', includesBoundary: true, clicks: 2, personalMessage: '', messageStatus: 'NONE', heldReason: '', createdAt: '2026-12-16T06:00:00.000Z', payloadSnapshot: "{}" },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in brokerShareEventMeta.rules. */
export const brokerShareEventRules: BusinessRule[] = [
  {
    id: 'share-ref-only-verified',
    type: 'set',
    entity: 'brokerShareEvent',
    description: 'Marketing Assets: attribution ref only for verified brokers',
    priority: 10,
    when: { field: 'brokerIsVerifiedAtShare', op: 'falsy' },
    field: 'refAttached',
    value: false,
    tests: [
      { input: { brokerIsVerifiedAtShare: false }, expectPatch: { refAttached: false } },
    ],
  },
]

export const entity: Entity<BrokerShareEvent> = {
  name: 'brokerShareEvent',
  rows: brokerShareEvents,
  spec: brokerShareEventSpec,
  rules: brokerShareEventRules,
  relations: [
    { field: 'brokerId', to: 'broker' },
    { field: 'listingId', to: 'listing' },
  ],
}
