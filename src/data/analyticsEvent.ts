/** AnalyticsEvent — product tracking (search, impressions, PDP, map, playback, shares, dashboard opens); never blocks the user. */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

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
}

export const analyticsEventMeta: EntityMeta = {
  key: 'analyticsEvent',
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
]
