/** RoadmapItem — deferred (post-Phase 1) capabilities, each gated by an activation approval before any build starts (deferred PRDs). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const ACTIVATION_STATUSES = ['NOT_REQUESTED', 'REQUESTED', 'APPROVED', 'REFUSED'] as const

export type RoadmapItem = {
  id: string
  title: string
  summary: string
  prdSlug: string
  activationStatus: (typeof ACTIVATION_STATUSES)[number]
  guardrails: string[]
  activationReason: string
}

export const roadmapItemSpec: EntitySpec = {
  title: { label: 'Title', required: true, min: 3, max: 120 },
  summary: { label: 'Summary', required: true, min: 20, max: 1000 },
  prdSlug: { label: 'PRD', required: true },
  activationReason: { label: 'Activation reason', max: 1000 },
  id: { label: 'Id', required: true },
  activationStatus: { label: 'Activation status', enum: ACTIVATION_STATUSES },
  guardrails: { label: 'Guardrails' },
}

export const roadmapItemMeta: EntityMeta = {
  key: 'roadmapItem',
  table: '',
  label: 'Deferred capability',
  labelPlural: 'Deferred capabilities',
  titleField: 'title',
  statusField: 'activationStatus',
  spec: roadmapItemSpec,
  fields: [
    { key: 'title', input: 'readonly', locked: true },
    { key: 'summary', input: 'readonly', locked: true },
    { key: 'prdSlug', input: 'readonly', locked: true },
    { key: 'activationStatus', input: 'readonly', locked: true },
    { key: 'activationReason', input: 'textarea', locked: true },
  ],
  transitions: [
    { action: 'request', label: 'Request activation', from: ['NOT_REQUESTED', 'REFUSED'], to: 'REQUESTED', actors: ['ADMIN'], inputs: ['activationReason'], guards: [{ field: 'activationReason', op: 'minLength', value: 20, message: 'Explain why this should start now (at least 20 characters)' }], prdRef: 'Deferred PRDs: *Activation REQUESTED' },
    { action: 'approve', label: 'Approve activation', from: ['REQUESTED'], to: 'APPROVED', actors: ['LEADERSHIP'], prdRef: 'Deferred PRDs: *Activation APPROVED' },
    { action: 'refuse', label: 'Refuse activation', from: ['REQUESTED'], to: 'REFUSED', actors: ['LEADERSHIP'], tone: 'danger', prdRef: 'Deferred PRDs: *Activation REFUSED' },
  ],
  rules: [],
  prd: ['partner-marketplace', 'pricing-intelligence', 'satellite-drone-monitoring'],
  idPrefix: 'rdm',
}

export const roadmapItems: RoadmapItem[] = [
  { id: 'rdm-001', title: 'Partner Marketplace Directory', summary: 'A quality-controlled directory of architects, contractors, suppliers and legal partners that buyers and owners can browse and request, with consent, minimum data sharing and performance tracking.', prdSlug: 'partner-marketplace', activationStatus: 'NOT_REQUESTED', guardrails: ['Only reviewed partners are listed', 'Requests route with consent and minimum data', 'Partner complaints go to Complaint Management'], activationReason: '' },
  { id: 'rdm-002', title: 'Automated Pricing Intelligence', summary: 'Price estimates or ranges with a confidence level built from verified transactions and listings, shown as non-binding guidance and never as a quote; admins can review and correct.', prdSlug: 'pricing-intelligence', activationStatus: 'NOT_REQUESTED', guardrails: ['Always labelled non-binding', 'Segments can be suppressed', 'Estimate disputes are reviewed by staff'], activationReason: '' },
  { id: 'rdm-003', title: 'Satellite and Drone Advanced Monitoring', summary: 'Imagery compared over time for high-value plots; possible encroachment flagged for human review and confirmed changes fed to the owner’s monitoring view.', prdSlug: 'satellite-drone-monitoring', activationStatus: 'NOT_REQUESTED', guardrails: ['Every change candidate gets a human review', 'Standard plots stay on manual monitoring', 'Confirmed issues escalate through complaints'], activationReason: '' },
]

export const entity: Entity<RoadmapItem> = {
  name: 'roadmapItem',
  rows: roadmapItems,
  spec: roadmapItemSpec,
  rules: [],
  relations: [],
}
