/**
 * EncroachmentAlert — A suspected encroachment.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Post-Purchase Monitoring Reports, Remote Monitoring Operations).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const ENCROACHMENT_ALERT_REVIEW_STATUSES = ['PENDING', 'SUSPECTED', 'CONFIRMED', 'DISMISSED'] as const

export type EncroachmentAlert = {
  id: string
  listingId: string
  reviewStatus: (typeof ENCROACHMENT_ALERT_REVIEW_STATUSES)[number]
  createdAt: string
  subscriptionId: string
  sourceReportId: string
  urgent: boolean
  siteCheckReportId: string
  reviewNote: string
  reviewedBy: string
  confirmedBy: string
  confirmedAt: string
}

export const encroachmentAlertSpec: EntitySpec = {
  listingId: { label: "Listing", required: true },
  reviewStatus: { label: "Review status", required: true, enum: ENCROACHMENT_ALERT_REVIEW_STATUSES },
  createdAt: { label: "Created at", required: true },
  subscriptionId: { label: "Subscription", required: true },
  sourceReportId: { label: "Source report" },
  urgent: { label: "Urgent" },
  siteCheckReportId: { label: "Site check report" },
  reviewNote: { label: "Review note" },
  reviewedBy: { label: "Reviewed by" },
  confirmedBy: { label: "Confirmed by" },
  confirmedAt: { label: "Confirmed at" },
  id: { label: 'Id', required: true },
}

export const encroachmentAlertMeta: EntityMeta = {
  key: 'encroachmentAlert',
  table: 'EncroachmentAlert',
  label: "Encroachment alert",
  labelPlural: "Encroachment alerts",
  titleField: 'id',
  spec: encroachmentAlertSpec,
  fields: [
    { key: 'listingId', input: 'ref', ref: 'listing' },
    { key: 'reviewStatus', input: 'select', options: ENCROACHMENT_ALERT_REVIEW_STATUSES },
    { key: 'createdAt', input: 'datetime', locked: true },
    { key: 'subscriptionId', input: 'ref', ref: 'monitoringSubscription' },
    { key: 'sourceReportId', input: 'ref', ref: 'fieldReport' },
    { key: 'urgent', input: 'checkbox' },
    { key: 'siteCheckReportId', input: 'ref', ref: 'fieldReport' },
    { key: 'reviewNote', input: 'textarea', staffOnly: true },
    { key: 'reviewedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'confirmedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'confirmedAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['post-purchase-monitoring-reports', 'remote-monitoring-operations'],
  idPrefix: 'ean',
}

export const encroachmentAlerts: EncroachmentAlert[] = [
  { id: "ean-001", listingId: "lst-001", reviewStatus: "PENDING", createdAt: "2026-11-28T05:30:00.000Z", subscriptionId: "mon-001", sourceReportId: "frp-001", urgent: false, siteCheckReportId: "frp-001", reviewNote: "Called the buyer; will visit on Saturday.", reviewedBy: "acc-001", confirmedBy: "acc-001", confirmedAt: "2026-11-28T05:30:00.000Z" },
  { id: "ean-002", listingId: "lst-002", reviewStatus: "SUSPECTED", createdAt: "2026-12-04T09:15:00.000Z", subscriptionId: "mon-002", sourceReportId: "frp-002", urgent: false, siteCheckReportId: "frp-002", reviewNote: "Owner confirmed boundary stones on the north side.", reviewedBy: "acc-002", confirmedBy: "acc-002", confirmedAt: "2026-12-04T09:15:00.000Z" },
  { id: "ean-003", listingId: "lst-003", reviewStatus: "CONFIRMED", createdAt: "2026-12-11T11:40:00.000Z", subscriptionId: "mon-003", sourceReportId: "frp-003", urgent: false, siteCheckReportId: "frp-003", reviewNote: "Waiting for the clear scan from the seller.", reviewedBy: "acc-003", confirmedBy: "acc-003", confirmedAt: "" },
]

export const entity: Entity<EncroachmentAlert> = {
  name: 'encroachmentAlert',
  rows: encroachmentAlerts,
  spec: encroachmentAlertSpec,
  rules: [],
  relations: [
    { field: 'listingId', to: 'listing' },
    { field: 'subscriptionId', to: 'monitoringSubscription' },
    { field: 'sourceReportId', to: 'fieldReport' },
    { field: 'siteCheckReportId', to: 'fieldReport' },
    { field: 'reviewedBy', to: 'account' },
    { field: 'confirmedBy', to: 'account' },
  ],
}
