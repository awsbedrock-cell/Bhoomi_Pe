/** BuyerLead — every high-intent buyer action from the Request Hub (Request Hub — Serious Buyer Actions). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

export const LEAD_ACTION_TYPES = ['CALLBACK', 'SITE_VISIT', 'DOCUMENT_ACCESS', 'FINANCING', 'BOOKING', 'PRICE_MONITOR'] as const
/** Price monitoring arrives after Phase 1 — the hub shows the other five. */
export const PHASE1_ACTION_TYPES = ['CALLBACK', 'SITE_VISIT', 'DOCUMENT_ACCESS', 'FINANCING', 'BOOKING'] as const
/** A guest must sign in for these; the rest need no login (Search & Browse PD-001 update). */
export const LOGIN_REQUIRED_ACTIONS = ['SITE_VISIT', 'DOCUMENT_ACCESS', 'BOOKING'] as const
export const LEAD_SOURCES = ['APP_PDP', 'APP_SEARCH', 'ADMIN_MANUAL', 'WHATSAPP_OFFLINE', 'BROKER_CLAIM'] as const
/** Same mobile + listing + request type within this window updates the existing lead (Request Hub PD-002). */
export const DUPLICATE_WINDOW_HOURS = 24
/** More than this many hub requests from one mobile in an hour = spam suspected (Request Hub FR-005). */
export const SPAM_LIMIT_PER_HOUR = 5
export const LEAD_STATUSES = ['ROUTED', 'ROUTING_FAILED', 'SPAM_SUSPECTED', 'CLOSED'] as const
export const INTENT_LEVELS = ['CASUAL', 'INTERESTED', 'SERIOUS', 'BOOKING_STAGE'] as const

export type BuyerLead = {
  id: string
  buyerAccountId: string
  name: string
  mobile: string
  actionType: (typeof LEAD_ACTION_TYPES)[number]
  listingId: string
  source: (typeof LEAD_SOURCES)[number]
  budget: number | null
  timeline: string
  question: string
  consent: boolean
  status: (typeof LEAD_STATUSES)[number]
  intentLevel: (typeof INTENT_LEVELS)[number]
  routedBrokerId: string
  triedBrokerIds: string[]
  routingReason: string
  brokerRespondBy: string
  brokerRespondedAt: string
  visitSlotAt: string
  outOfArea: boolean
  repeatCount: number
  adminNote: string
  createdAt: string
}

export const buyerLeadSpec: EntitySpec = {
  name: { label: 'Name', required: true, min: 2, max: 100 },
  mobile: { label: 'Mobile number', required: true, type: 'phone' },
  actionType: { label: 'Request type', required: true, enum: PHASE1_ACTION_TYPES },
  source: { label: 'Source', required: true, enum: LEAD_SOURCES },
  budget: { label: 'Budget (INR)', type: 'number', min: 0 },
  timeline: { label: 'Timeline', max: 60 },
  question: { label: 'Question', max: 500 },
  consent: { label: 'Consent to be contacted', required: true, custom: (v) => (v === true ? null : 'must be given') },
  intentLevel: { label: 'Intent level', enum: INTENT_LEVELS },
  adminNote: { label: 'Admin note', max: 1000 },
}

export const buyerLeadMeta: EntityMeta = {
  key: 'buyerLead',
  label: 'Buyer lead',
  labelPlural: 'Buyer leads',
  titleField: 'name',
  statusField: 'status',
  spec: buyerLeadSpec,
  fields: [
    { key: 'name', input: 'text' },
    { key: 'mobile', input: 'phone' },
    { key: 'actionType', input: 'select', options: PHASE1_ACTION_TYPES },
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'budget', input: 'money' },
    { key: 'timeline', input: 'text' },
    { key: 'question', input: 'textarea' },
    { key: 'consent', input: 'checkbox' },
    { key: 'source', input: 'select', options: LEAD_SOURCES, locked: true },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'intentLevel', input: 'select', options: INTENT_LEVELS, staffOnly: true },
    { key: 'routedBrokerId', input: 'ref', ref: 'broker', staffOnly: true },
    { key: 'routingReason', input: 'readonly', staffOnly: true, locked: true },
    { key: 'brokerRespondBy', input: 'datetime', staffOnly: true, locked: true },
    { key: 'brokerRespondedAt', input: 'datetime', staffOnly: true, locked: true },
    { key: 'visitSlotAt', input: 'datetime', locked: true },
    { key: 'outOfArea', input: 'checkbox', staffOnly: true },
    { key: 'repeatCount', input: 'readonly', staffOnly: true, locked: true },
    { key: 'adminNote', input: 'textarea', staffOnly: true },
  ],
  transitions: [
    { action: 'mark_spam', label: 'Mark as spam', from: ['ROUTED', 'ROUTING_FAILED'], to: 'SPAM_SUSPECTED', actors: ['SUPPORT', 'ADMIN', 'SYSTEM'], tone: 'danger', prdRef: 'Request Hub §17' },
    { action: 'reroute', label: 'Route again', from: ['ROUTING_FAILED', 'SPAM_SUSPECTED'], to: 'ROUTED', actors: ['SUPPORT', 'ADMIN'], prdRef: 'Request Hub §17' },
    { action: 'route_site_visit', label: 'Route to site visit', from: ['ROUTED'], to: 'ROUTED', actors: ['SUPPORT', 'ADMIN'], guards: [{ field: 'intentLevel', op: 'in', value: ['SERIOUS', 'BOOKING_STAGE'], message: 'Only serious or booking-stage buyers are routed (CRM FR-006)' }, { field: 'listingId', op: 'truthy', message: 'Pick the listing first' }], effects: [{ kind: 'create', entity: 'siteVisit', values: { listingId: { field: 'listingId' }, leadId: { field: 'id' }, buyerId: { field: 'buyerAccountId' }, source: { literal: 'CRM_ROUTED' }, status: { literal: 'REQUESTED' }, requestedSlotAt: { daysFromNow: 3 }, locationClear: { literal: false }, hostAgreed: { literal: false }, hostParty: { literal: '' }, coordinatorAvailable: { literal: false }, buyerConfirmed: { literal: false }, hostConfirmed: { literal: false }, mismatchFlag: { literal: false }, complaintFlag: { literal: false } } }], prdRef: 'CRM FR-006 → Site Visit Coordination' },
    { action: 'route_booking', label: 'Route to booking tracker', from: ['ROUTED'], to: 'ROUTED', actors: ['SUPPORT', 'ADMIN'], guards: [{ field: 'intentLevel', op: 'eq', value: 'BOOKING_STAGE', message: 'Only booking-stage buyers go to the booking tracker (CRM FR-006)' }, { field: 'listingId', op: 'truthy', message: 'Pick the listing first' }], related: [{ entity: 'transactionMilestone', foreignKey: 'leadId', expect: 'none', message: 'This lead already has a booking tracker' }], effects: [{ kind: 'create', entity: 'transactionMilestone', values: { leadId: { field: 'id' }, listingId: { field: 'listingId' }, buyerId: { field: 'buyerAccountId' }, brokerAttributionId: { literal: '' }, stage: { literal: 'INTERESTED' }, stale: { literal: false }, note: { literal: '' }, nextAction: { literal: 'Support to confirm interest and plan a visit' }, nextActionOwner: { literal: 'Support' }, dropReason: { literal: '' }, blockers: { literal: [] }, documentGate: { literal: 'WARN' }, disputeGate: { literal: 'PASS' }, visitGate: { literal: 'WARN' }, paymentGate: { literal: 'BLOCKED' }, estimatedNextContact: { literal: '' }, updatedAt: { now: true } } }], prdRef: 'CRM FR-006 → Booking Milestone' },
    { action: 'close', label: 'Close lead', from: ['ROUTED', 'ROUTING_FAILED', 'SPAM_SUSPECTED'], to: 'CLOSED', actors: ['SUPPORT', 'ADMIN'], prdRef: 'Request Hub §17' },
  ],
  rules: [
    { kind: 'guard', id: 'lead-consent', require: [{ field: 'consent', op: 'eq', value: true }], message: 'Consent to be contacted is required for every request (BuyerLead.consent is always true)', prdRef: 'Request Hub data model' },
    { kind: 'guard', id: 'lead-admin-note', when: [{ field: 'source', op: 'eq', value: 'ADMIN_MANUAL' }], require: [{ field: 'adminNote', op: 'minLength', value: 5 }], message: 'Admin-created leads need an admin note', prdRef: 'BuyerLead.admin_note' },
    { kind: 'compute', id: 'lead-response', field: 'responseStatus', label: 'Broker response', cases: [
      { when: [{ field: 'routedBrokerId', op: 'falsy' }], value: { literal: 'Not routed' } },
      { when: [{ field: 'brokerRespondedAt', op: 'truthy' }], value: { literal: 'Responded' } },
      { when: [{ field: 'brokerRespondBy', op: 'past' }], value: { literal: 'Missed' } },
    ], otherwise: { literal: 'Waiting for the broker' }, prdRef: 'Lead Routing PD-005, PD-007' },
    { kind: 'compute', id: 'lead-mobile-display', field: 'mobileDisplay', label: 'Mobile', cases: [], otherwise: { format: 'last4', field: 'mobile' }, prdRef: 'BuyerLead.mobile_display (last 4 digits only)' },
  ],
  prd: ['buyer-request-hub', 'admin-crm-lead'],
  idPrefix: 'led',
}

export const buyerLeads: BuyerLead[] = [
  { id: 'led-001', buyerAccountId: 'acc-002', name: 'Priya Mohanty', mobile: '9861023456', actionType: 'SITE_VISIT', listingId: 'lst-001', source: 'APP_PDP', budget: 4500000, timeline: 'Within 3 months', question: 'Is the borewell working?', consent: true, status: 'ROUTED', intentLevel: 'SERIOUS', routedBrokerId: '', triedBrokerIds: [], routingReason: '', brokerRespondBy: '', brokerRespondedAt: '', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-02T10:00:00.000Z' },
  { id: 'led-002', buyerAccountId: 'acc-005', name: 'Amit Agarwal', mobile: '9938056789', actionType: 'BOOKING', listingId: 'lst-002', source: 'APP_PDP', budget: 8000000, timeline: 'Immediate', question: '', consent: true, status: 'ROUTED', intentLevel: 'BOOKING_STAGE', routedBrokerId: 'brk-001', triedBrokerIds: ['brk-001'], routingReason: '', brokerRespondBy: '', brokerRespondedAt: '2026-12-01T06:00:00.000Z', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-11-25T08:00:00.000Z' },
  { id: 'led-003', buyerAccountId: 'acc-002', name: 'Priya Mohanty', mobile: '9861023456', actionType: 'DOCUMENT_ACCESS', listingId: 'lst-001', source: 'APP_PDP', budget: null, timeline: '', question: 'Need the EC for my lawyer', consent: true, status: 'ROUTED', intentLevel: 'SERIOUS', routedBrokerId: '', triedBrokerIds: [], routingReason: '', brokerRespondBy: '', brokerRespondedAt: '', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-03T10:00:00.000Z' },
  { id: 'led-004', buyerAccountId: '', name: 'Suresh Pattnaik', mobile: '9437123987', actionType: 'CALLBACK', listingId: 'lst-003', source: 'WHATSAPP_OFFLINE', budget: 2000000, timeline: '6 months', question: 'Can I visit on a Sunday?', consent: true, status: 'ROUTED', intentLevel: 'INTERESTED', routedBrokerId: '', triedBrokerIds: [], routingReason: '', brokerRespondBy: '', brokerRespondedAt: '', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: 'Called the helpline from a WhatsApp forward', createdAt: '2026-12-10T12:00:00.000Z' },
  { id: 'led-005', buyerAccountId: 'acc-005', name: 'Amit Agarwal', mobile: '9938056789', actionType: 'FINANCING', listingId: 'lst-002', source: 'APP_PDP', budget: 8000000, timeline: 'Immediate', question: 'Need a loan for 60%', consent: true, status: 'ROUTED', intentLevel: 'BOOKING_STAGE', routedBrokerId: '', triedBrokerIds: [], routingReason: '', brokerRespondBy: '', brokerRespondedAt: '', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-11-26T08:00:00.000Z' },
  { id: 'led-006', buyerAccountId: '', name: 'Unknown caller', mobile: '9000000001', actionType: 'CALLBACK', listingId: 'lst-004', source: 'APP_SEARCH', budget: null, timeline: '', question: 'call me call me call me', consent: true, status: 'SPAM_SUSPECTED', intentLevel: 'CASUAL', routedBrokerId: '', triedBrokerIds: [], routingReason: '', brokerRespondBy: '', brokerRespondedAt: '', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-12T02:00:00.000Z' },
  { id: 'led-007', buyerAccountId: 'acc-002', name: 'Priya Mohanty', mobile: '9861023456', actionType: 'BOOKING', listingId: 'lst-001', source: 'APP_PDP', budget: 4500000, timeline: 'Within 3 months', question: '', consent: true, status: 'ROUTED', intentLevel: 'BOOKING_STAGE', routedBrokerId: '', triedBrokerIds: [], routingReason: '', brokerRespondBy: '', brokerRespondedAt: '', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-14T10:00:00.000Z' },
]
