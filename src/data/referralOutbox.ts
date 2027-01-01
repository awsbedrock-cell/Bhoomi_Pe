/**
 * ReferralOutbox — Referral messages waiting to be sent to other parts of the system.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Closed Partner Panel).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type ReferralOutbox = {
  id: string
  eventType: string
  payload: string
  createdAt: string
  publishedAt: string
  attempts: number
}

export const referralOutboxSpec: EntitySpec = {
  eventType: { label: "Event type", required: true },
  payload: { label: "Payload" },
  createdAt: { label: "Created at", required: true },
  publishedAt: { label: "Published at" },
  attempts: { label: "Attempts", required: true, type: 'number' },
  id: { label: 'Id', required: true },
}

export const referralOutboxMeta: EntityMeta = {
  key: 'referralOutbox',
  table: 'ReferralOutbox',
  label: "Referral outbox",
  labelPlural: "Referral outboxes",
  titleField: 'id',
  spec: referralOutboxSpec,
  fields: [
    { key: 'eventType', input: 'text' },
    { key: 'payload', input: 'readonly', locked: true },
    { key: 'createdAt', input: 'datetime', locked: true },
    { key: 'publishedAt', input: 'datetime', locked: true },
    { key: 'attempts', input: 'number' },
  ],
  transitions: [],
  rules: [],
  prd: ['closed-partner-panel'],
  idPrefix: 'roe',
}

export const referralOutboxes: ReferralOutbox[] = [
  { id: "roe-001", eventType: "Referral outbox event type 1", payload: "{}", createdAt: "2026-11-28T05:30:00.000Z", publishedAt: "2026-11-28T05:30:00.000Z", attempts: 1 },
  { id: "roe-002", eventType: "Referral outbox event type 2", payload: "{}", createdAt: "2026-12-04T09:15:00.000Z", publishedAt: "2026-12-04T09:15:00.000Z", attempts: 2 },
  { id: "roe-003", eventType: "Referral outbox event type 3", payload: "{}", createdAt: "2026-12-11T11:40:00.000Z", publishedAt: "", attempts: 0 },
]

export const entity: Entity<ReferralOutbox> = {
  name: 'referralOutbox',
  rows: referralOutboxes,
  spec: referralOutboxSpec,
  rules: [],
  relations: [],
}
