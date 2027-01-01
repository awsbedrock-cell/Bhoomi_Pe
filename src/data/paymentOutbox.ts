/**
 * PaymentOutbox — Payment messages waiting to be sent to other parts of the system.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Paid Services, Payments and Refunds).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type PaymentOutbox = {
  id: string
  eventType: string
  payload: string
  createdAt: string
  publishedAt: string
  attempts: number
}

export const paymentOutboxSpec: EntitySpec = {
  eventType: { label: "Event type", required: true },
  payload: { label: "Payload" },
  createdAt: { label: "Created at", required: true },
  publishedAt: { label: "Published at" },
  attempts: { label: "Attempts", required: true, type: 'number' },
  id: { label: 'Id', required: true },
}

export const paymentOutboxMeta: EntityMeta = {
  key: 'paymentOutbox',
  table: 'PaymentOutbox',
  label: "Payment outbox",
  labelPlural: "Payment outboxes",
  titleField: 'id',
  spec: paymentOutboxSpec,
  fields: [
    { key: 'eventType', input: 'text' },
    { key: 'payload', input: 'readonly', locked: true },
    { key: 'createdAt', input: 'datetime', locked: true },
    { key: 'publishedAt', input: 'datetime', locked: true },
    { key: 'attempts', input: 'number' },
  ],
  transitions: [],
  rules: [],
  prd: ['paid-services-payments-and-refunds'],
  idPrefix: 'poa',
}

export const paymentOutboxes: PaymentOutbox[] = [
  { id: "poa-001", eventType: "Payment outbox event type 1", payload: "{}", createdAt: "2026-11-28T05:30:00.000Z", publishedAt: "2026-11-28T05:30:00.000Z", attempts: 1 },
  { id: "poa-002", eventType: "Payment outbox event type 2", payload: "{}", createdAt: "2026-12-04T09:15:00.000Z", publishedAt: "2026-12-04T09:15:00.000Z", attempts: 2 },
  { id: "poa-003", eventType: "Payment outbox event type 3", payload: "{}", createdAt: "2026-12-11T11:40:00.000Z", publishedAt: "", attempts: 0 },
]

export const entity: Entity<PaymentOutbox> = {
  name: 'paymentOutbox',
  rows: paymentOutboxes,
  spec: paymentOutboxSpec,
  rules: [],
  relations: [],
}
