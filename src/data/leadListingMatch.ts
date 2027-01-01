/**
 * LeadListingMatch — Land matched to a buyer.
 * Generated from the BhoomiPe project hub (Tables and fields; source: CRM — Lead Capture, Qualification & Matching).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type LeadListingMatch = {
  id: string
  leadId: string
  listingId: string
  matchedBy: string
  matchedAt: string
}

export const leadListingMatchSpec: EntitySpec = {
  leadId: { label: "Lead", required: true },
  listingId: { label: "Listing", required: true },
  matchedBy: { label: "Matched by", required: true },
  matchedAt: { label: "Matched at", required: true },
  id: { label: 'Id', required: true },
}

export const leadListingMatchMeta: EntityMeta = {
  key: 'leadListingMatch',
  table: 'LeadListingMatch',
  label: "Lead listing match",
  labelPlural: "Lead listing matchs",
  titleField: 'id',
  spec: leadListingMatchSpec,
  fields: [
    { key: 'leadId', input: 'ref', ref: 'buyerLead' },
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'matchedBy', input: 'ref', ref: 'employee', locked: true },
    { key: 'matchedAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['crm-lead-capture-qualification-and-matching'],
  idPrefix: 'llm',
}

export const leadListingMatchs: LeadListingMatch[] = [
  { id: "llm-001", leadId: "led-001", listingId: "lst-001", matchedBy: "emp-001", matchedAt: "2026-11-28T05:30:00.000Z" },
  { id: "llm-002", leadId: "led-002", listingId: "lst-002", matchedBy: "emp-002", matchedAt: "2026-12-04T09:15:00.000Z" },
  { id: "llm-003", leadId: "led-003", listingId: "lst-003", matchedBy: "emp-003", matchedAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<LeadListingMatch> = {
  name: 'leadListingMatch',
  rows: leadListingMatchs,
  spec: leadListingMatchSpec,
  rules: [],
  relations: [
    { field: 'leadId', to: 'buyerLead' },
    { field: 'listingId', to: 'listing' },
    { field: 'matchedBy', to: 'employee' },
  ],
}
