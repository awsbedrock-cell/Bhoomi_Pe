/** DemandSnapshot — aggregate-only demand per listing; no individual buyer is ever exposed (Seller Demand Visibility: DemandMaterialisedView). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type DemandSnapshot = {
  id: string
  listingId: string
  visitCountTotal: number
  shortlistCountTotal: number
  qualifiedLeadCountTotal: number
  visitRequestCountTotal: number
  visitCount7d: number
  shortlistCount7d: number
  qualifiedLeadCount7d: number
  visitRequestCount7d: number
  interestCountPrev7d: number
  lastRefreshedAt: string
  nudgeDismissed: string
  /** Serious enquiries and visit requests of the last 14 days. */
}

const count = (label: string) => ({ label, required: true, type: 'number' as const, min: 0 })

export const demandSnapshotSpec: EntitySpec = {
  listingId: { label: 'Listing', required: true },
  visitCountTotal: count('Page visits (total)'),
  shortlistCountTotal: count('Shortlists (total)'),
  qualifiedLeadCountTotal: count('Qualified enquiries (total)'),
  visitRequestCountTotal: count('Site visit requests (total)'),
  visitCount7d: count('Page visits (7 days)'),
  shortlistCount7d: count('Shortlists (7 days)'),
  qualifiedLeadCount7d: count('Qualified enquiries (7 days)'),
  visitRequestCount7d: count('Site visit requests (7 days)'),
  interestCountPrev7d: count('Interest (previous 7 days)'),
  id: { label: 'Id', required: true },
  lastRefreshedAt: { label: 'Last refreshed at', type: 'date' },
  nudgeDismissed: { label: 'Suggestion hidden until', type: 'date' },
}

export const demandSnapshotMeta: EntityMeta = {
  key: 'demandSnapshot',
  table: 'DemandMaterialisedView',
  label: 'Demand snapshot',
  labelPlural: 'Demand snapshots',
  titleField: 'listingId',
  spec: demandSnapshotSpec,
  fields: [...Object.keys(demandSnapshotSpec).map((key) => ({ key, input: key === 'listingId' ? ('ref' as const) : ('readonly' as const), ref: key === 'listingId' ? 'listing' : undefined, locked: true }))],
  transitions: [],
  rules: [
    { kind: 'compute', id: 'dem-nudge', field: 'nudge', label: 'Suggestion', cases: [
      { when: [{ field: 'nudgeDismissed', op: 'future' }], value: { literal: '' } },
      ...[{ shortlistCount7d: 0, qualifiedLeadCount7d: 0, visitRequestCount7d: 0, prev: 2 }, { shortlistCount7d: 1, qualifiedLeadCount7d: 0, visitRequestCount7d: 0, prev: 1 }, { shortlistCount7d: 0, qualifiedLeadCount7d: 1, visitRequestCount7d: 0, prev: 1 }, { shortlistCount7d: 0, qualifiedLeadCount7d: 0, visitRequestCount7d: 1, prev: 1 }].map(({ prev, ...now }) => ({ when: [...Object.entries(now).map(([field, value]) => ({ field, op: 'eq' as const, value })), { field: 'interestCountPrev7d', op: 'lt' as const, value: prev }], value: { literal: 'Fewer than 2 people showed interest in the last 14 days. Consider reviewing your price, or adding more photos.' } })),
    ], otherwise: { literal: '' }, prdRef: 'Seller Demand FR-002, Q-001' },
    { kind: 'compute', id: 'dem-ready', field: 'readinessPrompt', label: 'High demand', cases: [
      { when: [{ field: 'qualifiedLeadCount7d', op: 'gte', value: 3 }], value: { literal: 'High demand: make sure the land is ready for site visits (access, boundary stones, someone to host).' } },
      { when: [{ field: 'visitRequestCount7d', op: 'gte', value: 2 }], value: { literal: 'High demand: make sure the land is ready for site visits (access, boundary stones, someone to host).' } },
    ], otherwise: { literal: '' }, prdRef: 'Seller Demand FR-005 (advisory only)' },
    { kind: 'compute', id: 'dem-trend', field: 'trend', label: 'Interest trend', cases: [
      { when: [{ field: 'qualifiedLeadCount7d', op: 'gt', value: 0 }, { field: 'interestCountPrev7d', op: 'eq', value: 0 }], value: { literal: 'Rising' } },
      { when: [{ field: 'interestCountPrev7d', op: 'gt', value: 0 }, { field: 'qualifiedLeadCount7d', op: 'eq', value: 0 }, { field: 'visitRequestCount7d', op: 'eq', value: 0 }], value: { literal: 'Falling' } },
    ], otherwise: { literal: 'Steady' }, prdRef: 'Seller Demand Visibility (trend over time)' },
  ],
  prd: ['seller-demand-visibility'],
  idPrefix: 'dem',
}

export const demandSnapshots: DemandSnapshot[] = [
  { id: 'dem-001', listingId: 'lst-001', visitCountTotal: 412, shortlistCountTotal: 38, qualifiedLeadCountTotal: 9, visitRequestCountTotal: 4, visitCount7d: 64, shortlistCount7d: 6, qualifiedLeadCount7d: 2, visitRequestCount7d: 1, interestCountPrev7d: 2, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: '' },
  { id: 'dem-002', listingId: 'lst-002', visitCountTotal: 690, shortlistCountTotal: 71, qualifiedLeadCountTotal: 14, visitRequestCountTotal: 6, visitCount7d: 120, shortlistCount7d: 11, qualifiedLeadCount7d: 3, visitRequestCount7d: 2, interestCountPrev7d: 0, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: '' },
  { id: 'dem-003', listingId: 'lst-004', visitCountTotal: 155, shortlistCountTotal: 9, qualifiedLeadCountTotal: 1, visitRequestCountTotal: 1, visitCount7d: 30, shortlistCount7d: 1, qualifiedLeadCount7d: 0, visitRequestCount7d: 0, interestCountPrev7d: 1, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: '' },
  { id: 'dem-004', listingId: 'lst-011', visitCountTotal: 555, shortlistCountTotal: 44, qualifiedLeadCountTotal: 0, visitRequestCountTotal: 5, visitCount7d: 111, shortlistCount7d: 11, qualifiedLeadCount7d: 0, visitRequestCount7d: 1, interestCountPrev7d: 6, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: '' },
  { id: 'dem-005', listingId: 'lst-012', visitCountTotal: 240, shortlistCountTotal: 18, qualifiedLeadCountTotal: 15, visitRequestCountTotal: 7, visitCount7d: 48, shortlistCount7d: 6, qualifiedLeadCount7d: 5, visitRequestCount7d: 1, interestCountPrev7d: 1, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: '' },
  { id: 'dem-006', listingId: 'lst-013', visitCountTotal: 960, shortlistCountTotal: 72, qualifiedLeadCountTotal: 8, visitRequestCountTotal: 7, visitCount7d: 120, shortlistCount7d: 12, qualifiedLeadCount7d: 4, visitRequestCount7d: 2, interestCountPrev7d: 3, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: '' },
  { id: 'dem-007', listingId: 'lst-014', visitCountTotal: 392, shortlistCountTotal: 8, qualifiedLeadCountTotal: 3, visitRequestCountTotal: 8, visitCount7d: 49, shortlistCount7d: 2, qualifiedLeadCount7d: 1, visitRequestCount7d: 1, interestCountPrev7d: 3, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: '' },
  { id: 'dem-008', listingId: 'lst-015', visitCountTotal: 184, shortlistCountTotal: 12, qualifiedLeadCountTotal: 16, visitRequestCountTotal: 7, visitCount7d: 46, shortlistCount7d: 2, qualifiedLeadCount7d: 4, visitRequestCount7d: 3, interestCountPrev7d: 1, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: '' },
  { id: 'dem-009', listingId: 'lst-016', visitCountTotal: 300, shortlistCountTotal: 30, qualifiedLeadCountTotal: 0, visitRequestCountTotal: 8, visitCount7d: 50, shortlistCount7d: 6, qualifiedLeadCount7d: 0, visitRequestCount7d: 1, interestCountPrev7d: 6, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: '' },
  { id: 'dem-010', listingId: 'lst-017', visitCountTotal: 936, shortlistCountTotal: 70, qualifiedLeadCountTotal: 6, visitRequestCountTotal: 6, visitCount7d: 117, shortlistCount7d: 14, qualifiedLeadCount7d: 3, visitRequestCount7d: 1, interestCountPrev7d: 3, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: '' },
  { id: 'dem-011', listingId: 'lst-018', visitCountTotal: 24, shortlistCountTotal: 45, qualifiedLeadCountTotal: 4, visitRequestCountTotal: 2, visitCount7d: 8, shortlistCount7d: 9, qualifiedLeadCount7d: 1, visitRequestCount7d: 3, interestCountPrev7d: 1, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: '' },
  { id: 'dem-012', listingId: 'lst-019', visitCountTotal: 301, shortlistCountTotal: 50, qualifiedLeadCountTotal: 9, visitRequestCountTotal: 2, visitCount7d: 43, shortlistCount7d: 10, qualifiedLeadCount7d: 3, visitRequestCount7d: 2, interestCountPrev7d: 5, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: '' },
  { id: 'dem-013', listingId: 'lst-020', visitCountTotal: 36, shortlistCountTotal: 24, qualifiedLeadCountTotal: 12, visitRequestCountTotal: 0, visitCount7d: 12, shortlistCount7d: 4, qualifiedLeadCount7d: 3, visitRequestCount7d: 1, interestCountPrev7d: 2, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: '' },
  { id: 'dem-014', listingId: 'lst-021', visitCountTotal: 618, shortlistCountTotal: 16, qualifiedLeadCountTotal: 8, visitRequestCountTotal: 3, visitCount7d: 103, shortlistCount7d: 8, qualifiedLeadCount7d: 4, visitRequestCount7d: 3, interestCountPrev7d: 5, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: '' },
  { id: 'dem-015', listingId: 'lst-022', visitCountTotal: 222, shortlistCountTotal: 6, qualifiedLeadCountTotal: 8, visitRequestCountTotal: 6, visitCount7d: 74, shortlistCount7d: 1, qualifiedLeadCount7d: 4, visitRequestCount7d: 3, interestCountPrev7d: 1, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: '' },
  { id: 'dem-016', listingId: 'lst-023', visitCountTotal: 115, shortlistCountTotal: 28, qualifiedLeadCountTotal: 12, visitRequestCountTotal: 7, visitCount7d: 23, shortlistCount7d: 7, qualifiedLeadCount7d: 3, visitRequestCount7d: 3, interestCountPrev7d: 3, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: '' },
  { id: 'dem-017', listingId: 'lst-024', visitCountTotal: 784, shortlistCountTotal: 18, qualifiedLeadCountTotal: 16, visitRequestCountTotal: 3, visitCount7d: 112, shortlistCount7d: 6, qualifiedLeadCount7d: 4, visitRequestCount7d: 0, interestCountPrev7d: 3, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: '' },
  { id: 'dem-018', listingId: 'lst-025', visitCountTotal: 98, shortlistCountTotal: 56, qualifiedLeadCountTotal: 15, visitRequestCountTotal: 6, visitCount7d: 14, shortlistCount7d: 14, qualifiedLeadCount7d: 5, visitRequestCount7d: 0, interestCountPrev7d: 2, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: '' },
  { id: 'dem-019', listingId: 'lst-026', visitCountTotal: 432, shortlistCountTotal: 9, qualifiedLeadCountTotal: 8, visitRequestCountTotal: 8, visitCount7d: 54, shortlistCount7d: 3, qualifiedLeadCount7d: 4, visitRequestCount7d: 3, interestCountPrev7d: 3, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: '' },
  { id: 'dem-020', listingId: 'lst-027', visitCountTotal: 545, shortlistCountTotal: 6, qualifiedLeadCountTotal: 12, visitRequestCountTotal: 7, visitCount7d: 109, shortlistCount7d: 3, qualifiedLeadCount7d: 4, visitRequestCount7d: 3, interestCountPrev7d: 3, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: '' },
  { id: 'dem-021', listingId: 'lst-028', visitCountTotal: 112, shortlistCountTotal: 60, qualifiedLeadCountTotal: 0, visitRequestCountTotal: 7, visitCount7d: 14, shortlistCount7d: 12, qualifiedLeadCount7d: 0, visitRequestCount7d: 1, interestCountPrev7d: 2, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: '' },
  { id: 'dem-022', listingId: 'lst-032', visitCountTotal: 428, shortlistCountTotal: 36, qualifiedLeadCountTotal: 10, visitRequestCountTotal: 4, visitCount7d: 107, shortlistCount7d: 6, qualifiedLeadCount7d: 5, visitRequestCount7d: 2, interestCountPrev7d: 1, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: '' },
]

export const entity: Entity<DemandSnapshot> = {
  name: 'demandSnapshot',
  rows: demandSnapshots,
  spec: demandSnapshotSpec,
  rules: [],
  relations: [
    { field: 'listingId', to: 'listing' },
  ],
}
