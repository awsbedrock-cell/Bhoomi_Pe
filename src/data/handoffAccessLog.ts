/**
 * HandoffAccessLog — When a partner opened them.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Closed Partner Panel).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const HANDOFF_ACCESS_LOG_EVENTS = ['LINK_SENT', 'OTP_SENT', 'OTP_FAILED', 'OPENED', 'ACKNOWLEDGED', 'EXPIRED', 'REVOKED'] as const

export type HandoffAccessLog = {
  id: string
  packetId: string
  event: (typeof HANDOFF_ACCESS_LOG_EVENTS)[number]
  networkPrefix: string
  occurredAt: string
}

export const handoffAccessLogSpec: EntitySpec = {
  packetId: { label: "Packet", required: true },
  event: { label: "Event", required: true, enum: HANDOFF_ACCESS_LOG_EVENTS },
  networkPrefix: { label: "Network prefix" },
  occurredAt: { label: "Occurred at", required: true },
  id: { label: 'Id', required: true },
}

export const handoffAccessLogMeta: EntityMeta = {
  key: 'handoffAccessLog',
  table: 'HandoffAccessLog',
  label: "Handoff access log",
  labelPlural: "Handoff access log entries",
  titleField: 'id',
  spec: handoffAccessLogSpec,
  fields: [
    { key: 'packetId', input: 'ref', ref: 'handoffPacket' },
    { key: 'event', input: 'select', options: HANDOFF_ACCESS_LOG_EVENTS },
    { key: 'networkPrefix', input: 'text' },
    { key: 'occurredAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['closed-partner-panel'],
  idPrefix: 'hal',
}

export const handoffAccessLogs: HandoffAccessLog[] = [
  { id: "hal-001", packetId: "hpa-001", event: "LINK_SENT", networkPrefix: "", occurredAt: "2026-11-28T05:30:00.000Z" },
  { id: "hal-002", packetId: "hpa-002", event: "OTP_SENT", networkPrefix: "", occurredAt: "2026-12-04T09:15:00.000Z" },
  { id: "hal-003", packetId: "hpa-003", event: "OTP_FAILED", networkPrefix: "", occurredAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<HandoffAccessLog> = {
  name: 'handoffAccessLog',
  rows: handoffAccessLogs,
  spec: handoffAccessLogSpec,
  rules: [],
  relations: [
    { field: 'packetId', to: 'handoffPacket' },
  ],
}
