/** Notification — in-app messages to a person (account) or a team (role); the PRDs' "is told / is notified" steps. */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type Notification = {
  id: string
  recipientAccountId: string
  recipientRole: string
  recipientBrokerId: string
  recipientSellerId: string
  title: string
  body: string
  link: string
  read: boolean
  createdAt: string
}

export const notificationSpec: EntitySpec = {
  title: { label: 'Title', required: true, min: 3, max: 120 },
  body: { label: 'Message', required: true, min: 3, max: 500 },
  id: { label: 'Id', required: true },
  recipientAccountId: { label: 'Recipient account' },
  recipientRole: { label: 'Recipient role' },
  recipientBrokerId: { label: 'Recipient broker' },
  recipientSellerId: { label: 'Recipient seller' },
  link: { label: 'Link' },
  read: { label: 'Read' },
  createdAt: { label: 'Created at', type: 'date' },
}

export const notificationMeta: EntityMeta = {
  key: 'notification',
  table: '',
  label: 'Notification',
  labelPlural: 'Notifications',
  titleField: 'title',
  spec: notificationSpec,
  fields: [
    { key: 'title', input: 'text' },
    { key: 'body', input: 'textarea' },
    { key: 'recipientAccountId', input: 'ref', ref: 'account' },
    { key: 'recipientRole', input: 'text' },
    { key: 'recipientBrokerId', input: 'ref', ref: 'broker' },
    { key: 'recipientSellerId', input: 'ref', ref: 'seller' },
    { key: 'link', input: 'text' },
    { key: 'read', input: 'checkbox' },
  ],
  transitions: [],
  rules: [
  ],
  prd: ['admin-verification-decision', 'broker-lead-routing', 'broker-deal-dashboard', 'buyer-document-access', 'admin-complaints'],
  idPrefix: 'ntf',
}

export const notifications: Notification[] = [
  { id: 'ntf-001', recipientAccountId: 'acc-001', recipientRole: '', recipientBrokerId: '', recipientSellerId: '', title: 'More information needed', body: '3 acre paddy land, Athagarh: the ROR photo is blurred. Please upload a clear scan.', link: '/seller/listings/lst-006', read: false, createdAt: '2026-12-07T06:01:00.000Z' },
  { id: 'ntf-002', recipientAccountId: 'acc-003', recipientRole: '', recipientBrokerId: '', recipientSellerId: '', title: 'New buyer lead routed to you', body: 'A serious buyer asked about the Patia residential plot.', link: '/broker/deals', read: false, createdAt: '2026-11-25T08:02:00.000Z' },
  { id: 'ntf-003', recipientAccountId: '', recipientRole: 'SUPPORT', recipientBrokerId: '', recipientSellerId: '', title: 'Site visit needs a readiness check', body: 'Commercial frontage on Cuttack–Banki road — requested for 23 Dec.', link: '/admin/site-visits', read: false, createdAt: '2026-12-17T10:01:00.000Z' },
  { id: 'ntf-004', recipientAccountId: 'acc-002', recipientRole: '', recipientBrokerId: '', recipientSellerId: '', title: 'Site visit completed', body: 'Thanks for visiting the Bentapur farmland. Support will share the EC next.', link: '/buyer/requests', read: true, createdAt: '2026-12-06T09:00:00.000Z' },
  { id: 'ntf-005', recipientAccountId: '', recipientRole: 'VERIFICATION_LEAD', recipientBrokerId: '', recipientSellerId: '', title: 'New listing in the review queue', body: '71 cent farmland, Kinathukadavu', link: '/admin/verification', read: false, createdAt: '2026-12-18T06:00:00.000Z' },
  { id: 'ntf-006', recipientAccountId: '', recipientRole: 'SUPPORT', recipientBrokerId: '', recipientSellerId: '', title: 'New site visit request', body: '3.8 acre farmland, Bilikere', link: '/admin/site-visits', read: false, createdAt: '2026-12-17T05:00:00.000Z' },
  { id: 'ntf-007', recipientAccountId: '', recipientRole: 'BROKER_OPS', recipientBrokerId: '', recipientSellerId: '', title: 'Broker has not connected with a lead', body: 'Lead waiting over 2 working hours.', link: '/admin/brokers', read: false, createdAt: '2026-12-16T04:00:00.000Z' },
  { id: 'ntf-008', recipientAccountId: '', recipientRole: 'LEGAL_RISK', recipientBrokerId: '', recipientSellerId: '', title: 'Complaint escalated', body: 'Broker asked for cash advance before visit.', link: '/admin/complaints', read: false, createdAt: '2026-12-18T03:00:00.000Z' },
  { id: 'ntf-009', recipientAccountId: '', recipientRole: 'FINANCE', recipientBrokerId: '', recipientSellerId: '', title: 'Payout ready for approval', body: 'Commission payout awaiting finance approval.', link: '/admin/brokers', read: false, createdAt: '2026-12-17T02:00:00.000Z' },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in notificationMeta.rules. */
export const notificationRules: BusinessRule[] = [
  {
    id: 'ntf-recipient',
    type: 'guard',
    entity: 'notification',
    description: 'Notifications across PRDs',
    priority: 100,
    when: { any: [{ field: 'recipientAccountId', op: 'notEmpty' }, { field: 'recipientRole', op: 'notEmpty' }, { field: 'recipientBrokerId', op: 'notEmpty' }, { field: 'recipientSellerId', op: 'notEmpty' }] },
    field: 'recipientAccountId',
    message: 'A notification needs a person or a team',
    tests: [
      { input: { recipientAccountId: '', recipientRole: '', recipientBrokerId: '', recipientSellerId: '' }, expectErrors: ['recipientAccountId'] },
      { input: { recipientAccountId: 'x' } },
    ],
  },
]

export const entity: Entity<Notification> = {
  name: 'notification',
  rows: notifications,
  spec: notificationSpec,
  rules: notificationRules,
  relations: [
    { field: 'recipientAccountId', to: 'account' },
    { field: 'recipientBrokerId', to: 'broker' },
    { field: 'recipientSellerId', to: 'seller' },
  ],
}
