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
]
