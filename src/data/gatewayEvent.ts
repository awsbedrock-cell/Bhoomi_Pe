/**
 * GatewayEvent — Messages from the payment gateway.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Paid Services, Payments and Refunds).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const GATEWAY_EVENT_OUTCOMES = ['APPLIED', 'IGNORED_DUPLICATE', 'UNKNOWN_TRANSACTION', 'REJECTED_SIGNATURE', 'AMOUNT_MISMATCH'] as const

export type GatewayEvent = {
  id: string
  gateway: string
  gatewayEventId: string
  eventType: string
  signatureValid: boolean
  transactionId: string
  payload: string
  outcome: (typeof GATEWAY_EVENT_OUTCOMES)[number]
  receivedAt: string
  processedAt: string
}

export const gatewayEventSpec: EntitySpec = {
  gateway: { label: "Gateway", required: true },
  gatewayEventId: { label: "Gateway event", required: true },
  eventType: { label: "Event type", required: true },
  signatureValid: { label: "Signature valid" },
  transactionId: { label: "Transaction" },
  payload: { label: "Payload" },
  outcome: { label: "Outcome", required: true, enum: GATEWAY_EVENT_OUTCOMES },
  receivedAt: { label: "Received at", required: true },
  processedAt: { label: "Processed at" },
  id: { label: 'Id', required: true },
}

export const gatewayEventMeta: EntityMeta = {
  key: 'gatewayEvent',
  table: 'GatewayEvent',
  label: "Gateway event",
  labelPlural: "Gateway events",
  titleField: 'id',
  spec: gatewayEventSpec,
  fields: [
    { key: 'gateway', input: 'text' },
    { key: 'gatewayEventId', input: 'text' },
    { key: 'eventType', input: 'text' },
    { key: 'signatureValid', input: 'checkbox' },
    { key: 'transactionId', input: 'ref', ref: 'paymentTransaction' },
    { key: 'payload', input: 'readonly', staffOnly: true, locked: true },
    { key: 'outcome', input: 'select', options: GATEWAY_EVENT_OUTCOMES },
    { key: 'receivedAt', input: 'datetime', locked: true },
    { key: 'processedAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['paid-services-payments-and-refunds'],
  idPrefix: 'gea',
}

export const gatewayEvents: GatewayEvent[] = [
  { id: "gea-001", gateway: "Gateway event gateway 1", gatewayEventId: "Gateway event gateway event id 1", eventType: "Gateway event event type 1", signatureValid: false, transactionId: "txn-001", payload: "{}", outcome: "APPLIED", receivedAt: "2026-11-28T05:30:00.000Z", processedAt: "2026-11-28T05:30:00.000Z" },
  { id: "gea-002", gateway: "Gateway event gateway 2", gatewayEventId: "Gateway event gateway event id 2", eventType: "Gateway event event type 2", signatureValid: false, transactionId: "txn-002", payload: "{}", outcome: "IGNORED_DUPLICATE", receivedAt: "2026-12-04T09:15:00.000Z", processedAt: "2026-12-04T09:15:00.000Z" },
  { id: "gea-003", gateway: "Gateway event gateway 3", gatewayEventId: "Gateway event gateway event id 3", eventType: "Gateway event event type 3", signatureValid: false, transactionId: "txn-003", payload: "{}", outcome: "UNKNOWN_TRANSACTION", receivedAt: "2026-12-11T11:40:00.000Z", processedAt: "" },
]

export const entity: Entity<GatewayEvent> = {
  name: 'gatewayEvent',
  rows: gatewayEvents,
  spec: gatewayEventSpec,
  rules: [],
  relations: [
    { field: 'transactionId', to: 'paymentTransaction' },
  ],
}
