/** SiteVisitChangeRequest — a buyer asks to reschedule or cancel a visit in the app; Support follows up by call (Site Visit FR-007). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type SiteVisitChangeRequest = {
  id: string
  visitId: string
  buyerId: string
  kind: 'RESCHEDULE' | 'CANCEL'
  preferredSlot: string
  reason: string
  status: 'OPEN' | 'HANDLED'
  createdAt: string
  type: string
  preferredSlotAt: string
  note: string
  createdBy: string
  handledBy: string
  handledAt: string
}

export const siteVisitChangeRequestSpec: EntitySpec = {
  visitId: { label: 'Site visit', required: true },
  kind: { label: 'Request', required: true, enum: ['RESCHEDULE', 'CANCEL'] },
  preferredSlot: { label: 'Preferred new slot', type: 'date' },
  reason: { label: 'Reason', required: true, min: 5, max: 500 },
  type: { label: "Type" },
  preferredSlotAt: { label: "Preferred slot at" },
  note: { label: "Note" },
  createdBy: { label: "Created by" },
  handledBy: { label: "Handled by" },
  handledAt: { label: "Handled at" },
  id: { label: 'Id', required: true },
  buyerId: { label: 'Buyer' },
  status: { label: 'Status' },
  createdAt: { label: 'Created at', type: 'date' },
}

export const siteVisitChangeRequestMeta: EntityMeta = {
  key: 'siteVisitChangeRequest',
  table: 'SiteVisitChangeRequest',
  label: 'Visit change request',
  labelPlural: 'Visit change requests',
  titleField: 'kind',
  statusField: 'status',
  spec: siteVisitChangeRequestSpec,
  fields: [
    { key: 'visitId', input: 'ref', ref: 'siteVisit' },
    { key: 'kind', input: 'select', options: ['RESCHEDULE', 'CANCEL'] },
    { key: 'preferredSlot', input: 'datetime' },
    { key: 'reason', input: 'textarea' },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'type', input: 'text', locked: true },
    { key: 'preferredSlotAt', input: 'datetime', locked: true },
    { key: 'note', input: 'textarea', locked: true },
    { key: 'createdBy', input: 'ref', ref: 'account', locked: true },
    { key: 'handledBy', input: 'ref', ref: 'account', locked: true },
    { key: 'handledAt', input: 'datetime', locked: true },
  ],
  transitions: [
    { action: 'handle', label: 'Mark handled (called buyer)', from: ['OPEN'], to: 'HANDLED', actors: ['SUPPORT', 'ADMIN'], prdRef: 'Site Visit FR-007 (Support follows up by call)', set: { handledBy: { field: '_actorId' }, handledAt: { now: true } } },
  ],
  rules: [
    { kind: 'guard', id: 'svc-slot', when: [{ field: 'kind', op: 'eq', value: 'RESCHEDULE' }], require: [{ field: 'preferredSlot', op: 'future' }], message: 'Pick a preferred new slot in the future', prdRef: 'Site Visit FR-007' },
  ],
  prd: ['admin-site-visit', 'buyer-request-hub'],
  idPrefix: 'svc',
}

export const siteVisitChangeRequests: SiteVisitChangeRequest[] = [
  { id: 'svc-001', visitId: 'vis-004', buyerId: 'acc-002', kind: 'RESCHEDULE', preferredSlot: '2026-12-27T05:00:00.000Z', reason: 'Family can only come on the weekend', status: 'OPEN', createdAt: '2026-12-18T05:00:00.000Z', type: "RESCHEDULE", preferredSlotAt: "2026-11-28T05:30:00.000Z", note: "Called the buyer; will visit on Saturday.", createdBy: "acc-001", handledBy: "acc-001", handledAt: "2026-11-28T05:30:00.000Z" },
]

export const entity: Entity<SiteVisitChangeRequest> = {
  name: 'siteVisitChangeRequest',
  rows: siteVisitChangeRequests,
  spec: siteVisitChangeRequestSpec,
  rules: [],
  relations: [
    { field: 'visitId', to: 'siteVisit' },
    { field: 'createdBy', to: 'account' },
    { field: 'handledBy', to: 'account' },
    { field: 'buyerId', to: 'account' },
  ],
}
