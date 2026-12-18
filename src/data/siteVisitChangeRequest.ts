/** SiteVisitChangeRequest — a buyer asks to reschedule or cancel a visit in the app; Support follows up by call (Site Visit FR-007). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

export type SiteVisitChangeRequest = {
  id: string
  visitId: string
  buyerId: string
  kind: 'RESCHEDULE' | 'CANCEL'
  preferredSlot: string
  reason: string
  status: 'OPEN' | 'HANDLED'
  createdAt: string
}

export const siteVisitChangeRequestSpec: EntitySpec = {
  visitId: { label: 'Site visit', required: true },
  kind: { label: 'Request', required: true, enum: ['RESCHEDULE', 'CANCEL'] },
  preferredSlot: { label: 'Preferred new slot', type: 'date' },
  reason: { label: 'Reason', required: true, min: 5, max: 500 },
}

export const siteVisitChangeRequestMeta: EntityMeta = {
  key: 'siteVisitChangeRequest',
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
  ],
  transitions: [
    { action: 'handle', label: 'Mark handled (called buyer)', from: ['OPEN'], to: 'HANDLED', actors: ['SUPPORT', 'ADMIN'], prdRef: 'Site Visit FR-007 (Support follows up by call)' },
  ],
  rules: [
    { kind: 'guard', id: 'svc-slot', when: [{ field: 'kind', op: 'eq', value: 'RESCHEDULE' }], require: [{ field: 'preferredSlot', op: 'future' }], message: 'Pick a preferred new slot in the future', prdRef: 'Site Visit FR-007' },
  ],
  prd: ['admin-site-visit', 'buyer-request-hub'],
  idPrefix: 'svc',
}

export const siteVisitChangeRequests: SiteVisitChangeRequest[] = [
  { id: 'svc-001', visitId: 'vis-004', buyerId: 'acc-002', kind: 'RESCHEDULE', preferredSlot: '2026-12-27T05:00:00.000Z', reason: 'Family can only come on the weekend', status: 'OPEN', createdAt: '2026-12-18T05:00:00.000Z' },
]
