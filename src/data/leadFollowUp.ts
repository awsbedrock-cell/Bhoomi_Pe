/** LeadFollowUp — a dated follow-up note; next contact must be in the future (CRM BR-004). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type LeadFollowUp = {
  id: string
  leadId: string
  note: string
  nextContactAt: string
  createdBy: string
  createdAt: string
}

export const leadFollowUpSpec: EntitySpec = {
  leadId: { label: 'Lead', required: true },
  note: { label: 'Note', required: true, min: 5, max: 2000 },
  nextContactAt: { label: 'Next contact', required: true, type: 'date' },
  id: { label: 'Id', required: true },
  createdBy: { label: 'Created by' },
  createdAt: { label: 'Created at', type: 'date' },
}

export const leadFollowUpMeta: EntityMeta = {
  key: 'leadFollowUp',
  table: 'LeadFollowUp',
  label: 'Follow-up',
  labelPlural: 'Follow-ups',
  titleField: 'note',
  spec: leadFollowUpSpec,
  fields: [
    { key: 'leadId', input: 'ref', ref: 'buyerLead' },
    { key: 'note', input: 'textarea' },
    { key: 'nextContactAt', input: 'datetime' },
    { key: 'createdBy', input: 'ref', ref: 'employee', locked: true },
  ],
  transitions: [],
  rules: [
    { kind: 'compute', id: 'fu-overdue', field: 'overdue', label: 'Overdue', cases: [{ when: [{ field: 'nextContactAt', op: 'past' }], value: { literal: 'Overdue' } }], otherwise: { literal: 'Upcoming' }, prdRef: 'CRM FR-005 (overdue follow-ups surfaced in the queue)' },
    { kind: 'guard', id: 'fu-future', when: [{ field: 'createdAt', op: 'falsy' }], require: [{ field: 'nextContactAt', op: 'future' }], message: 'Next contact must be in the future (FOLLOW_UP_DATE_IN_PAST)', prdRef: 'CRM BR-004' },
  ],
  prd: ['admin-crm-lead'],
  idPrefix: 'fu',
}

export const leadFollowUps: LeadFollowUp[] = [
  { id: 'fu-001', leadId: 'led-001', note: 'Send EC once the document request is approved, then ask about budget flexibility.', nextContactAt: '2026-12-19T06:00:00.000Z', createdBy: 'emp-005', createdAt: '2026-12-07T06:00:00.000Z' },
  { id: 'fu-002', leadId: 'led-004', note: 'Confirm Sunday slot with the owner’s representative.', nextContactAt: '2026-12-20T05:00:00.000Z', createdBy: 'emp-005', createdAt: '2026-12-10T12:30:00.000Z' },
]

export const entity: Entity<LeadFollowUp> = {
  name: 'leadFollowUp',
  rows: leadFollowUps,
  spec: leadFollowUpSpec,
  rules: [],
  relations: [
    { field: 'leadId', to: 'buyerLead' },
    { field: 'createdBy', to: 'employee' },
  ],
}
