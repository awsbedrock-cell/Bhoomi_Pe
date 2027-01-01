/** BuyerLead — every high-intent buyer action from the Request Hub (Request Hub — Serious Buyer Actions). */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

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
export const LEAD_STATUSES = ['ROUTED', 'ROUTING_FAILED', 'SPAM_SUSPECTED', 'CLOSED', 'BLOCKED'] as const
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
  mobileHash: string
  mobileDisplay: string
  updatedAt: string
  mobileConfirmed: boolean
  blockReason: string
  intentReason: string
  intentChangedAt: string
  intentChangedBy: string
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
  mobileHash: { label: "Mobile hash" },
  mobileDisplay: { label: "Mobile display" },
  updatedAt: { label: "Updated at" },
  id: { label: 'Id', required: true },
  buyerAccountId: { label: 'Buyer account' },
  listingId: { label: 'Listing' },
  status: { label: 'Status', enum: LEAD_STATUSES },
  routedBrokerId: { label: 'Routed broker' },
  triedBrokerIds: { label: 'Tried broker ids' },
  routingReason: { label: 'Routing reason' },
  brokerRespondBy: { label: 'Broker respond by' },
  brokerRespondedAt: { label: 'Broker responded at', type: 'date' },
  visitSlotAt: { label: 'Visit slot at', type: 'date' },
  outOfArea: { label: 'Out of area' },
  repeatCount: { label: 'Repeat count', type: 'number' },
  createdAt: { label: 'Created at', type: 'date' },
  mobileConfirmed: { label: 'Number confirmed' },
  blockReason: { label: 'Why blocked' },
  intentReason: { label: 'Why the intent changed' },
  intentChangedAt: { label: 'Intent changed', type: 'date' },
  intentChangedBy: { label: 'Intent changed by' },
}

export const buyerLeadMeta: EntityMeta = {
  key: 'buyerLead',
  table: 'BuyerLead',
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
    { key: 'mobileHash', input: 'text', locked: true },
    { key: 'mobileDisplay', input: 'text', locked: true },
    { key: 'updatedAt', input: 'datetime', locked: true },
    { key: 'mobileConfirmed', input: 'checkbox', locked: true },
    { key: 'blockReason', input: 'textarea', locked: true },
    { key: 'intentReason', input: 'textarea', locked: true },
    { key: 'intentChangedAt', input: 'datetime', locked: true },
    { key: 'intentChangedBy', input: 'readonly', locked: true },
  ],
  transitions: [
    { action: 'set_intent', label: 'Change how serious the buyer is', from: ['ROUTED', 'ROUTING_FAILED'], to: { field: 'status' }, actors: ['SUPPORT', 'ADMIN'], inputs: ['intentLevel', 'intentReason'], guards: [{ field: 'intentLevel', op: 'truthy', message: 'Pick how serious the buyer is' }, { field: 'intentReason', op: 'minLength', value: 5, message: 'Say what the buyer told you (at least 5 characters)' }], set: { intentChangedAt: { now: true }, intentChangedBy: { field: '_actorLabel' } }, prdRef: 'CRM US-003' },
    { action: 'block', label: 'Block this lead', from: ['ROUTED', 'ROUTING_FAILED', 'SPAM_SUSPECTED'], to: 'BLOCKED', actors: ['SUPPORT', 'ADMIN'], inputs: ['blockReason'], guards: [{ field: 'blockReason', op: 'minLength', value: 5, message: 'Give a reason (at least 5 characters)' }], tone: 'danger', prdRef: 'CRM FR-002' },
    { action: 'mark_spam', label: 'Mark as spam', from: ['ROUTED', 'ROUTING_FAILED'], to: 'SPAM_SUSPECTED', actors: ['SUPPORT', 'ADMIN', 'SYSTEM'], tone: 'danger', prdRef: 'Request Hub §17' },
    { action: 'reroute', label: 'Route again', from: ['ROUTING_FAILED', 'SPAM_SUSPECTED'], to: 'ROUTED', actors: ['SUPPORT', 'ADMIN'], prdRef: 'Request Hub §17' },
    { action: 'route_site_visit', label: 'Route to site visit', from: ['ROUTED'], to: 'ROUTED', actors: ['SUPPORT', 'ADMIN'], guards: [{ field: 'intentLevel', op: 'in', value: ['SERIOUS', 'BOOKING_STAGE'], message: 'Only serious or booking-stage buyers are routed (CRM FR-006)' }, { field: 'listingId', op: 'truthy', message: 'Pick the listing first' }], effects: [{ kind: 'create', entity: 'siteVisit', values: { listingId: { field: 'listingId' }, leadId: { field: 'id' }, buyerId: { field: 'buyerAccountId' }, source: { literal: 'CRM_ROUTED' }, status: { literal: 'REQUESTED' }, requestedSlotAt: { daysFromNow: 3 }, locationClear: { literal: false }, hostAgreed: { literal: false }, hostParty: { literal: '' }, coordinatorAvailable: { literal: false }, buyerConfirmed: { literal: false }, hostConfirmed: { literal: false }, mismatchFlag: { literal: false }, complaintFlag: { literal: false } } }], prdRef: 'CRM FR-006 → Site Visit Coordination' },
    { action: 'route_booking', label: 'Route to booking tracker', from: ['ROUTED'], to: 'ROUTED', actors: ['SUPPORT', 'ADMIN'], guards: [{ field: 'intentLevel', op: 'eq', value: 'BOOKING_STAGE', message: 'Only booking-stage buyers go to the booking tracker (CRM FR-006)' }, { field: 'listingId', op: 'truthy', message: 'Pick the listing first' }], related: [{ entity: 'transactionMilestone', foreignKey: 'leadId', expect: 'none', message: 'This lead already has a booking tracker' }], effects: [{ kind: 'create', entity: 'transactionMilestone', values: { leadId: { field: 'id' }, listingId: { field: 'listingId' }, buyerId: { field: 'buyerAccountId' }, brokerAttributionId: { literal: '' }, stage: { literal: 'INTERESTED' }, stale: { literal: false }, note: { literal: '' }, nextAction: { literal: 'Support to confirm interest and plan a visit' }, nextActionOwner: { literal: 'Support' }, dropReason: { literal: '' }, blockers: { literal: [] }, documentGate: { literal: 'WARN' }, disputeGate: { literal: 'PASS' }, visitGate: { literal: 'WARN' }, paymentGate: { literal: 'BLOCKED' }, estimatedNextContact: { literal: '' }, updatedAt: { now: true } } }], prdRef: 'CRM FR-006 → Booking Milestone' },
    { action: 'close', label: 'Close lead', from: ['ROUTED', 'ROUTING_FAILED', 'SPAM_SUSPECTED'], to: 'CLOSED', actors: ['SUPPORT', 'ADMIN'], prdRef: 'Request Hub §17' },
  ],
  rules: [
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
  { id: 'led-001', buyerAccountId: 'acc-002', name: 'Priya Mohanty', mobile: '9861023456', actionType: 'SITE_VISIT', listingId: 'lst-001', source: 'APP_PDP', budget: 4500000, timeline: 'Within 3 months', question: 'Is the borewell working?', consent: true, status: 'ROUTED', intentLevel: 'SERIOUS', routedBrokerId: '', triedBrokerIds: [], routingReason: '', brokerRespondBy: '', brokerRespondedAt: '', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-02T10:00:00.000Z', mobileHash: "819e0cb7940a6ffa", mobileDisplay: "•••••• 3456", updatedAt: "2026-12-02T10:00:00.000Z", mobileConfirmed: true, blockReason: '', intentReason: '', intentChangedAt: '', intentChangedBy: '' },
  { id: 'led-002', buyerAccountId: 'acc-005', name: 'Amit Agarwal', mobile: '9938056789', actionType: 'BOOKING', listingId: 'lst-002', source: 'APP_PDP', budget: 8000000, timeline: 'Immediate', question: '', consent: true, status: 'ROUTED', intentLevel: 'BOOKING_STAGE', routedBrokerId: 'brk-001', triedBrokerIds: ['brk-001'], routingReason: '', brokerRespondBy: '', brokerRespondedAt: '2026-12-01T06:00:00.000Z', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-11-25T08:00:00.000Z', mobileHash: "5771e45f42fcd091", mobileDisplay: "•••••• 6789", updatedAt: "2026-11-25T08:00:00.000Z", mobileConfirmed: true, blockReason: '', intentReason: '', intentChangedAt: '', intentChangedBy: '' },
  { id: 'led-003', buyerAccountId: 'acc-002', name: 'Priya Mohanty', mobile: '9861023456', actionType: 'DOCUMENT_ACCESS', listingId: 'lst-001', source: 'APP_PDP', budget: null, timeline: '', question: 'Need the EC for my lawyer', consent: true, status: 'ROUTED', intentLevel: 'SERIOUS', routedBrokerId: '', triedBrokerIds: [], routingReason: '', brokerRespondBy: '', brokerRespondedAt: '', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-03T10:00:00.000Z', mobileHash: "819e0cb7940a6ffa", mobileDisplay: "•••••• 3456", updatedAt: "2026-12-03T10:00:00.000Z", mobileConfirmed: true, blockReason: '', intentReason: '', intentChangedAt: '', intentChangedBy: '' },
  { id: 'led-004', buyerAccountId: '', name: 'Suresh Pattnaik', mobile: '9437123987', actionType: 'CALLBACK', listingId: 'lst-003', source: 'WHATSAPP_OFFLINE', budget: 2000000, timeline: '6 months', question: 'Can I visit on a Sunday?', consent: true, status: 'ROUTED', intentLevel: 'INTERESTED', routedBrokerId: '', triedBrokerIds: [], routingReason: '', brokerRespondBy: '', brokerRespondedAt: '', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: 'Called the helpline from a WhatsApp forward', createdAt: '2026-12-10T12:00:00.000Z', mobileHash: "4ae963f952bb2d4c", mobileDisplay: "•••••• 3987", updatedAt: "2026-12-10T12:00:00.000Z", mobileConfirmed: false, blockReason: '', intentReason: '', intentChangedAt: '', intentChangedBy: '' },
  { id: 'led-005', buyerAccountId: 'acc-005', name: 'Amit Agarwal', mobile: '9938056789', actionType: 'FINANCING', listingId: 'lst-002', source: 'APP_PDP', budget: 8000000, timeline: 'Immediate', question: 'Need a loan for 60%', consent: true, status: 'ROUTED', intentLevel: 'BOOKING_STAGE', routedBrokerId: '', triedBrokerIds: [], routingReason: '', brokerRespondBy: '', brokerRespondedAt: '', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-11-26T08:00:00.000Z', mobileHash: "5771e45f42fcd091", mobileDisplay: "•••••• 6789", updatedAt: "2026-11-26T08:00:00.000Z", mobileConfirmed: true, blockReason: '', intentReason: '', intentChangedAt: '', intentChangedBy: '' },
  { id: 'led-006', buyerAccountId: '', name: 'Unknown caller', mobile: '9000000001', actionType: 'CALLBACK', listingId: 'lst-004', source: 'APP_SEARCH', budget: null, timeline: '', question: 'call me call me call me', consent: true, status: 'SPAM_SUSPECTED', intentLevel: 'CASUAL', routedBrokerId: '', triedBrokerIds: [], routingReason: '', brokerRespondBy: '', brokerRespondedAt: '', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-12T02:00:00.000Z', mobileHash: "5d1ce093d11f0937", mobileDisplay: "•••••• 0001", updatedAt: "2026-12-12T02:00:00.000Z", mobileConfirmed: false, blockReason: '', intentReason: '', intentChangedAt: '', intentChangedBy: '' },
  { id: 'led-007', buyerAccountId: 'acc-002', name: 'Priya Mohanty', mobile: '9861023456', actionType: 'BOOKING', listingId: 'lst-001', source: 'APP_PDP', budget: 4500000, timeline: 'Within 3 months', question: '', consent: true, status: 'ROUTED', intentLevel: 'BOOKING_STAGE', routedBrokerId: '', triedBrokerIds: [], routingReason: '', brokerRespondBy: '', brokerRespondedAt: '', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-14T10:00:00.000Z', mobileHash: "819e0cb7940a6ffa", mobileDisplay: "•••••• 3456", updatedAt: "2026-12-14T10:00:00.000Z", mobileConfirmed: true, blockReason: '', intentReason: '', intentChangedAt: '', intentChangedBy: '' },
  { id: 'led-008', buyerAccountId: 'acc-018', name: 'Ananya Iyer', mobile: '7008073879', actionType: 'CALLBACK', listingId: 'lst-011', source: 'APP_PDP', budget: 3760000, timeline: 'Within 3 months', question: 'Is the price negotiable?', consent: true, status: 'ROUTED', intentLevel: 'CASUAL', routedBrokerId: 'brk-005', triedBrokerIds: ['brk-005'], routingReason: 'Lead on this broker’s own listing.', brokerRespondBy: '2026-12-18T08:00:00.000Z', brokerRespondedAt: '', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-18T06:00:00.000Z', mobileHash: "4f02044dd6dea316", mobileDisplay: "•••••• 3879", updatedAt: "2026-12-18T06:00:00.000Z", mobileConfirmed: true, blockReason: '', intentReason: '', intentChangedAt: '', intentChangedBy: '' },
  { id: 'led-009', buyerAccountId: 'acc-019', name: 'Rohit Sharma', mobile: '9040081798', actionType: 'SITE_VISIT', listingId: 'lst-012', source: 'APP_PDP', budget: 6570000, timeline: 'Just exploring', question: 'Can I see the boundary stones?', consent: true, status: 'ROUTED', intentLevel: 'SERIOUS', routedBrokerId: 'brk-005', triedBrokerIds: ['brk-005'], routingReason: 'Verified broker covering the area.', brokerRespondBy: '2026-12-17T05:00:00.000Z', brokerRespondedAt: '2026-12-17T03:50:00.000Z', visitSlotAt: '2026-12-21T07:00:00.000Z', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-17T03:00:00.000Z', mobileHash: "6073d384060063fc", mobileDisplay: "•••••• 1798", updatedAt: "2026-12-17T03:00:00.000Z", mobileConfirmed: true, blockReason: '', intentReason: '', intentChangedAt: '', intentChangedBy: '' },
  { id: 'led-010', buyerAccountId: 'acc-020', name: 'Kiran Rao', mobile: '9040089717', actionType: 'DOCUMENT_ACCESS', listingId: 'lst-013', source: 'APP_PDP', budget: 4060000, timeline: '3–6 months', question: 'Is there a power connection?', consent: true, status: 'ROUTED', intentLevel: 'INTERESTED', routedBrokerId: '', triedBrokerIds: [], routingReason: 'No verified broker covers this area.', brokerRespondBy: '', brokerRespondedAt: '', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-16T00:00:00.000Z', mobileHash: "5a4bc66049a29b04", mobileDisplay: "•••••• 9717", updatedAt: "2026-12-16T00:00:00.000Z", mobileConfirmed: true, blockReason: '', intentReason: '', intentChangedAt: '', intentChangedBy: '' },
  { id: 'led-011', buyerAccountId: 'acc-021', name: 'Deepa Nair', mobile: '6370097636', actionType: 'FINANCING', listingId: 'lst-014', source: 'APP_PDP', budget: 7140000, timeline: 'Within 3 months', question: 'Is the road all-weather?', consent: true, status: 'ROUTED', intentLevel: 'INTERESTED', routedBrokerId: 'brk-004', triedBrokerIds: ['brk-004'], routingReason: 'Verified broker covering the area.', brokerRespondBy: '2026-12-14T23:00:00.000Z', brokerRespondedAt: '2026-12-14T21:50:00.000Z', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-14T21:00:00.000Z', mobileHash: "bab69c05e462553a", mobileDisplay: "•••••• 7636", updatedAt: "2026-12-14T21:00:00.000Z", mobileConfirmed: true, blockReason: '', intentReason: '', intentChangedAt: '', intentChangedBy: '' },
  { id: 'led-012', buyerAccountId: 'acc-022', name: 'Arjun Mehta', mobile: '7008005555', actionType: 'BOOKING', listingId: 'lst-015', source: 'APP_PDP', budget: 4290000, timeline: 'Just exploring', question: 'Can I visit this Sunday?', consent: true, status: 'ROUTED', intentLevel: 'BOOKING_STAGE', routedBrokerId: 'brk-004', triedBrokerIds: ['brk-004'], routingReason: 'Lead on this broker’s own listing.', brokerRespondBy: '2026-12-13T20:00:00.000Z', brokerRespondedAt: '', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-13T18:00:00.000Z', mobileHash: "d606d03adad319f6", mobileDisplay: "•••••• 5555", updatedAt: "2026-12-13T18:00:00.000Z", mobileConfirmed: true, blockReason: '', intentReason: '', intentChangedAt: '', intentChangedBy: '' },
  { id: 'led-013', buyerAccountId: 'acc-023', name: 'Pooja Hegde', mobile: '9938013474', actionType: 'CALLBACK', listingId: 'lst-016', source: 'APP_SEARCH', budget: 11050000, timeline: 'Within 3 months', question: 'Is bank loan possible on this land?', consent: true, status: 'ROUTED', intentLevel: 'INTERESTED', routedBrokerId: '', triedBrokerIds: [], routingReason: 'No verified broker covers this area.', brokerRespondBy: '', brokerRespondedAt: '', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-12T15:00:00.000Z', mobileHash: "a1227afb80ff93c6", mobileDisplay: "•••••• 3474", updatedAt: "2026-12-12T15:00:00.000Z", mobileConfirmed: true, blockReason: '', intentReason: '', intentChangedAt: '', intentChangedBy: '' },
  { id: 'led-014', buyerAccountId: 'acc-024', name: 'Suresh Babu', mobile: '9938021393', actionType: 'SITE_VISIT', listingId: 'lst-017', source: 'APP_SEARCH', budget: 2220000, timeline: '3–6 months', question: '', consent: true, status: 'ROUTED', intentLevel: 'SERIOUS', routedBrokerId: '', triedBrokerIds: [], routingReason: 'No verified broker covers this area.', brokerRespondBy: '', brokerRespondedAt: '', visitSlotAt: '2026-12-15T16:00:00.000Z', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-11T12:00:00.000Z', mobileHash: "5d4fdb1345b6156d", mobileDisplay: "•••••• 1393", updatedAt: "2026-12-11T12:00:00.000Z", mobileConfirmed: true, blockReason: '', intentReason: '', intentChangedAt: '', intentChangedBy: '' },
  { id: 'led-015', buyerAccountId: 'acc-018', name: 'Ananya Iyer', mobile: '7008073879', actionType: 'CALLBACK', listingId: 'lst-018', source: 'APP_PDP', budget: 1360000, timeline: 'Within 1 month', question: 'Is the price negotiable?', consent: true, status: 'ROUTED', intentLevel: 'CASUAL', routedBrokerId: 'brk-006', triedBrokerIds: ['brk-006'], routingReason: 'Verified broker covering the area.', brokerRespondBy: '2026-12-11T07:00:00.000Z', brokerRespondedAt: '2026-12-11T05:50:00.000Z', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-11T05:00:00.000Z', mobileHash: "4f02044dd6dea316", mobileDisplay: "•••••• 3879", updatedAt: "2026-12-11T05:00:00.000Z", mobileConfirmed: true, blockReason: '', intentReason: '', intentChangedAt: '', intentChangedBy: '' },
  { id: 'led-016', buyerAccountId: 'acc-019', name: 'Rohit Sharma', mobile: '9040081798', actionType: 'SITE_VISIT', listingId: 'lst-019', source: 'APP_PDP', budget: 860000, timeline: 'Within 3 months', question: 'Can I see the boundary stones?', consent: true, status: 'CLOSED', intentLevel: 'SERIOUS', routedBrokerId: 'brk-006', triedBrokerIds: ['brk-006'], routingReason: 'Lead on this broker’s own listing.', brokerRespondBy: '2026-12-10T04:00:00.000Z', brokerRespondedAt: '', visitSlotAt: '2026-12-14T06:00:00.000Z', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-10T02:00:00.000Z', mobileHash: "6073d384060063fc", mobileDisplay: "•••••• 1798", updatedAt: "2026-12-10T02:00:00.000Z", mobileConfirmed: true, blockReason: '', intentReason: '', intentChangedAt: '', intentChangedBy: '' },
  { id: 'led-017', buyerAccountId: 'acc-020', name: 'Kiran Rao', mobile: '9040089717', actionType: 'DOCUMENT_ACCESS', listingId: 'lst-020', source: 'APP_SEARCH', budget: 6980000, timeline: 'Within 1 month', question: 'Is there a power connection?', consent: true, status: 'ROUTED', intentLevel: 'CASUAL', routedBrokerId: '', triedBrokerIds: [], routingReason: 'No verified broker covers this area.', brokerRespondBy: '', brokerRespondedAt: '', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-08T23:00:00.000Z', mobileHash: "5a4bc66049a29b04", mobileDisplay: "•••••• 9717", updatedAt: "2026-12-08T23:00:00.000Z", mobileConfirmed: true, blockReason: '', intentReason: '', intentChangedAt: '', intentChangedBy: '' },
  { id: 'led-018', buyerAccountId: 'acc-021', name: 'Deepa Nair', mobile: '6370097636', actionType: 'FINANCING', listingId: 'lst-021', source: 'APP_PDP', budget: 12920000, timeline: 'Within 1 month', question: 'Is the road all-weather?', consent: true, status: 'ROUTED', intentLevel: 'CASUAL', routedBrokerId: '', triedBrokerIds: [], routingReason: 'No verified broker covers this area.', brokerRespondBy: '', brokerRespondedAt: '', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-07T20:00:00.000Z', mobileHash: "bab69c05e462553a", mobileDisplay: "•••••• 7636", updatedAt: "2026-12-07T20:00:00.000Z", mobileConfirmed: true, blockReason: '', intentReason: '', intentChangedAt: '', intentChangedBy: '' },
  { id: 'led-019', buyerAccountId: 'acc-022', name: 'Arjun Mehta', mobile: '7008005555', actionType: 'BOOKING', listingId: 'lst-022', source: 'APP_SEARCH', budget: 12790000, timeline: 'Within 1 month', question: 'Can I visit this Sunday?', consent: true, status: 'ROUTED', intentLevel: 'BOOKING_STAGE', routedBrokerId: '', triedBrokerIds: [], routingReason: 'No verified broker covers this area.', brokerRespondBy: '', brokerRespondedAt: '', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-06T17:00:00.000Z', mobileHash: "d606d03adad319f6", mobileDisplay: "•••••• 5555", updatedAt: "2026-12-06T17:00:00.000Z", mobileConfirmed: true, blockReason: '', intentReason: '', intentChangedAt: '', intentChangedBy: '' },
  { id: 'led-020', buyerAccountId: 'acc-023', name: 'Pooja Hegde', mobile: '9938013474', actionType: 'CALLBACK', listingId: 'lst-023', source: 'APP_PDP', budget: 4620000, timeline: 'Just exploring', question: 'Is bank loan possible on this land?', consent: true, status: 'ROUTED', intentLevel: 'CASUAL', routedBrokerId: 'brk-005', triedBrokerIds: ['brk-005'], routingReason: 'Lead on this broker’s own listing.', brokerRespondBy: '2026-12-17T16:00:00.000Z', brokerRespondedAt: '', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-17T14:00:00.000Z', mobileHash: "a1227afb80ff93c6", mobileDisplay: "•••••• 3474", updatedAt: "2026-12-17T14:00:00.000Z", mobileConfirmed: true, blockReason: '', intentReason: '', intentChangedAt: '', intentChangedBy: '' },
  { id: 'led-021', buyerAccountId: 'acc-024', name: 'Suresh Babu', mobile: '9938021393', actionType: 'SITE_VISIT', listingId: 'lst-024', source: 'APP_PDP', budget: 9520000, timeline: 'Within 1 month', question: '', consent: true, status: 'ROUTED', intentLevel: 'SERIOUS', routedBrokerId: 'brk-005', triedBrokerIds: ['brk-005'], routingReason: 'Verified broker covering the area.', brokerRespondBy: '2026-12-16T13:00:00.000Z', brokerRespondedAt: '2026-12-16T11:50:00.000Z', visitSlotAt: '2026-12-20T15:00:00.000Z', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-16T11:00:00.000Z', mobileHash: "5d4fdb1345b6156d", mobileDisplay: "•••••• 1393", updatedAt: "2026-12-16T11:00:00.000Z", mobileConfirmed: true, blockReason: '', intentReason: '', intentChangedAt: '', intentChangedBy: '' },
  { id: 'led-022', buyerAccountId: 'acc-018', name: 'Ananya Iyer', mobile: '7008073879', actionType: 'CALLBACK', listingId: 'lst-025', source: 'APP_PDP', budget: 3610000, timeline: 'Just exploring', question: 'Is the price negotiable?', consent: true, status: 'ROUTED', intentLevel: 'INTERESTED', routedBrokerId: '', triedBrokerIds: [], routingReason: 'No verified broker covers this area.', brokerRespondBy: '', brokerRespondedAt: '', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-16T04:00:00.000Z', mobileHash: "4f02044dd6dea316", mobileDisplay: "•••••• 3879", updatedAt: "2026-12-16T04:00:00.000Z", mobileConfirmed: true, blockReason: '', intentReason: '', intentChangedAt: '', intentChangedBy: '' },
  { id: 'led-023', buyerAccountId: 'acc-019', name: 'Rohit Sharma', mobile: '9040081798', actionType: 'SITE_VISIT', listingId: 'lst-026', source: 'APP_SEARCH', budget: 5620000, timeline: 'Within 1 month', question: 'Can I see the boundary stones?', consent: true, status: 'ROUTED', intentLevel: 'SERIOUS', routedBrokerId: 'brk-004', triedBrokerIds: ['brk-004'], routingReason: 'Verified broker covering the area.', brokerRespondBy: '2026-12-15T03:00:00.000Z', brokerRespondedAt: '2026-12-15T01:50:00.000Z', visitSlotAt: '2026-12-19T05:00:00.000Z', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-15T01:00:00.000Z', mobileHash: "6073d384060063fc", mobileDisplay: "•••••• 1798", updatedAt: "2026-12-15T01:00:00.000Z", mobileConfirmed: true, blockReason: '', intentReason: '', intentChangedAt: '', intentChangedBy: '' },
  { id: 'led-024', buyerAccountId: 'acc-020', name: 'Kiran Rao', mobile: '9040089717', actionType: 'DOCUMENT_ACCESS', listingId: 'lst-027', source: 'APP_PDP', budget: 3570000, timeline: 'Within 1 month', question: 'Is there a power connection?', consent: true, status: 'ROUTED', intentLevel: 'CASUAL', routedBrokerId: 'brk-004', triedBrokerIds: ['brk-004'], routingReason: 'Lead on this broker’s own listing.', brokerRespondBy: '2026-12-14T00:00:00.000Z', brokerRespondedAt: '', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-13T22:00:00.000Z', mobileHash: "5a4bc66049a29b04", mobileDisplay: "•••••• 9717", updatedAt: "2026-12-13T22:00:00.000Z", mobileConfirmed: true, blockReason: '', intentReason: '', intentChangedAt: '', intentChangedBy: '' },
  { id: 'led-025', buyerAccountId: 'acc-021', name: 'Deepa Nair', mobile: '6370097636', actionType: 'FINANCING', listingId: 'lst-028', source: 'APP_PDP', budget: 20120000, timeline: '3–6 months', question: 'Is the road all-weather?', consent: true, status: 'CLOSED', intentLevel: 'CASUAL', routedBrokerId: '', triedBrokerIds: [], routingReason: 'No verified broker covers this area.', brokerRespondBy: '', brokerRespondedAt: '', visitSlotAt: '', outOfArea: false, repeatCount: 0, adminNote: '', createdAt: '2026-12-12T19:00:00.000Z', mobileHash: "bab69c05e462553a", mobileDisplay: "•••••• 7636", updatedAt: "2026-12-12T19:00:00.000Z", mobileConfirmed: true, blockReason: '', intentReason: '', intentChangedAt: '', intentChangedBy: '' },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in buyerLeadMeta.rules. */
export const buyerLeadRules: BusinessRule[] = [
  {
    id: 'lead-consent',
    type: 'guard',
    entity: 'buyerLead',
    description: 'Request Hub data model',
    priority: 100,
    when: { field: 'consent', op: 'eq', value: true },
    field: 'consent',
    message: 'Consent to be contacted is required for every request (BuyerLead.consent is always true)',
    tests: [
      { input: { consent: false }, expectErrors: ['consent'] },
      { input: { consent: true } },
    ],
  },
  {
    id: 'lead-admin-note',
    type: 'guard',
    entity: 'buyerLead',
    description: 'BuyerLead.admin_note',
    priority: 100,
    when: { any: [{ not: { field: 'source', op: 'eq', value: 'ADMIN_MANUAL' } }, { field: 'adminNote', op: 'matches', value: '^\\s*\\S[\\s\\S]{3,}\\S\\s*$' }] },
    field: 'adminNote',
    message: 'Admin-created leads need an admin note',
    tests: [
      { input: { source: 'ADMIN_MANUAL', adminNote: '' }, expectErrors: ['adminNote'] },
      { input: { source: 'ADMIN_MANUAL', adminNote: 'aaaaa' } },
    ],
  },
]

export const entity: Entity<BuyerLead> = {
  name: 'buyerLead',
  rows: buyerLeads,
  spec: buyerLeadSpec,
  rules: buyerLeadRules,
  relations: [
    { field: 'listingId', to: 'listing' },
    { field: 'routedBrokerId', to: 'broker' },
    { field: 'buyerAccountId', to: 'account' },
    { field: 'intentChangedBy', to: 'employee' },
  ],
}
