/** DemandSnapshot — aggregate-only demand per listing; no individual buyer is ever exposed (Seller Demand Visibility: DemandMaterialisedView). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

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
  nudgeDismissed: boolean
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
}

export const demandSnapshotMeta: EntityMeta = {
  key: 'demandSnapshot',
  label: 'Demand snapshot',
  labelPlural: 'Demand snapshots',
  titleField: 'listingId',
  spec: demandSnapshotSpec,
  fields: [...Object.keys(demandSnapshotSpec).map((key) => ({ key, input: key === 'listingId' ? ('ref' as const) : ('readonly' as const), ref: key === 'listingId' ? 'listing' : undefined, locked: true })), { key: 'nudgeDismissed', input: 'checkbox' as const }],
  transitions: [],
  rules: [
    { kind: 'compute', id: 'dem-nudge', field: 'nudge', label: 'Suggestion', cases: [
      { when: [{ field: 'nudgeDismissed', op: 'falsy' }, { field: 'visitCount7d', op: 'lt', value: 40 }], value: { literal: 'Few buyers opened this listing this week. Consider a price review or adding more photos.' } },
    ], otherwise: { literal: '' }, prdRef: 'Seller Demand FR-002 (low-demand nudge; TODO(real): threshold is configurable, 40 visits/7d placeholder)' },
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
  { id: 'dem-001', listingId: 'lst-001', visitCountTotal: 412, shortlistCountTotal: 38, qualifiedLeadCountTotal: 9, visitRequestCountTotal: 4, visitCount7d: 64, shortlistCount7d: 6, qualifiedLeadCount7d: 2, visitRequestCount7d: 1, interestCountPrev7d: 2, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: false },
  { id: 'dem-002', listingId: 'lst-002', visitCountTotal: 690, shortlistCountTotal: 71, qualifiedLeadCountTotal: 14, visitRequestCountTotal: 6, visitCount7d: 120, shortlistCount7d: 11, qualifiedLeadCount7d: 3, visitRequestCount7d: 2, interestCountPrev7d: 0, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: false },
  { id: 'dem-003', listingId: 'lst-004', visitCountTotal: 155, shortlistCountTotal: 9, qualifiedLeadCountTotal: 1, visitRequestCountTotal: 1, visitCount7d: 30, shortlistCount7d: 1, qualifiedLeadCount7d: 0, visitRequestCount7d: 0, interestCountPrev7d: 1, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: false },
  { id: 'dem-004', listingId: 'lst-011', visitCountTotal: 306, shortlistCountTotal: 21, qualifiedLeadCountTotal: 4, visitRequestCountTotal: 5, visitCount7d: 51, shortlistCount7d: 7, qualifiedLeadCount7d: 2, visitRequestCount7d: 3, interestCountPrev7d: 4, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: false },
  { id: 'dem-005', listingId: 'lst-012', visitCountTotal: 80, shortlistCountTotal: 50, qualifiedLeadCountTotal: 4, visitRequestCountTotal: 6, visitCount7d: 16, shortlistCount7d: 10, qualifiedLeadCount7d: 2, visitRequestCount7d: 0, interestCountPrev7d: 1, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: false },
  { id: 'dem-006', listingId: 'lst-013', visitCountTotal: 330, shortlistCountTotal: 72, qualifiedLeadCountTotal: 20, visitRequestCountTotal: 8, visitCount7d: 110, shortlistCount7d: 12, qualifiedLeadCount7d: 5, visitRequestCount7d: 0, interestCountPrev7d: 2, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: false },
  { id: 'dem-007', listingId: 'lst-014', visitCountTotal: 960, shortlistCountTotal: 15, qualifiedLeadCountTotal: 4, visitRequestCountTotal: 5, visitCount7d: 120, shortlistCount7d: 5, qualifiedLeadCount7d: 2, visitRequestCount7d: 3, interestCountPrev7d: 6, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: false },
  { id: 'dem-008', listingId: 'lst-015', visitCountTotal: 244, shortlistCountTotal: 28, qualifiedLeadCountTotal: 4, visitRequestCountTotal: 1, visitCount7d: 61, shortlistCount7d: 7, qualifiedLeadCount7d: 1, visitRequestCount7d: 3, interestCountPrev7d: 5, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: false },
  { id: 'dem-009', listingId: 'lst-016', visitCountTotal: 392, shortlistCountTotal: 8, qualifiedLeadCountTotal: 3, visitRequestCountTotal: 8, visitCount7d: 49, shortlistCount7d: 2, qualifiedLeadCount7d: 1, visitRequestCount7d: 1, interestCountPrev7d: 3, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: false },
  { id: 'dem-010', listingId: 'lst-017', visitCountTotal: 182, shortlistCountTotal: 48, qualifiedLeadCountTotal: 4, visitRequestCountTotal: 7, visitCount7d: 26, shortlistCount7d: 8, qualifiedLeadCount7d: 1, visitRequestCount7d: 3, interestCountPrev7d: 1, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: false },
  { id: 'dem-011', listingId: 'lst-018', visitCountTotal: 300, shortlistCountTotal: 30, qualifiedLeadCountTotal: 0, visitRequestCountTotal: 8, visitCount7d: 50, shortlistCount7d: 6, qualifiedLeadCount7d: 0, visitRequestCount7d: 1, interestCountPrev7d: 6, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: false },
  { id: 'dem-012', listingId: 'lst-019', visitCountTotal: 936, shortlistCountTotal: 70, qualifiedLeadCountTotal: 6, visitRequestCountTotal: 6, visitCount7d: 117, shortlistCount7d: 14, qualifiedLeadCount7d: 3, visitRequestCount7d: 1, interestCountPrev7d: 3, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: false },
  { id: 'dem-013', listingId: 'lst-020', visitCountTotal: 696, shortlistCountTotal: 84, qualifiedLeadCountTotal: 0, visitRequestCountTotal: 7, visitCount7d: 116, shortlistCount7d: 14, qualifiedLeadCount7d: 0, visitRequestCount7d: 1, interestCountPrev7d: 1, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: false },
  { id: 'dem-014', listingId: 'lst-021', visitCountTotal: 296, shortlistCountTotal: 42, qualifiedLeadCountTotal: 9, visitRequestCountTotal: 4, visitCount7d: 74, shortlistCount7d: 7, qualifiedLeadCount7d: 3, visitRequestCount7d: 0, interestCountPrev7d: 2, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: false },
  { id: 'dem-015', listingId: 'lst-022', visitCountTotal: 258, shortlistCountTotal: 36, qualifiedLeadCountTotal: 12, visitRequestCountTotal: 2, visitCount7d: 86, shortlistCount7d: 12, qualifiedLeadCount7d: 4, visitRequestCount7d: 3, interestCountPrev7d: 0, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: false },
  { id: 'dem-016', listingId: 'lst-023', visitCountTotal: 800, shortlistCountTotal: 39, qualifiedLeadCountTotal: 12, visitRequestCountTotal: 1, visitCount7d: 100, shortlistCount7d: 13, qualifiedLeadCount7d: 3, visitRequestCount7d: 0, interestCountPrev7d: 4, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: false },
  { id: 'dem-017', listingId: 'lst-024', visitCountTotal: 171, shortlistCountTotal: 15, qualifiedLeadCountTotal: 3, visitRequestCountTotal: 4, visitCount7d: 57, shortlistCount7d: 3, qualifiedLeadCount7d: 1, visitRequestCount7d: 2, interestCountPrev7d: 6, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: false },
  { id: 'dem-018', listingId: 'lst-025', visitCountTotal: 434, shortlistCountTotal: 24, qualifiedLeadCountTotal: 6, visitRequestCountTotal: 3, visitCount7d: 62, shortlistCount7d: 4, qualifiedLeadCount7d: 3, visitRequestCount7d: 0, interestCountPrev7d: 3, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: false },
  { id: 'dem-019', listingId: 'lst-026', visitCountTotal: 98, shortlistCountTotal: 56, qualifiedLeadCountTotal: 15, visitRequestCountTotal: 6, visitCount7d: 14, shortlistCount7d: 14, qualifiedLeadCount7d: 5, visitRequestCount7d: 0, interestCountPrev7d: 2, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: false },
  { id: 'dem-020', listingId: 'lst-027', visitCountTotal: 432, shortlistCountTotal: 9, qualifiedLeadCountTotal: 8, visitRequestCountTotal: 8, visitCount7d: 54, shortlistCount7d: 3, qualifiedLeadCount7d: 4, visitRequestCount7d: 3, interestCountPrev7d: 3, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: false },
  { id: 'dem-021', listingId: 'lst-028', visitCountTotal: 330, shortlistCountTotal: 45, qualifiedLeadCountTotal: 6, visitRequestCountTotal: 7, visitCount7d: 110, shortlistCount7d: 9, qualifiedLeadCount7d: 2, visitRequestCount7d: 3, interestCountPrev7d: 3, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: false },
  { id: 'dem-022', listingId: 'lst-032', visitCountTotal: 264, shortlistCountTotal: 15, qualifiedLeadCountTotal: 12, visitRequestCountTotal: 1, visitCount7d: 33, shortlistCount7d: 5, qualifiedLeadCount7d: 3, visitRequestCount7d: 2, interestCountPrev7d: 6, lastRefreshedAt: '2026-12-18T03:00:00.000Z', nudgeDismissed: false },
]
