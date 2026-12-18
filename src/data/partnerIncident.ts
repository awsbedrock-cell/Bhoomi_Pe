/** PartnerIncident — misuse or over-sharing by a partner is stopped and reviewed (Closed Partner Panel FR-006). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

export type PartnerIncident = {
  id: string
  partnerId: string
  referralId: string
  kind: 'OVER_SHARING' | 'MISUSE' | 'UNRESPONSIVE' | 'OTHER'
  description: string
  status: 'OPEN' | 'CONTAINED' | 'RESOLVED'
  createdAt: string
}

export const partnerIncidentSpec: EntitySpec = {
  partnerId: { label: 'Partner', required: true },
  kind: { label: 'Incident type', required: true, enum: ['OVER_SHARING', 'MISUSE', 'UNRESPONSIVE', 'OTHER'] },
  description: { label: 'What happened', required: true, min: 10, max: 2000 },
}

export const partnerIncidentMeta: EntityMeta = {
  key: 'partnerIncident',
  label: 'Partner incident',
  labelPlural: 'Partner incidents',
  titleField: 'kind',
  statusField: 'status',
  spec: partnerIncidentSpec,
  fields: [
    { key: 'partnerId', input: 'ref', ref: 'partner' },
    { key: 'referralId', input: 'ref', ref: 'partnerReferral' },
    { key: 'kind', input: 'select', options: ['OVER_SHARING', 'MISUSE', 'UNRESPONSIVE', 'OTHER'] },
    { key: 'description', input: 'textarea' },
    { key: 'status', input: 'readonly', locked: true },
  ],
  transitions: [
    { action: 'contain', label: 'Contain (suspend partner)', from: ['OPEN'], to: 'CONTAINED', actors: ['ADMIN'], effects: [{ kind: 'update', entity: 'partner', foreignKey: 'id', localKey: 'partnerId', where: [{ field: 'status', op: 'eq', value: 'REVIEWED' }], values: { status: { literal: 'SUSPENDED' }, suspendedReason: { template: 'Incident {id}: {description}' } } }], tone: 'danger', prdRef: 'Partner Panel FR-006 (stopped and reviewed)' },
    { action: 'resolve', label: 'Resolve', from: ['OPEN', 'CONTAINED'], to: 'RESOLVED', actors: ['ADMIN'], prdRef: 'PartnerIncident.status' },
  ],
  rules: [],
  prd: ['admin-partner-panel'],
  idPrefix: 'pin',
}

export const partnerIncidents: PartnerIncident[] = []
