/**
 * AccessIncident — A suspicious access case.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Access Control and Audit).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const ACCESS_INCIDENT_INCIDENT_TYPES = ['UNAUTHORISED_SUCCESS', 'AUDIT_GAP', 'OVER_PRIVILEGED_ROLE', 'CROSS_TENANT_ATTEMPT', 'OTHER'] as const
export const ACCESS_INCIDENT_STATUSES = ['OPEN', 'CONTAINED', 'RESOLVED'] as const

export type AccessIncident = {
  id: string
  incidentType: (typeof ACCESS_INCIDENT_INCIDENT_TYPES)[number]
  status: (typeof ACCESS_INCIDENT_STATUSES)[number]
  description: string
  auditEventIds: string[]
  actionsTaken: string
  openedBy: string
  closedBy: string
  createdAt: string
  updatedAt: string
}

export const accessIncidentSpec: EntitySpec = {
  incidentType: { label: "Incident type", required: true, enum: ACCESS_INCIDENT_INCIDENT_TYPES },
  status: { label: "Status", required: true, enum: ACCESS_INCIDENT_STATUSES },
  description: { label: "Description", required: true },
  auditEventIds: { label: "Audit events" },
  actionsTaken: { label: "Actions taken" },
  openedBy: { label: "Opened by", required: true },
  closedBy: { label: "Closed by" },
  createdAt: { label: "Created at", required: true },
  updatedAt: { label: "Updated at", required: true },
  id: { label: 'Id', required: true },
}

export const accessIncidentMeta: EntityMeta = {
  key: 'accessIncident',
  table: 'AccessIncident',
  label: "Access incident",
  labelPlural: "Access incidents",
  titleField: 'incidentType',
  statusField: 'status',
  spec: accessIncidentSpec,
  fields: [
    { key: 'incidentType', input: 'select', options: ACCESS_INCIDENT_INCIDENT_TYPES },
    { key: 'status', input: 'select', options: ACCESS_INCIDENT_STATUSES, locked: true },
    { key: 'description', input: 'textarea' },
    { key: 'auditEventIds', input: 'readonly', locked: true },
    { key: 'actionsTaken', input: 'textarea' },
    { key: 'openedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'closedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'createdAt', input: 'datetime', locked: true },
    { key: 'updatedAt', input: 'datetime', locked: true },
  ],
  transitions: [
    { action: 'resolve', label: 'Resolve', from: ['OPEN', 'CONTAINED'], to: 'RESOLVED', actors: ['ADMIN'], inputs: ['actionsTaken'], guards: [{ field: 'actionsTaken', op: 'minLength', value: 10, message: 'Write what you did (at least 10 characters)' }], set: { updatedAt: { now: true }, closedBy: { field: '_actorId' } }, tone: 'primary', prdRef: 'Access Control TR-016' },
    { action: 'contain', label: 'Mark as contained', from: ['OPEN'], to: 'CONTAINED', actors: ['ADMIN'], inputs: ['actionsTaken'], guards: [{ field: 'actionsTaken', op: 'minLength', value: 10, message: 'Write what you did (at least 10 characters)' }], set: { updatedAt: { now: true } }, prdRef: 'Access Control TR-016' },
  ],
  rules: [],
  prd: ['access-control-and-audit'],
  idPrefix: 'aic',
}

export const accessIncidents: AccessIncident[] = [
  { id: "aic-001", incidentType: "UNAUTHORISED_SUCCESS", status: "OPEN", description: "Boundary stone missing near the road side.", auditEventIds: [], actionsTaken: "", openedBy: "acc-001", closedBy: "acc-001", createdAt: "2026-11-28T05:30:00.000Z", updatedAt: "2026-11-28T05:30:00.000Z" },
  { id: "aic-002", incidentType: "AUDIT_GAP", status: "CONTAINED", description: "Buyer reported the plot size differs from the ROR.", auditEventIds: [], actionsTaken: "", openedBy: "acc-002", closedBy: "acc-002", createdAt: "2026-12-04T09:15:00.000Z", updatedAt: "2026-12-04T09:15:00.000Z" },
  { id: "aic-003", incidentType: "OVER_PRIVILEGED_ROLE", status: "RESOLVED", description: "Partner asked for documents outside the agreed list.", auditEventIds: [], actionsTaken: "", openedBy: "acc-003", closedBy: "acc-003", createdAt: "2026-12-11T11:40:00.000Z", updatedAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<AccessIncident> = {
  name: 'accessIncident',
  rows: accessIncidents,
  spec: accessIncidentSpec,
  rules: [],
  relations: [
    { field: 'openedBy', to: 'account' },
    { field: 'closedBy', to: 'account' },
  ],
}
