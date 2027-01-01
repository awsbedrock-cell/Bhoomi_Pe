/** AnalyticsEvent — product tracking (search, impressions, PDP, map, playback, shares, dashboard opens); never blocks the user. */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const EVENT_TYPES = [
  'search_query_submitted', 'search_no_result', 'listing_impression', 'listing_card_tapped', 'pdp_viewed', 'map_boundary_viewed',
  'trust_content_played', 'listing_saved', 'listing_unsaved', 'buyer_share_generated', 'share_card_generated', 'deal_dashboard_opened',
  'seller_demand_opened', 'monitoring_overview_opened', 'lead_submitted', 'guest_saves_promoted', 'share_link_copied',
  'map_pin_clicked', 'share_link_opened', 'pdp_load_failed', 'save_failed', 'monitoring_recheck_requested',
] as const

export type AnalyticsEvent = {
  id: string
  type: (typeof EVENT_TYPES)[number]
  role: string
  entityId: string
  meta: string
  createdAt: string
}

export const analyticsEventSpec: EntitySpec = {
  type: { label: 'Event', required: true, enum: EVENT_TYPES },
  id: { label: 'Id', required: true },
  role: { label: 'Role' },
  entityId: { label: 'Entity' },
  meta: { label: 'Meta' },
  createdAt: { label: 'Created at', type: 'date' },
}

export const analyticsEventMeta: EntityMeta = {
  key: 'analyticsEvent',
  table: '',
  label: 'Analytics event',
  labelPlural: 'Analytics events',
  titleField: 'type',
  spec: analyticsEventSpec,
  fields: [
    { key: 'createdAt', input: 'readonly', locked: true },
    { key: 'type', input: 'readonly', locked: true },
    { key: 'role', input: 'readonly', locked: true },
    { key: 'entityId', input: 'readonly', locked: true },
    { key: 'meta', input: 'readonly', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['buyer-search', 'buyer-pdp', 'buyer-map-view', 'buyer-trust-content', 'buyer-share-save', 'broker-marketing-assets', 'broker-deal-dashboard', 'seller-demand-visibility', 'buyer-monitoring-reports'],
  idPrefix: 'evt',
}

export const analyticsEvents: AnalyticsEvent[] = [
  { id: 'evt-001', type: 'search_query_submitted', role: 'GUEST', entityId: '', meta: '{"location_query":"Jatni","result_count":1}', createdAt: '2026-12-17T09:00:00.000Z' },
  { id: 'evt-002', type: 'pdp_viewed', role: 'BUYER', entityId: 'lst-001', meta: '{}', createdAt: '2026-12-17T09:01:00.000Z' },
  { id: 'evt-003', type: 'search_query_submitted', role: 'BUYER', entityId: '', meta: '{"location_query":"Hullahalli","result_count":4}', createdAt: '2026-12-18T06:00:00.000Z' },
  { id: 'evt-004', type: 'listing_impression', role: 'GUEST', entityId: 'lst-012', meta: '{}', createdAt: '2026-12-17T05:00:00.000Z' },
  { id: 'evt-005', type: 'listing_card_tapped', role: 'GUEST', entityId: 'lst-013', meta: '{}', createdAt: '2026-12-16T04:00:00.000Z' },
  { id: 'evt-006', type: 'pdp_viewed', role: 'GUEST', entityId: 'lst-014', meta: '{}', createdAt: '2026-12-15T03:00:00.000Z' },
  { id: 'evt-007', type: 'map_boundary_viewed', role: 'BUYER', entityId: 'lst-015', meta: '{}', createdAt: '2026-12-14T02:00:00.000Z' },
  { id: 'evt-008', type: 'trust_content_played', role: 'BUYER', entityId: 'lst-016', meta: '{}', createdAt: '2026-12-13T01:00:00.000Z' },
  { id: 'evt-009', type: 'listing_saved', role: 'GUEST', entityId: 'lst-017', meta: '{}', createdAt: '2026-12-12T00:00:00.000Z' },
  { id: 'evt-010', type: 'buyer_share_generated', role: 'GUEST', entityId: 'lst-018', meta: '{}', createdAt: '2026-12-17T23:00:00.000Z' },
  { id: 'evt-011', type: 'lead_submitted', role: 'GUEST', entityId: 'lst-019', meta: '{}', createdAt: '2026-12-16T22:00:00.000Z' },
  { id: 'evt-012', type: 'search_no_result', role: 'GUEST', entityId: '', meta: '{"location_query":"Jatni","result_count":8}', createdAt: '2026-12-15T21:00:00.000Z' },
  { id: 'evt-013', type: 'search_query_submitted', role: 'GUEST', entityId: '', meta: '{"location_query":"Athagarh","result_count":8}', createdAt: '2026-12-14T20:00:00.000Z' },
  { id: 'evt-014', type: 'listing_impression', role: 'GUEST', entityId: 'lst-022', meta: '{}', createdAt: '2026-12-14T06:00:00.000Z' },
  { id: 'evt-015', type: 'listing_card_tapped', role: 'BUYER', entityId: 'lst-023', meta: '{}', createdAt: '2026-12-13T05:00:00.000Z' },
  { id: 'evt-016', type: 'pdp_viewed', role: 'BUYER', entityId: 'lst-024', meta: '{}', createdAt: '2026-12-12T04:00:00.000Z' },
  { id: 'evt-017', type: 'map_boundary_viewed', role: 'GUEST', entityId: 'lst-025', meta: '{}', createdAt: '2026-12-18T03:00:00.000Z' },
  { id: 'evt-018', type: 'trust_content_played', role: 'GUEST', entityId: 'lst-026', meta: '{}', createdAt: '2026-12-17T02:00:00.000Z' },
  { id: 'evt-019', type: 'listing_saved', role: 'BUYER', entityId: 'lst-027', meta: '{}', createdAt: '2026-12-16T01:00:00.000Z' },
  { id: 'evt-020', type: 'buyer_share_generated', role: 'GUEST', entityId: 'lst-028', meta: '{}', createdAt: '2026-12-15T00:00:00.000Z' },
  { id: 'evt-021', type: 'lead_submitted', role: 'GUEST', entityId: 'lst-011', meta: '{}', createdAt: '2026-12-13T23:00:00.000Z' },
  { id: 'evt-022', type: 'search_no_result', role: 'GUEST', entityId: '', meta: '{"location_query":"Bilikere","result_count":3}', createdAt: '2026-12-12T22:00:00.000Z' },
  { id: 'evt-023', type: 'search_query_submitted', role: 'GUEST', entityId: '', meta: '{"location_query":"Nittur","result_count":1}', createdAt: '2026-12-11T21:00:00.000Z' },
  { id: 'evt-024', type: 'listing_impression', role: 'GUEST', entityId: 'lst-014', meta: '{}', createdAt: '2026-12-17T20:00:00.000Z' },
  { id: 'evt-025', type: 'listing_card_tapped', role: 'GUEST', entityId: 'lst-015', meta: '{}', createdAt: '2026-12-17T06:00:00.000Z' },
  { id: 'evt-026', type: 'pdp_viewed', role: 'BUYER', entityId: 'lst-016', meta: '{}', createdAt: '2026-12-16T05:00:00.000Z' },
  { id: 'evt-027', type: 'map_boundary_viewed', role: 'BUYER', entityId: 'lst-017', meta: '{}', createdAt: '2026-12-15T04:00:00.000Z' },
  { id: 'evt-028', type: 'trust_content_played', role: 'GUEST', entityId: 'lst-018', meta: '{}', createdAt: '2026-12-14T03:00:00.000Z' },
  { id: 'evt-029', type: 'listing_saved', role: 'BUYER', entityId: 'lst-019', meta: '{}', createdAt: '2026-12-13T02:00:00.000Z' },
  { id: 'evt-030', type: 'buyer_share_generated', role: 'GUEST', entityId: 'lst-020', meta: '{}', createdAt: '2026-12-12T01:00:00.000Z' },
  { id: 'evt-031', type: 'lead_submitted', role: 'GUEST', entityId: 'lst-021', meta: '{}', createdAt: '2026-12-18T00:00:00.000Z' },
  { id: 'evt-032', type: 'search_no_result', role: 'GUEST', entityId: '', meta: '{"location_query":"Satyabadi","result_count":5}', createdAt: '2026-12-16T23:00:00.000Z' },
  { id: 'evt-033', type: 'search_query_submitted', role: 'BUYER', entityId: '', meta: '{"location_query":"Hullahalli","result_count":0}', createdAt: '2026-12-15T22:00:00.000Z' },
  { id: 'evt-034', type: 'listing_impression', role: 'GUEST', entityId: 'lst-024', meta: '{}', createdAt: '2026-12-14T21:00:00.000Z' },
  { id: 'evt-035', type: 'listing_card_tapped', role: 'BUYER', entityId: 'lst-025', meta: '{}', createdAt: '2026-12-13T20:00:00.000Z' },
  { id: 'evt-036', type: 'pdp_viewed', role: 'GUEST', entityId: 'lst-026', meta: '{}', createdAt: '2026-12-13T06:00:00.000Z' },
  { id: 'evt-037', type: 'map_boundary_viewed', role: 'GUEST', entityId: 'lst-027', meta: '{}', createdAt: '2026-12-12T05:00:00.000Z' },
  { id: 'evt-038', type: 'trust_content_played', role: 'GUEST', entityId: 'lst-028', meta: '{}', createdAt: '2026-12-18T04:00:00.000Z' },
  { id: 'evt-039', type: 'listing_saved', role: 'BUYER', entityId: 'lst-011', meta: '{}', createdAt: '2026-12-17T03:00:00.000Z' },
  { id: 'evt-040', type: 'buyer_share_generated', role: 'GUEST', entityId: 'lst-012', meta: '{}', createdAt: '2026-12-16T02:00:00.000Z' },
  { id: 'evt-041', type: 'lead_submitted', role: 'GUEST', entityId: 'lst-013', meta: '{}', createdAt: '2026-12-15T01:00:00.000Z' },
  { id: 'evt-042', type: 'search_no_result', role: 'GUEST', entityId: '', meta: '{"location_query":"Kaza","result_count":7}', createdAt: '2026-12-14T00:00:00.000Z' },
]

export const entity: Entity<AnalyticsEvent> = {
  name: 'analyticsEvent',
  rows: analyticsEvents,
  spec: analyticsEventSpec,
  rules: [],
  relations: [],
}
