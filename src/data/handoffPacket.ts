/**
 * HandoffPacket — The details given to a partner.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Closed Partner Panel).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

export type HandoffPacket = {
  id: string
  referralId: string
  payloadEncrypted: string
  payloadHash: string
  tokenHash: string
  contactId: string
  expiresAt: string
  maxViews: number
  viewCount: number
  revokedAt: string
  revokedBy: string
  payloadPurgedAt: string
  createdAt: string
}

export const handoffPacketSpec: EntitySpec = {
  referralId: { label: "Referral", required: true },
  payloadEncrypted: { label: "Payload encrypted", required: true },
  payloadHash: { label: "Payload hash", required: true },
  tokenHash: { label: "Token hash", required: true },
  contactId: { label: "Contact", required: true },
  expiresAt: { label: "Expires at", required: true },
  maxViews: { label: "Max views", required: true, type: 'number' },
  viewCount: { label: "View count", required: true, type: 'number' },
  revokedAt: { label: "Revoked at" },
  revokedBy: { label: "Revoked by" },
  payloadPurgedAt: { label: "Payload purged at" },
  createdAt: { label: "Created at", required: true },
}

export const handoffPacketMeta: EntityMeta = {
  key: 'handoffPacket',
  table: 'HandoffPacket',
  label: "Handoff packet",
  labelPlural: "Handoff packets",
  titleField: 'id',
  spec: handoffPacketSpec,
  fields: [
    { key: 'referralId', input: 'ref', ref: 'partnerReferral' },
    { key: 'payloadEncrypted', input: 'readonly', locked: true },
    { key: 'payloadHash', input: 'text', locked: true },
    { key: 'tokenHash', input: 'text', locked: true },
    { key: 'contactId', input: 'ref', ref: 'partnerContact' },
    { key: 'expiresAt', input: 'datetime', locked: true },
    { key: 'maxViews', input: 'number' },
    { key: 'viewCount', input: 'number' },
    { key: 'revokedAt', input: 'datetime', locked: true },
    { key: 'revokedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'payloadPurgedAt', input: 'datetime', locked: true },
    { key: 'createdAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['closed-partner-panel'],
  idPrefix: 'hpa',
}

export const handoffPackets: HandoffPacket[] = [
  { id: "hpa-001", referralId: "prf-001", payloadEncrypted: "••••@gmail.com", payloadHash: "a3f9c2e1", tokenHash: "a3f9c2e1", contactId: "pca-001", expiresAt: "2026-11-28T05:30:00.000Z", maxViews: 1, viewCount: 1, revokedAt: "2026-11-28T05:30:00.000Z", revokedBy: "acc-001", payloadPurgedAt: "2026-11-28T05:30:00.000Z", createdAt: "2026-11-28T05:30:00.000Z" },
  { id: "hpa-002", referralId: "prf-002", payloadEncrypted: "••••@bhoomipe.in", payloadHash: "7bd04e9a", tokenHash: "7bd04e9a", contactId: "pca-002", expiresAt: "2026-12-04T09:15:00.000Z", maxViews: 2, viewCount: 2, revokedAt: "2026-12-04T09:15:00.000Z", revokedBy: "acc-002", payloadPurgedAt: "2026-12-04T09:15:00.000Z", createdAt: "2026-12-04T09:15:00.000Z" },
  { id: "hpa-003", referralId: "prf-001", payloadEncrypted: "••••3210", payloadHash: "c51e88f0", tokenHash: "c51e88f0", contactId: "pca-003", expiresAt: "2026-12-11T11:40:00.000Z", maxViews: 0, viewCount: 0, revokedAt: "", revokedBy: "acc-003", payloadPurgedAt: "", createdAt: "2026-12-11T11:40:00.000Z" },
]
