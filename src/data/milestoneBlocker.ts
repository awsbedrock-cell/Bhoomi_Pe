/**
 * MilestoneBlocker — A problem stopping a deal.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Booking-to-Registration Milestone Tracker).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const MILESTONE_BLOCKER_TYPES = ['DOCUMENT_MISSING', 'DISPUTE_ACTIVE', 'OWNERSHIP_UNCLEAR', 'PRICE_CHANGED', 'BROKER_WALK_OFF', 'OTHER'] as const

export type MilestoneBlocker = {
  id: string
  milestoneId: string
  type: (typeof MILESTONE_BLOCKER_TYPES)[number]
  description: string
  resolved: boolean
  resolvedAt: string
  resolutionNote: string
}

export const milestoneBlockerSpec: EntitySpec = {
  milestoneId: { label: "Milestone", required: true },
  type: { label: "Type", required: true, enum: MILESTONE_BLOCKER_TYPES },
  description: { label: "Description", required: true },
  resolved: { label: "Resolved" },
  resolvedAt: { label: "Resolved at" },
  resolutionNote: { label: "Resolution note" },
  id: { label: 'Id', required: true },
}

export const milestoneBlockerMeta: EntityMeta = {
  key: 'milestoneBlocker',
  table: 'MilestoneBlocker',
  label: "Milestone blocker",
  labelPlural: "Milestone blockers",
  titleField: 'type',
  spec: milestoneBlockerSpec,
  fields: [
    { key: 'milestoneId', input: 'ref', ref: 'transactionMilestone' },
    { key: 'type', input: 'select', options: MILESTONE_BLOCKER_TYPES },
    { key: 'description', input: 'textarea' },
    { key: 'resolved', input: 'checkbox' },
    { key: 'resolvedAt', input: 'datetime', locked: true },
    { key: 'resolutionNote', input: 'textarea' },
  ],
  transitions: [],
  rules: [],
  prd: ['booking-to-registration-milestone-tracker'],
  idPrefix: 'mbi',
}

export const milestoneBlockers: MilestoneBlocker[] = [
  { id: "mbi-001", milestoneId: "mil-001", type: "DOCUMENT_MISSING", description: "Boundary stone missing near the road side.", resolved: false, resolvedAt: "2026-11-28T05:30:00.000Z", resolutionNote: "Called the buyer; will visit on Saturday." },
  { id: "mbi-002", milestoneId: "mil-002", type: "DISPUTE_ACTIVE", description: "Buyer reported the plot size differs from the ROR.", resolved: false, resolvedAt: "2026-12-04T09:15:00.000Z", resolutionNote: "Owner confirmed boundary stones on the north side." },
  { id: "mbi-003", milestoneId: "mil-003", type: "OWNERSHIP_UNCLEAR", description: "Partner asked for documents outside the agreed list.", resolved: false, resolvedAt: "", resolutionNote: "Waiting for the clear scan from the seller." },
]

export const entity: Entity<MilestoneBlocker> = {
  name: 'milestoneBlocker',
  rows: milestoneBlockers,
  spec: milestoneBlockerSpec,
  rules: [],
  relations: [
    { field: 'milestoneId', to: 'transactionMilestone' },
  ],
}
