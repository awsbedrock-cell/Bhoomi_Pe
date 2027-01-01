/**
 * MilestoneTransitionLog — History of deal stages.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Booking-to-Registration Milestone Tracker).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const MILESTONE_TRANSITION_LOG_NEXT_ACTION_OWNERS = ['BUYER', 'SELLER', 'SUPPORT', 'ADMIN', 'LEGAL'] as const

/** TODO(real): the hub gives no values for from_stage, to_stage, drop_reason — free text until engineering fixes the enum. */
export type MilestoneTransitionLog = {
  id: string
  milestoneId: string
  fromStage: string
  toStage: string
  note: string
  nextAction: string
  nextActionOwner: (typeof MILESTONE_TRANSITION_LOG_NEXT_ACTION_OWNERS)[number]
  actorId: string
  dropReason: string
  createdAt: string
}

export const milestoneTransitionLogSpec: EntitySpec = {
  milestoneId: { label: "Milestone", required: true },
  fromStage: { label: "From stage", required: true },
  toStage: { label: "To stage", required: true },
  note: { label: "Note", required: true, min: 10 },
  nextAction: { label: "Next action", required: true },
  nextActionOwner: { label: "Next action owner", required: true, enum: MILESTONE_TRANSITION_LOG_NEXT_ACTION_OWNERS },
  actorId: { label: "Actor", required: true },
  dropReason: { label: "Drop reason" },
  createdAt: { label: "Created at", required: true },
  id: { label: 'Id', required: true },
}

export const milestoneTransitionLogMeta: EntityMeta = {
  key: 'milestoneTransitionLog',
  table: 'MilestoneTransitionLog',
  label: "Milestone transition log",
  labelPlural: "Milestone transition log entries",
  titleField: 'id',
  spec: milestoneTransitionLogSpec,
  fields: [
    { key: 'milestoneId', input: 'ref', ref: 'transactionMilestone' },
    { key: 'fromStage', input: 'text' },
    { key: 'toStage', input: 'text' },
    { key: 'note', input: 'textarea' },
    { key: 'nextAction', input: 'textarea' },
    { key: 'nextActionOwner', input: 'select', options: MILESTONE_TRANSITION_LOG_NEXT_ACTION_OWNERS },
    { key: 'actorId', input: 'ref', ref: 'employee' },
    { key: 'dropReason', input: 'text' },
    { key: 'createdAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['booking-to-registration-milestone-tracker'],
  idPrefix: 'mtl',
}

export const milestoneTransitionLogs: MilestoneTransitionLog[] = [
  { id: "mtl-001", milestoneId: "mil-001", fromStage: "OTHER", toStage: "OTHER", note: "Called the buyer; will visit on Saturday.", nextAction: "Milestone transition log next action 1", nextActionOwner: "BUYER", actorId: "emp-001", dropReason: "", createdAt: "2026-11-28T05:30:00.000Z" },
  { id: "mtl-002", milestoneId: "mil-002", fromStage: "OTHER", toStage: "OTHER", note: "Owner confirmed boundary stones on the north side.", nextAction: "Milestone transition log next action 2", nextActionOwner: "SELLER", actorId: "emp-002", dropReason: "", createdAt: "2026-12-04T09:15:00.000Z" },
  { id: "mtl-003", milestoneId: "mil-003", fromStage: "OTHER", toStage: "OTHER", note: "Waiting for the clear scan from the seller.", nextAction: "Milestone transition log next action 3", nextActionOwner: "SUPPORT", actorId: "emp-003", dropReason: "", createdAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<MilestoneTransitionLog> = {
  name: 'milestoneTransitionLog',
  rows: milestoneTransitionLogs,
  spec: milestoneTransitionLogSpec,
  rules: [],
  relations: [
    { field: 'milestoneId', to: 'transactionMilestone' },
    { field: 'actorId', to: 'employee' },
  ],
}
