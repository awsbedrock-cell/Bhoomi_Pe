/**
 * BuyerLeadRoutingEvent — Where a lead was sent.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Request Hub — Serious Buyer Actions).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const BUYER_LEAD_ROUTING_EVENT_ROUTING_TARGETS = ['SUPPORT_CALLBACK', 'UC24_SITE_VISIT'] as const

/** TODO(real): the hub gives no values for action_type — free text until engineering fixes the enum. */
export type BuyerLeadRoutingEvent = {
  id: string
  leadId: string
  actionType: string
  routingTarget: (typeof BUYER_LEAD_ROUTING_EVENT_ROUTING_TARGETS)[number]
  publishedAt: string
  acknowledgedAt: string
}

export const buyerLeadRoutingEventSpec: EntitySpec = {
  leadId: { label: "Lead", required: true },
  actionType: { label: "Action type", required: true },
  routingTarget: { label: "Routing target", required: true, enum: BUYER_LEAD_ROUTING_EVENT_ROUTING_TARGETS },
  publishedAt: { label: "Published at", required: true },
  acknowledgedAt: { label: "Acknowledged at" },
  id: { label: 'Id', required: true },
}

export const buyerLeadRoutingEventMeta: EntityMeta = {
  key: 'buyerLeadRoutingEvent',
  table: 'BuyerLeadRoutingEvent',
  label: "Buyer lead routing event",
  labelPlural: "Buyer lead routing events",
  titleField: 'id',
  spec: buyerLeadRoutingEventSpec,
  fields: [
    { key: 'leadId', input: 'ref', ref: 'buyerLead' },
    { key: 'actionType', input: 'text' },
    { key: 'routingTarget', input: 'select', options: BUYER_LEAD_ROUTING_EVENT_ROUTING_TARGETS },
    { key: 'publishedAt', input: 'datetime', locked: true },
    { key: 'acknowledgedAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['request-hub-serious-buyer-actions'],
  idPrefix: 'blre',
}

export const buyerLeadRoutingEvents: BuyerLeadRoutingEvent[] = [
  { id: "blre-001", leadId: "led-001", actionType: "OTHER", routingTarget: "SUPPORT_CALLBACK", publishedAt: "2026-11-28T05:30:00.000Z", acknowledgedAt: "2026-11-28T05:30:00.000Z" },
  { id: "blre-002", leadId: "led-002", actionType: "OTHER", routingTarget: "UC24_SITE_VISIT", publishedAt: "2026-12-04T09:15:00.000Z", acknowledgedAt: "2026-12-04T09:15:00.000Z" },
  { id: "blre-003", leadId: "led-003", actionType: "OTHER", routingTarget: "SUPPORT_CALLBACK", publishedAt: "2026-12-11T11:40:00.000Z", acknowledgedAt: "" },
]

export const entity: Entity<BuyerLeadRoutingEvent> = {
  name: 'buyerLeadRoutingEvent',
  rows: buyerLeadRoutingEvents,
  spec: buyerLeadRoutingEventSpec,
  rules: [],
  relations: [
    { field: 'leadId', to: 'buyerLead' },
  ],
}
