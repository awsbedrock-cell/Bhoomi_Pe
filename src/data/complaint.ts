/** Complaint — serious complaints, refunds, fraud and trust escalations with a clear lifecycle (Complaint Management). */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const COMPLAINT_STATUSES = ['OPEN', 'PENDING_ACTION', 'ESCALATED', 'MERGED', 'REOPENED', 'CLOSED'] as const
export const COMPLAINT_PRIORITIES = ['CRITICAL', 'HIGH', 'NORMAL'] as const
/** The fixed choices on the Report button (Complaints PD-008), and the complaint type each becomes. */
export const REPORT_REASONS = ['WRONG_DETAILS_OR_PRICE', 'NOT_THE_OWNERS_LAND', 'LAND_DISPUTE', 'FRAUD_OR_MISLEADING_BROKER', 'PRIVATE_INFORMATION_SHOWN', 'OTHER'] as const
export const REPORT_TO_TYPE: Record<(typeof REPORT_REASONS)[number], string> = {
  WRONG_DETAILS_OR_PRICE: 'WRONG_DETAILS',
  NOT_THE_OWNERS_LAND: 'FAKE_LISTING',
  LAND_DISPUTE: 'OWNERSHIP_DISPUTE',
  FRAUD_OR_MISLEADING_BROKER: 'BROKER_MISCONDUCT',
  PRIVATE_INFORMATION_SHOWN: 'OTHER',
  OTHER: 'OTHER',
}
/** Fraud or mismatch reports hold the listing for admin review. */
export const HOLDING_REASONS = ['NOT_THE_OWNERS_LAND', 'FRAUD_OR_MISLEADING_BROKER'] as const
/** Reports one user can file a day (configurable). */
export const REPORTS_PER_DAY = 5
export const COMPLAINT_SOURCES = ['STAFF_LOGGED', 'REPORT_BUTTON', 'SITE_VISIT_EVENT', 'PAYMENT_EVENT', 'MONITORING_EVENT'] as const
export const COMPLAINT_TYPES = ['FAKE_LISTING', 'WRONG_DETAILS', 'OWNERSHIP_DISPUTE', 'BROKER_MISCONDUCT', 'PAYMENT_ISSUE', 'REFUND_REQUEST', 'SITE_VISIT_ISSUE', 'MONITORING', 'OTHER'] as const
export const COMPLAINT_ACTIONS = ['RESOLVE', 'REFUND', 'HOLD_LISTING', 'ESCALATE', 'REJECT'] as const
export const CLOSURE_OUTCOMES = ['RESOLVED', 'REJECTED', 'WITHDRAWN'] as const

export type Complaint = {
  id: string
  ticketNo: string
  complaintType: (typeof COMPLAINT_TYPES)[number]
  reportReason: (typeof REPORT_REASONS)[number] | ''
  source: (typeof COMPLAINT_SOURCES)[number]
  listingId: string
  complainantAccountId: string
  priority: (typeof COMPLAINT_PRIORITIES)[number]
  status: (typeof COMPLAINT_STATUSES)[number]
  ownerId: string
  description: string
  decisionAction: (typeof COMPLAINT_ACTIONS)[number] | ''
  decisionReason: string
  communicationComplete: boolean
  linkedVisitId: string
  linkedOrderId: string
  linkedClaimId: string
  firstResponseDueAt: string
  resolutionDueAt: string
  closureOutcome: (typeof CLOSURE_OUTCOMES)[number] | ''
  closureReason: string
  reportCount: number
  reopenedCount: number
  createdAt: string
  typeId: string
  sourceEventId: string
  assignedAt: string
  firstRespondedAt: string
  closedBy: string
  closedAt: string
  mergedIntoId: string
  holdReviewPending: boolean
  shareRef: string
  updatedAt: string
  mergedIntoComplaintId: string
}

export const complaintSpec: EntitySpec = {
  complaintType: { label: 'Type', required: true, enum: COMPLAINT_TYPES },
  source: { label: 'Source', required: true, enum: COMPLAINT_SOURCES },
  priority: { label: 'Priority', required: true, enum: COMPLAINT_PRIORITIES },
  description: { label: 'Description', required: true, min: 10, max: 4000 },
  decisionReason: { label: 'Decision reason', max: 4000 },
  closureReason: { label: 'Closure reason', max: 4000 },
  typeId: { label: "Type" },
  sourceEventId: { label: "Source event" },
  assignedAt: { label: "Assigned at" },
  firstRespondedAt: { label: "First responded at" },
  closedBy: { label: "Closed by" },
  closedAt: { label: "Closed at" },
  mergedIntoId: { label: "Merged into" },
  holdReviewPending: { label: "Hold review pending" },
  shareRef: { label: "Share ref" },
  updatedAt: { label: "Updated at" },
  id: { label: 'Id', required: true },
  ticketNo: { label: 'Ticket no' },
  reportReason: { label: 'Report reason', enum: REPORT_REASONS },
  listingId: { label: 'Listing' },
  complainantAccountId: { label: 'Complainant account' },
  status: { label: 'Status', enum: COMPLAINT_STATUSES },
  ownerId: { label: 'Owner' },
  decisionAction: { label: 'Decision action', enum: COMPLAINT_ACTIONS },
  communicationComplete: { label: 'Communication complete' },
  linkedVisitId: { label: 'Linked visit' },
  linkedOrderId: { label: 'Linked order' },
  linkedClaimId: { label: 'Linked claim' },
  firstResponseDueAt: { label: 'First response due at', type: 'date' },
  resolutionDueAt: { label: 'Resolution due at', type: 'date' },
  closureOutcome: { label: 'Closure outcome', enum: CLOSURE_OUTCOMES },
  reportCount: { label: 'Report count', type: 'number' },
  reopenedCount: { label: 'Reopened count', type: 'number' },
  createdAt: { label: 'Created at', type: 'date' },
  mergedIntoComplaintId: { label: 'Merged into ticket' },
}

const STAFF = ['SUPPORT', 'ADMIN'] as const

export const complaintMeta: EntityMeta = {
  key: 'complaint',
  table: 'Complaint',
  label: 'Complaint',
  labelPlural: 'Complaints',
  titleField: 'ticketNo',
  statusField: 'status',
  spec: complaintSpec,
  fields: [
    { key: 'reportReason', input: 'readonly', locked: true },
    { key: 'ticketNo', input: 'readonly', locked: true },
    { key: 'complaintType', input: 'select', options: COMPLAINT_TYPES },
    { key: 'source', input: 'select', options: COMPLAINT_SOURCES },
    { key: 'priority', input: 'select', options: COMPLAINT_PRIORITIES },
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'complainantAccountId', input: 'ref', ref: 'account' },
    { key: 'linkedVisitId', input: 'ref', ref: 'siteVisit' },
    { key: 'linkedOrderId', input: 'ref', ref: 'paidServiceOrder' },
    { key: 'linkedClaimId', input: 'ref', ref: 'attributionClaim' },
    { key: 'firstResponseDueAt', input: 'readonly', locked: true },
    { key: 'resolutionDueAt', input: 'readonly', locked: true },
    { key: 'ownerId', input: 'ref', ref: 'employee' },
    { key: 'description', input: 'textarea', staffOnly: true },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'decisionAction', input: 'select', options: COMPLAINT_ACTIONS, locked: true },
    { key: 'decisionReason', input: 'textarea', locked: true },
    { key: 'communicationComplete', input: 'checkbox' },
    { key: 'closureOutcome', input: 'select', options: CLOSURE_OUTCOMES, locked: true },
    { key: 'closureReason', input: 'textarea', locked: true },
    { key: 'reportCount', input: 'readonly', locked: true },
    { key: 'reopenedCount', input: 'readonly', locked: true },
    { key: 'typeId', input: 'text', locked: true },
    { key: 'sourceEventId', input: 'text', locked: true },
    { key: 'assignedAt', input: 'datetime', locked: true },
    { key: 'firstRespondedAt', input: 'datetime', locked: true },
    { key: 'closedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'closedAt', input: 'datetime', locked: true },
    { key: 'mergedIntoId', input: 'ref', ref: 'complaint', locked: true },
    { key: 'holdReviewPending', input: 'checkbox', locked: true },
    { key: 'shareRef', input: 'text', locked: true },
    { key: 'updatedAt', input: 'datetime', locked: true },
    { key: 'mergedIntoComplaintId', input: 'ref', ref: 'complaint', locked: true },
  ],
  transitions: [
    { action: 'assign', label: 'Assign', from: ['OPEN', 'REOPENED', 'ESCALATED', 'PENDING_ACTION'], to: { field: 'status' }, actors: ['SUPPORT', 'ADMIN'], inputs: ['ownerId'], guards: [{ field: 'ownerId', op: 'truthy', message: 'Pick a colleague' }], set: { assignedAt: { now: true } }, prdRef: 'Complaints TR-005' },
    { action: 'add_note', label: 'Add a note', from: ['OPEN', 'REOPENED', 'ESCALATED', 'PENDING_ACTION'], to: { field: 'status' }, actors: ['SUPPORT', 'ADMIN', 'LEADERSHIP', 'FINANCE'], ask: [{ key: '_note', label: 'Note for the team', input: 'textarea' }], guards: [{ field: '_note', op: 'minLength', value: 5, message: 'Write a short note' }], effects: [{ kind: 'create', entity: 'complaintNote', values: { complaintId: { field: 'id' }, body: { field: '_note' }, authorId: { field: '_actorId' }, createdAt: { now: true } } }], prdRef: 'Complaints FR-008' },
    { action: 'log_contact', label: 'Log a call or message', from: ['OPEN', 'REOPENED', 'ESCALATED', 'PENDING_ACTION'], to: { field: 'status' }, actors: ['SUPPORT', 'ADMIN'], ask: [{ key: '_kind', label: 'What happened', input: 'select', options: ['UPDATE', 'OUTCOME', 'ATTEMPT_FAILED'] }, { key: '_channel', label: 'How', input: 'select', options: ['PHONE', 'WHATSAPP', 'OTHER'] }, { key: '_note', label: 'Note', input: 'textarea' }], guards: [{ field: '_kind', op: 'truthy', message: 'Pick what happened' }, { field: '_channel', op: 'truthy', message: 'Pick how you reached them' }, { field: '_note', op: 'minLength', value: 5, message: 'Write a short note' }], set: { firstRespondedAt: { now: true }, updatedAt: { now: true } }, effects: [{ kind: 'create', entity: 'complaintContact', values: { complaintId: { field: 'id' }, partyId: { field: 'complainantAccountId' }, kind: { field: '_kind' }, channel: { field: '_channel' }, templateId: { literal: '' }, note: { field: '_note' }, byUserId: { field: '_actorId' }, createdAt: { now: true } } }, { kind: 'update', entity: 'complaint', foreignKey: 'id', when: [{ field: '_kind', op: 'eq', value: 'OUTCOME' }], values: { communicationComplete: { literal: true } } }], prdRef: 'Complaints TR-012' },
    { action: 'send_outcome', label: 'Send the outcome message', from: ['PENDING_ACTION', 'OPEN', 'ESCALATED', 'REOPENED'], to: { field: 'status' }, actors: ['SUPPORT', 'ADMIN', 'LEADERSHIP'], ask: [{ key: '_templateId', label: 'Which approved message?', input: 'choice', from: '@templates' }, { key: '_message', label: 'Anything to add?', input: 'textarea', optional: true }], guards: [{ field: '_message', op: 'minLength', value: 20, message: 'Write the message (at least 20 characters)' }, { field: 'complainantAccountId', op: 'truthy', message: 'We have no account for this person. Log a call instead.' }], set: { communicationComplete: { literal: true }, updatedAt: { now: true } }, effects: [{ kind: 'create', entity: 'complaintContact', values: { complaintId: { field: 'id' }, partyId: { field: 'complainantAccountId' }, kind: { literal: 'OUTCOME' }, channel: { literal: 'APP' }, templateId: { field: '_templateId' }, note: { field: '_message' }, byUserId: { field: '_actorId' }, createdAt: { now: true } } }, { kind: 'create', entity: 'notification', when: [{ field: 'complainantAccountId', op: 'truthy' }], values: { recipientAccountId: { field: 'complainantAccountId' }, title: { template: 'About your report {ticketNo}' }, body: { template: '{_message}' }, link: { literal: '' }, read: { literal: false } } }], tone: 'primary', prdRef: 'Complaints TR-012' },
    { action: 'open_refund', label: 'Open a refund case', from: ['OPEN', 'REOPENED', 'ESCALATED', 'PENDING_ACTION'], to: 'PENDING_ACTION', actors: ['SUPPORT', 'FINANCE', 'ADMIN'], inputs: ['linkedOrderId', 'decisionReason'], guards: [{ field: 'linkedOrderId', op: 'truthy', message: 'Pick the order to refund' }, { field: 'decisionReason', op: 'minLength', value: 20, message: 'Every decision needs a reason of at least 20 characters' }], related: [{ entity: 'refundCase', foreignKey: 'orderId', localKey: 'linkedOrderId', where: [{ field: 'status', op: 'notIn', value: ['DENIED', 'REFUNDED'] }], expect: 'none', message: 'This order already has an open refund case' }], set: { decisionAction: { literal: 'REFUND' } }, effects: [{ kind: 'create', entity: 'complaintDecision', values: { complaintId: { field: 'id' }, action: { literal: 'REFUND' }, reason: { field: 'decisionReason' }, evidenceNote: { literal: '' }, holdOutcome: { literal: '' }, provisional: { literal: false }, decidedBy: { field: '_actorId' }, decidedRole: { field: '_actorRole' }, verificationDecisionId: { literal: '' }, refundId: { literal: '' }, decidedAt: { now: true } } }, { kind: 'create', entity: 'refundCase', forEach: { entity: 'paidServiceOrder', foreignKey: 'id', localKey: 'linkedOrderId' }, values: { orderId: { field: 'linkedOrderId' }, reason: { literal: 'COMPLAINT_REQUEST' }, complaintRef: { field: 'id' }, amountInr: { field: 'rel_amountInr' }, status: { literal: 'REQUESTED' }, requestedBy: { field: '_actorId' }, createdAt: { now: true } } }], prdRef: 'Complaints FR-004' },
    { action: 'no_hold', label: 'No hold needed', from: ['OPEN', 'REOPENED', 'ESCALATED', 'PENDING_ACTION'], to: { field: 'status' }, actors: ['ADMIN'], show: [{ field: 'holdReviewPending', op: 'truthy' }], inputs: ['decisionReason'], guards: [{ field: 'decisionReason', op: 'minLength', value: 20, message: 'Every decision needs a reason of at least 20 characters' }], set: { holdReviewPending: { literal: false } }, effects: [{ kind: 'create', entity: 'complaintDecision', values: { complaintId: { field: 'id' }, action: { literal: 'REJECT' }, reason: { field: 'decisionReason' }, evidenceNote: { literal: '' }, holdOutcome: { literal: 'NO_HOLD' }, provisional: { literal: false }, decidedBy: { field: '_actorId' }, decidedRole: { field: '_actorRole' }, verificationDecisionId: { literal: '' }, refundId: { literal: '' }, decidedAt: { now: true } } }], prdRef: 'Complaints TR-019' },
    { action: 'hold_listing', label: 'Hold the listing', from: ['OPEN', 'REOPENED', 'ESCALATED', 'PENDING_ACTION'], to: 'PENDING_ACTION', actors: ['ADMIN'], inputs: ['decisionReason'], guards: [{ field: 'decisionReason', op: 'minLength', value: 20, message: 'Every decision needs a reason of at least 20 characters' }, { field: 'listingId', op: 'truthy', message: 'This ticket has no listing' }], set: { decisionAction: { literal: 'HOLD_LISTING' }, holdReviewPending: { literal: false } }, effects: [{ kind: 'create', entity: 'complaintDecision', values: { complaintId: { field: 'id' }, action: { literal: 'HOLD_LISTING' }, reason: { field: 'decisionReason' }, evidenceNote: { literal: '' }, holdOutcome: { literal: 'HOLD' }, provisional: { literal: false }, decidedBy: { field: '_actorId' }, decidedRole: { field: '_actorRole' }, verificationDecisionId: { literal: '' }, refundId: { literal: '' }, decidedAt: { now: true } } }, { kind: 'update', entity: 'listing', foreignKey: 'id', localKey: 'listingId', where: [{ field: 'status', op: 'notIn', value: ['ARCHIVED', 'REJECTED', 'DRAFT'] }], values: { status: { literal: 'HOLD' }, statusReasonCategory: { literal: 'TRUST_OR_LEGAL_RISK' } } }, { kind: 'create', entity: 'verificationDecision', values: { listingId: { field: 'listingId' }, adminId: { field: '_actorId' }, decision: { literal: 'HOLD' }, reason: { field: 'decisionReason' }, secondReviewerId: { literal: '' }, checklist: { literal: [] }, decidedAt: { now: true } } }], tone: 'danger', prdRef: 'Complaints FR-004' },
    { action: 'decide', label: 'Record a decision', from: ['OPEN', 'REOPENED', 'ESCALATED'], to: 'PENDING_ACTION', actors: [...STAFF, 'LEADERSHIP'], inputs: ['decisionAction', 'decisionReason'], guards: [{ field: 'decisionAction', op: 'notIn', value: ['HOLD_LISTING', 'REFUND'], message: 'Use “Hold the listing” or “Open a refund case” for this' }, { field: 'decisionAction', op: 'truthy', message: 'Pick an action' }, { field: 'decisionReason', op: 'minLength', value: 20, message: 'Every decision needs a reason of at least 20 characters' }], prdRef: 'Complaints BR-002; PENDING_ACTION', effects: [{ kind: 'create', entity: 'complaintDecision', values: { complaintId: { field: 'id' }, action: { field: 'decisionAction' }, reason: { field: 'decisionReason' }, evidenceNote: { literal: '' }, holdOutcome: { literal: '' }, provisional: { literal: false }, decidedBy: { field: '_actorId' }, decidedRole: { field: '_actorRole' }, verificationDecisionId: { literal: '' }, refundId: { literal: '' }, decidedAt: { now: true } } }] },
    { action: 'escalate', label: 'Escalate to Leadership', from: ['OPEN', 'PENDING_ACTION', 'REOPENED'], to: 'ESCALATED', actors: STAFF, effects: [{ kind: 'create', entity: 'notification', values: { recipientRole: { literal: 'LEADERSHIP' }, title: { literal: 'Complaint escalated' }, body: { template: '{ticketNo}: {complaintType} ({priority})' }, link: { literal: '/admin/complaints' }, read: { literal: false } } }], prdRef: 'Complaints BR-004, FR-006' },
    { action: 'merge', label: 'Merge as duplicate', from: ['OPEN', 'PENDING_ACTION', 'REOPENED'], to: 'MERGED', actors: STAFF, prdRef: 'Complaints §17', inputs: ['mergedIntoComplaintId'], guards: [{ field: 'mergedIntoComplaintId', op: 'truthy', message: 'Pick the ticket to keep' }, { field: 'mergedIntoComplaintId', op: 'neqField', other: 'id', message: 'A ticket cannot be merged into itself' }], set: { mergedIntoId: { field: 'mergedIntoComplaintId' }, updatedAt: { now: true } } },
    { action: 'close', label: 'Close ticket', from: ['OPEN', 'PENDING_ACTION', 'ESCALATED', 'REOPENED'], to: 'CLOSED', actors: [...STAFF, 'LEADERSHIP'], show: [{ field: 'priority', op: 'neq', value: 'CRITICAL' }], inputs: ['closureOutcome', 'closureReason'], guards: [
      { field: 'priority', op: 'neq', value: 'CRITICAL', message: 'Only an Admin or Leadership can close a critical ticket' },
      { field: 'closureOutcome', op: 'truthy', message: 'Pick the closure outcome' },
      { field: 'closureReason', op: 'minLength', value: 20, message: 'A closure reason needs at least 20 characters' },
      { field: 'communicationComplete', op: 'truthy', message: 'Send the outcome, or log the call, before closing' },
    ], tone: 'primary', prdRef: 'Complaints BR-003, FR-005', related: [{ entity: 'refundCase', foreignKey: 'complaintRef', where: [{ field: 'status', op: 'notIn', value: ['DENIED', 'REFUNDED'] }], expect: 'none', message: 'The refund case of this ticket is still open' }], set: { closedBy: { field: '_actorId' }, closedAt: { now: true } } },
    { action: 'close_critical', label: 'Close critical ticket', from: ['OPEN', 'PENDING_ACTION', 'ESCALATED', 'REOPENED'], to: 'CLOSED', actors: ['ADMIN', 'LEADERSHIP'], show: [{ field: 'priority', op: 'eq', value: 'CRITICAL' }], inputs: ['closureOutcome', 'closureReason'], guards: [
      { field: 'closureOutcome', op: 'truthy', message: 'Pick the closure outcome' },
      { field: 'closureReason', op: 'minLength', value: 20, message: 'A closure reason needs at least 20 characters' },
      { field: 'communicationComplete', op: 'truthy', message: 'Send the outcome, or log the call, before closing' },
    ], tone: 'primary', prdRef: 'Complaints BR-003, FR-005', related: [{ entity: 'refundCase', foreignKey: 'complaintRef', where: [{ field: 'status', op: 'notIn', value: ['DENIED', 'REFUNDED'] }], expect: 'none', message: 'The refund case of this ticket is still open' }], set: { closedBy: { field: '_actorId' }, closedAt: { now: true } } },
    { action: 'reopen', label: 'Reopen', from: ['CLOSED'], to: 'REOPENED', actors: STAFF, ask: [{ key: '_why', label: 'Why does it open again?', input: 'textarea' }], guards: [{ field: '_why', op: 'minLength', value: 10, message: 'Say why it opens again (at least 10 characters)' }], effects: [{ kind: 'create', entity: 'complaintNote', values: { complaintId: { field: 'id' }, body: { field: '_why' }, authorId: { field: '_actorId' }, createdAt: { now: true } } }], set: { firstResponseDueAt: { literal: '' }, resolutionDueAt: { literal: '' }, closedAt: { literal: '' }, reopenedCount: { increment: 'reopenedCount' }, communicationComplete: { literal: false } }, prdRef: 'Complaints §17' },
  ],
  rules: [
    { kind: 'set', id: 'cmp-ticket-no', when: [{ field: 'ticketNo', op: 'falsy' }], set: { ticketNo: { template: 'C-{id}' } }, prdRef: 'Complaint.ticket_no unique, from a sequence' },
    { kind: 'set', id: 'cmp-sla-critical', when: [{ field: 'priority', op: 'eq', value: 'CRITICAL' }, { field: 'resolutionDueAt', op: 'falsy' }], set: { firstResponseDueAt: { daysFromNow: 0.17 }, resolutionDueAt: { daysFromNow: 2 } }, prdRef: 'Complaints FR-007 SLA by priority (TODO(real): final SLA hours, Q-001)' },
    { kind: 'set', id: 'cmp-sla-high', when: [{ field: 'priority', op: 'eq', value: 'HIGH' }, { field: 'resolutionDueAt', op: 'falsy' }], set: { firstResponseDueAt: { daysFromNow: 1 }, resolutionDueAt: { daysFromNow: 5 } }, prdRef: 'Complaints FR-007' },
    { kind: 'set', id: 'cmp-sla-normal', when: [{ field: 'priority', op: 'eq', value: 'NORMAL' }, { field: 'resolutionDueAt', op: 'falsy' }], set: { firstResponseDueAt: { daysFromNow: 3 }, resolutionDueAt: { daysFromNow: 10 } }, prdRef: 'Complaints FR-007' },
    { kind: 'compute', id: 'cmp-sla-status', field: 'slaStatus', label: 'SLA', cases: [{ when: [{ field: 'status', op: 'in', value: ['CLOSED', 'MERGED'] }], value: { literal: 'Done' } }, { when: [{ field: 'resolutionDueAt', op: 'past' }], value: { literal: 'Breached' } }], otherwise: { literal: 'Within SLA' }, prdRef: 'Complaints FR-007' },
  ],
  prd: ['admin-complaints'],
  idPrefix: 'cmp',
}

export const complaints: Complaint[] = [
  { id: 'cmp-001', ticketNo: 'C-000001', complaintType: 'SITE_VISIT_ISSUE', reportReason: '', source: 'SITE_VISIT_EVENT', listingId: 'lst-003', complainantAccountId: 'acc-002', priority: 'NORMAL', status: 'OPEN', ownerId: '', description: 'Coordinator arrived 90 minutes late and the buyer had to leave.', decisionAction: '', decisionReason: '', communicationComplete: false, linkedVisitId: 'vis-003', linkedOrderId: '', linkedClaimId: '', firstResponseDueAt: '2026-12-13T09:00:00.000Z', resolutionDueAt: '2026-12-21T09:00:00.000Z', closureOutcome: '', closureReason: '', reportCount: 1, reopenedCount: 0, createdAt: '2026-12-11T09:00:00.000Z', typeId: "SITE_VISIT_ISSUE", sourceEventId: "", assignedAt: "2026-11-28T05:30:00.000Z", firstRespondedAt: "2026-11-28T05:30:00.000Z", closedBy: "acc-001", closedAt: "2026-11-28T05:30:00.000Z", mergedIntoId: '', holdReviewPending: false, shareRef: "cmp-001-ref", updatedAt: "2026-12-11T09:00:00.000Z", mergedIntoComplaintId: '' },
  { id: 'cmp-002', ticketNo: 'C-000002', complaintType: 'OWNERSHIP_DISPUTE', reportReason: '', source: 'REPORT_BUTTON', listingId: 'lst-007', complainantAccountId: 'acc-005', priority: 'CRITICAL', status: 'PENDING_ACTION', ownerId: 'emp-010', description: 'Caller says his uncle co-owns khata 330 and never agreed to sell.', decisionAction: 'HOLD_LISTING', decisionReason: 'Credible competing ownership claim; listing held pending documents.', communicationComplete: false, linkedVisitId: '', linkedOrderId: '', linkedClaimId: 'clm-003', firstResponseDueAt: '2026-11-20T14:00:00.000Z', resolutionDueAt: '2026-11-22T10:00:00.000Z', closureOutcome: '', closureReason: '', reportCount: 2, reopenedCount: 0, createdAt: '2026-11-20T10:00:00.000Z', typeId: "OWNERSHIP_DISPUTE", sourceEventId: "", assignedAt: "2026-12-04T09:15:00.000Z", firstRespondedAt: "2026-12-04T09:15:00.000Z", closedBy: "acc-002", closedAt: "2026-12-04T09:15:00.000Z", mergedIntoId: '', holdReviewPending: false, shareRef: "cmp-002-ref", updatedAt: "2026-11-20T10:00:00.000Z", mergedIntoComplaintId: '' },
  { id: 'cmp-003', ticketNo: 'C-000003', complaintType: 'REFUND_REQUEST', reportReason: '', source: 'PAYMENT_EVENT', listingId: 'lst-001', complainantAccountId: 'acc-005', priority: 'HIGH', status: 'CLOSED', ownerId: 'emp-005', description: 'Charged twice for the document package.', decisionAction: 'REFUND', decisionReason: 'Duplicate payment confirmed in the gateway report.', communicationComplete: true, linkedVisitId: '', linkedOrderId: 'pso-002', linkedClaimId: '', firstResponseDueAt: '2026-12-02T10:00:00.000Z', resolutionDueAt: '2026-12-06T10:00:00.000Z', closureOutcome: 'RESOLVED', closureReason: 'Duplicate charge refunded and buyer informed by phone.', reportCount: 1, reopenedCount: 0, createdAt: '2026-12-01T10:00:00.000Z', typeId: "REFUND_REQUEST", sourceEventId: "", assignedAt: "", firstRespondedAt: "", closedBy: "acc-003", closedAt: "", mergedIntoId: '', holdReviewPending: false, shareRef: "cmp-003-ref", updatedAt: "2026-12-01T10:00:00.000Z", mergedIntoComplaintId: '' },
  { id: 'cmp-004', ticketNo: 'C-000004', complaintType: 'WRONG_DETAILS', reportReason: 'WRONG_DETAILS_OR_PRICE', source: 'REPORT_BUTTON', listingId: 'lst-011', complainantAccountId: 'acc-018', priority: 'NORMAL', status: 'OPEN', ownerId: '', description: 'Listed size is 2 acre but the owner says 1.6 acre on the ROR.', decisionAction: '', decisionReason: '', communicationComplete: false, linkedVisitId: '', linkedOrderId: '', linkedClaimId: '', firstResponseDueAt: '2026-12-18T06:00:00.000Z', resolutionDueAt: '2026-12-24T06:00:00.000Z', closureOutcome: '', closureReason: '', reportCount: 1, reopenedCount: 0, createdAt: '2026-12-17T06:00:00.000Z', typeId: "WRONG_DETAILS", sourceEventId: "", assignedAt: "2026-12-16T07:05:00.000Z", firstRespondedAt: "2026-12-16T07:05:00.000Z", closedBy: "acc-004", closedAt: "2026-12-16T07:05:00.000Z", mergedIntoId: '', holdReviewPending: false, shareRef: "cmp-004-ref", updatedAt: "2026-12-17T06:00:00.000Z", mergedIntoComplaintId: '' },
  { id: 'cmp-005', ticketNo: 'C-000005', complaintType: 'BROKER_MISCONDUCT', reportReason: 'FRAUD_OR_MISLEADING_BROKER', source: 'REPORT_BUTTON', listingId: 'lst-014', complainantAccountId: 'acc-019', priority: 'HIGH', status: 'ESCALATED', ownerId: 'emp-005', description: 'Broker asked for a token advance in cash before the site visit.', decisionAction: '', decisionReason: '', communicationComplete: false, linkedVisitId: '', linkedOrderId: '', linkedClaimId: '', firstResponseDueAt: '2026-12-15T18:00:00.000Z', resolutionDueAt: '2026-12-18T06:00:00.000Z', closureOutcome: '', closureReason: '', reportCount: 1, reopenedCount: 0, createdAt: '2026-12-15T06:00:00.000Z', typeId: "BROKER_MISCONDUCT", sourceEventId: "", assignedAt: "2026-11-28T05:30:00.000Z", firstRespondedAt: "2026-11-28T05:30:00.000Z", closedBy: "acc-005", closedAt: "2026-11-28T05:30:00.000Z", mergedIntoId: '', holdReviewPending: false, shareRef: "cmp-005-ref", updatedAt: "2026-12-15T06:00:00.000Z", mergedIntoComplaintId: '' },
  { id: 'cmp-006', ticketNo: 'C-000006', complaintType: 'REFUND_REQUEST', reportReason: '', source: 'STAFF_LOGGED', listingId: 'lst-017', complainantAccountId: 'acc-020', priority: 'NORMAL', status: 'PENDING_ACTION', ownerId: 'emp-005', description: 'Paid for document access but the document was then marked not shareable.', decisionAction: '', decisionReason: '', communicationComplete: false, linkedVisitId: '', linkedOrderId: '', linkedClaimId: '', firstResponseDueAt: '2026-12-14T06:00:00.000Z', resolutionDueAt: '2026-12-20T06:00:00.000Z', closureOutcome: '', closureReason: '', reportCount: 1, reopenedCount: 0, createdAt: '2026-12-13T06:00:00.000Z', typeId: "REFUND_REQUEST", sourceEventId: "", assignedAt: "2026-12-04T09:15:00.000Z", firstRespondedAt: "2026-12-04T09:15:00.000Z", closedBy: "acc-006", closedAt: "2026-12-04T09:15:00.000Z", mergedIntoId: '', holdReviewPending: false, shareRef: "cmp-006-ref", updatedAt: "2026-12-13T06:00:00.000Z", mergedIntoComplaintId: '' },
  { id: 'cmp-007', ticketNo: 'C-000007', complaintType: 'SITE_VISIT_ISSUE', reportReason: '', source: 'STAFF_LOGGED', listingId: 'lst-020', complainantAccountId: 'acc-021', priority: 'NORMAL', status: 'CLOSED', ownerId: 'emp-010', description: 'Owner was not present at the scheduled visit time.', decisionAction: 'RESOLVE', decisionReason: 'Owner apologised; visit rescheduled and completed.', communicationComplete: true, linkedVisitId: '', linkedOrderId: '', linkedClaimId: '', firstResponseDueAt: '2026-12-12T06:00:00.000Z', resolutionDueAt: '2026-12-18T06:00:00.000Z', closureOutcome: 'RESOLVED', closureReason: 'Buyer satisfied with the follow-up.', reportCount: 1, reopenedCount: 0, createdAt: '2026-12-11T06:00:00.000Z', typeId: "SITE_VISIT_ISSUE", sourceEventId: "", assignedAt: "2026-12-11T11:40:00.000Z", firstRespondedAt: "2026-12-11T11:40:00.000Z", closedBy: "acc-007", closedAt: "2026-12-11T11:40:00.000Z", mergedIntoId: '', holdReviewPending: false, shareRef: "cmp-007-ref", updatedAt: "2026-12-11T06:00:00.000Z", mergedIntoComplaintId: '' },
  { id: 'cmp-008', ticketNo: 'C-000008', complaintType: 'OWNERSHIP_DISPUTE', reportReason: 'LAND_DISPUTE', source: 'REPORT_BUTTON', listingId: 'lst-023', complainantAccountId: 'acc-022', priority: 'CRITICAL', status: 'PENDING_ACTION', ownerId: 'emp-005', description: 'A relative claims a share in this land; partition not done.', decisionAction: '', decisionReason: '', communicationComplete: false, linkedVisitId: '', linkedOrderId: '', linkedClaimId: '', firstResponseDueAt: '2026-12-09T10:00:00.000Z', resolutionDueAt: '2026-12-10T06:00:00.000Z', closureOutcome: '', closureReason: '', reportCount: 1, reopenedCount: 0, createdAt: '2026-12-09T06:00:00.000Z', typeId: "OWNERSHIP_DISPUTE", sourceEventId: "", assignedAt: "2026-12-16T07:05:00.000Z", firstRespondedAt: "2026-12-16T07:05:00.000Z", closedBy: "acc-008", closedAt: "2026-12-16T07:05:00.000Z", mergedIntoId: '', holdReviewPending: false, shareRef: "cmp-008-ref", updatedAt: "2026-12-09T06:00:00.000Z", mergedIntoComplaintId: '' },
  { id: 'cmp-009', ticketNo: 'C-000009', complaintType: 'OTHER', reportReason: 'PRIVATE_INFORMATION_SHOWN', source: 'REPORT_BUTTON', listingId: 'lst-026', complainantAccountId: 'acc-023', priority: 'HIGH', status: 'OPEN', ownerId: '', description: 'Owner’s phone number appears in one of the photos.', decisionAction: '', decisionReason: '', communicationComplete: false, linkedVisitId: '', linkedOrderId: '', linkedClaimId: '', firstResponseDueAt: '2026-12-07T18:00:00.000Z', resolutionDueAt: '2026-12-10T06:00:00.000Z', closureOutcome: '', closureReason: '', reportCount: 1, reopenedCount: 0, createdAt: '2026-12-07T06:00:00.000Z', typeId: "OTHER", sourceEventId: "", assignedAt: "2026-11-28T05:30:00.000Z", firstRespondedAt: "2026-11-28T05:30:00.000Z", closedBy: "acc-009", closedAt: "2026-11-28T05:30:00.000Z", mergedIntoId: '', holdReviewPending: false, shareRef: "cmp-009-ref", updatedAt: "2026-12-07T06:00:00.000Z", mergedIntoComplaintId: '' },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in complaintMeta.rules. */
export const complaintRules: BusinessRule[] = [
  {
    id: 'cmp-owner',
    type: 'guard',
    entity: 'complaint',
    description: 'Complaints BR-001',
    priority: 100,
    when: { any: [{ not: { field: 'status', op: 'neq', value: 'OPEN' } }, { field: 'status', op: 'eq', value: 'MERGED' }, { field: 'ownerId', op: 'notEmpty' }] },
    field: 'ownerId',
    message: 'Every complaint past intake has an owner',
    tests: [
      { input: { status: 'OPEN_OTHER', ownerId: '' }, expectErrors: ['ownerId'] },
      { input: { status: 'OPEN_OTHER', ownerId: 'x' } },
    ],
  },
  {
    id: 'cmp-ownership-critical',
    type: 'set',
    entity: 'complaint',
    description: 'ComplaintType.default_priority / triggers_hold_review',
    priority: 10,
    when: { field: 'complaintType', op: 'eq', value: 'OWNERSHIP_DISPUTE' },
    field: 'priority',
    value: 'CRITICAL',
    tests: [
      { input: { complaintType: 'OWNERSHIP_DISPUTE' }, expectPatch: { priority: 'CRITICAL' } },
    ],
  },
]

export const entity: Entity<Complaint> = {
  name: 'complaint',
  rows: complaints,
  spec: complaintSpec,
  rules: complaintRules,
  relations: [
    { field: 'listingId', to: 'listing' },
    { field: 'complainantAccountId', to: 'account' },
    { field: 'linkedVisitId', to: 'siteVisit' },
    { field: 'linkedOrderId', to: 'paidServiceOrder' },
    { field: 'linkedClaimId', to: 'attributionClaim' },
    { field: 'ownerId', to: 'employee' },
    { field: 'closedBy', to: 'account' },
    { field: 'mergedIntoId', to: 'complaint' },
    { field: 'mergedIntoComplaintId', to: 'complaint' },
    { field: 'typeId', to: 'complaintType' },
  ],
}
