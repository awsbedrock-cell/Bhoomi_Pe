/** InterestLead — a no-result search where the person left a number to hear about matching land (Search & Browse: InterestLead). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type InterestLead = {
  id: string
  mobile: string
  locationQuery: string
  sessionId: string
  createdAt: string
  mobileHash: string
}

export const interestLeadSpec: EntitySpec = {
  mobile: { label: 'Mobile number', required: true, type: 'phone' },
  locationQuery: { label: 'Searched for', required: true, min: 2, max: 120 },
  mobileHash: { label: "Mobile hash" },
  id: { label: 'Id', required: true },
  sessionId: { label: 'Session' },
  createdAt: { label: 'Created at', type: 'date' },
}

export const interestLeadMeta: EntityMeta = {
  key: 'interestLead',
  table: 'InterestLead',
  label: 'Search interest',
  labelPlural: 'Search interests',
  titleField: 'locationQuery',
  spec: interestLeadSpec,
  fields: [
    { key: 'locationQuery', input: 'text' },
    { key: 'mobile', input: 'phone', staffOnly: true },
    { key: 'sessionId', input: 'readonly', locked: true },
    { key: 'mobileHash', input: 'text', locked: true },
  ],
  transitions: [],
  rules: [
    { kind: 'compute', id: 'il-mobile', field: 'mobileDisplay', label: 'Mobile', cases: [], otherwise: { format: 'last4', field: 'mobile' }, prdRef: 'InterestLead.mobile_hash (raw number not exposed)' },
  ],
  prd: ['buyer-search'],
  idPrefix: 'il',
}

export const interestLeads: InterestLead[] = [
  { id: 'il-001', mobile: '9437990011', locationQuery: 'Balasore', sessionId: 'gs-demo1', createdAt: '2026-12-09T08:00:00.000Z', mobileHash: "df9d0d457f9e7293" },
  { id: 'il-002', mobile: '7008990022', locationQuery: 'Sambalpur', sessionId: 'gs-demo2', createdAt: '2026-12-13T08:00:00.000Z', mobileHash: "7a8b5ddd12c117f1" },
]

export const entity: Entity<InterestLead> = {
  name: 'interestLead',
  rows: interestLeads,
  spec: interestLeadSpec,
  rules: [],
  relations: [],
}
