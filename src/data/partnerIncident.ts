/** PartnerIncident — misuse or over-sharing by a partner is stopped and reviewed (Closed Partner Panel FR-006). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type PartnerIncident = {
  id: string
  partnerId: string
  referralId: string
  kind: 'OVER_SHARING' | 'DATA_REQUEST_BLOCKED' | 'MISUSE' | 'UNRESPONSIVE' | 'OTHER'
  description: string
  status: 'OPEN' | 'CONTAINED' | 'RESOLVED'
  createdAt: string
  incidentType: string
  actionsTaken: string
  openedBy: string
  closedBy: string
  updatedAt: string
}

export const partnerIncidentSpec: EntitySpec = {
  partnerId: { label: 'Partner', required: true },
  kind: { label: 'Incident type', required: true, enum: ['OVER_SHARING', 'DATA_REQUEST_BLOCKED', 'MISUSE', 'UNRESPONSIVE', 'OTHER'] },
  description: { label: 'What happened', required: true, min: 10, max: 2000 },
  incidentType: { label: "Incident type" },
  actionsTaken: { label: "Actions taken" },
  openedBy: { label: "Opened by" },
  closedBy: { label: "Closed by" },
  updatedAt: { label: "Updated at" },
  id: { label: 'Id', required: true },
  referralId: { label: 'Referral' },
  status: { label: 'Status' },
  createdAt: { label: 'Created at', type: 'date' },
}

export const partnerIncidentMeta: EntityMeta = {
  key: 'partnerIncident',
  table: 'PartnerIncident',
  label: 'Partner incident',
  labelPlural: 'Partner incidents',
  titleField: 'kind',
  statusField: 'status',
  spec: partnerIncidentSpec,
  fields: [
    { key: 'partnerId', input: 'ref', ref: 'partner' },
    { key: 'referralId', input: 'ref', ref: 'partnerReferral' },
    { key: 'kind', input: 'select', options: ['OVER_SHARING', 'DATA_REQUEST_BLOCKED', 'MISUSE', 'UNRESPONSIVE', 'OTHER'] },
    { key: 'description', input: 'textarea' },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'incidentType', input: 'text', locked: true },
    { key: 'actionsTaken', input: 'textarea', locked: true },
    { key: 'openedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'closedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'updatedAt', input: 'datetime', locked: true },
  ],
  transitions: [
    { action: 'contain', label: 'Contain (suspend partner)', from: ['OPEN'], to: 'CONTAINED', actors: ['ADMIN'], effects: [{ kind: 'update', entity: 'partner', foreignKey: 'id', localKey: 'partnerId', where: [{ field: 'status', op: 'eq', value: 'REVIEWED' }], values: { status: { literal: 'SUSPENDED' }, suspendedReason: { template: 'Incident {id}: {description}' } } }], tone: 'danger', prdRef: 'Partner Panel FR-006 (stopped and reviewed)' },
    { action: 'resolve', label: 'Resolve', from: ['OPEN', 'CONTAINED'], to: 'RESOLVED', actors: ['ADMIN'], prdRef: 'PartnerIncident.status', inputs: ['actionsTaken'], guards: [{ field: 'actionsTaken', op: 'minLength', value: 10, message: 'Write what you did (at least 10 characters)' }], set: { closedBy: { field: '_actorId' }, updatedAt: { now: true } } },
  ],
  rules: [],
  prd: ['admin-partner-panel'],
  idPrefix: 'pin',
}

export const partnerIncidents: PartnerIncident[] = [
  { id: 'pin-001', partnerId: 'ptn-001', referralId: 'prf-001', kind: 'UNRESPONSIVE', description: 'Partner did not call the customer back within 3 working days.', status: 'RESOLVED', createdAt: '2026-12-03T06:00:00.000Z', incidentType: "OVER_SHARED", actionsTaken: "", openedBy: "acc-001", closedBy: "acc-001", updatedAt: "2026-12-03T06:00:00.000Z" },
  { id: 'pin-002', partnerId: 'ptn-002', referralId: '', kind: 'OVER_SHARING', description: 'Partner asked support for the owner’s full ROR copy, beyond the minimum details.', status: 'OPEN', createdAt: '2026-12-15T08:00:00.000Z', incidentType: "MISUSE", actionsTaken: "", openedBy: "acc-002", closedBy: "acc-002", updatedAt: "2026-12-15T08:00:00.000Z" },
]

export const entity: Entity<PartnerIncident> = {
  name: 'partnerIncident',
  rows: partnerIncidents,
  spec: partnerIncidentSpec,
  rules: [],
  relations: [
    { field: 'partnerId', to: 'partner' },
    { field: 'referralId', to: 'partnerReferral' },
    { field: 'openedBy', to: 'account' },
    { field: 'closedBy', to: 'account' },
  ],
}
