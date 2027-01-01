/**
 * FieldReportPhoto — Photos in a field report.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Post-Purchase Monitoring Reports, Remote Monitoring Operations).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type FieldReportPhoto = {
  id: string
  reportId: string
  gcsPath: string
  geoLat: number | null
  geoLng: number | null
  geoAccuracyM: number | null
  capturedAt: string
  sha256: string
  sizeBytes: number
  contentType: string
  duplicateOfPhotoId: string
  retentionUntil: string
  purgedAt: string
}

export const fieldReportPhotoSpec: EntitySpec = {
  reportId: { label: "Report", required: true },
  gcsPath: { label: "Gcs path", required: true },
  geoLat: { label: "Geo lat", type: 'number' },
  geoLng: { label: "Geo lng", type: 'number' },
  geoAccuracyM: { label: "Geo accuracy m", type: 'number' },
  capturedAt: { label: "Captured at", required: true },
  sha256: { label: "Sha256", required: true },
  sizeBytes: { label: "Size bytes", required: true, type: 'number' },
  contentType: { label: "Content type", required: true },
  duplicateOfPhotoId: { label: "Duplicate of photo" },
  retentionUntil: { label: "Retention until", required: true },
  purgedAt: { label: "Purged at" },
  id: { label: 'Id', required: true },
}

export const fieldReportPhotoMeta: EntityMeta = {
  key: 'fieldReportPhoto',
  table: 'FieldReportPhoto',
  label: "Field report photo",
  labelPlural: "Field report photos",
  titleField: 'id',
  spec: fieldReportPhotoSpec,
  fields: [
    { key: 'reportId', input: 'ref', ref: 'fieldReport' },
    { key: 'gcsPath', input: 'text', locked: true },
    { key: 'geoLat', input: 'number' },
    { key: 'geoLng', input: 'number' },
    { key: 'geoAccuracyM', input: 'number' },
    { key: 'capturedAt', input: 'datetime', locked: true },
    { key: 'sha256', input: 'text' },
    { key: 'sizeBytes', input: 'number' },
    { key: 'contentType', input: 'text' },
    { key: 'duplicateOfPhotoId', input: 'ref', ref: 'fieldReportPhoto' },
    { key: 'retentionUntil', input: 'date' },
    { key: 'purgedAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['post-purchase-monitoring-reports', 'remote-monitoring-operations'],
  idPrefix: 'frp2',
}

export const fieldReportPhotos: FieldReportPhoto[] = [
  { id: "frp2-001", reportId: "frp-001", gcsPath: "gs://bhoomipe-private/fieldreportphoto/frp2-001.pdf", geoLat: 20.17, geoLng: 85.71, geoAccuracyM: 0.82, capturedAt: "2026-11-28T05:30:00.000Z", sha256: "Field report photo sha256 1", sizeBytes: 1, contentType: "Field report photo content type 1", duplicateOfPhotoId: "frp2-001", retentionUntil: "2026-11-28", purgedAt: "2026-11-28T05:30:00.000Z" },
  { id: "frp2-002", reportId: "frp-002", gcsPath: "gs://bhoomipe-private/fieldreportphoto/frp2-002.pdf", geoLat: 12.18, geoLng: 76.65, geoAccuracyM: 0.64, capturedAt: "2026-12-04T09:15:00.000Z", sha256: "Field report photo sha256 2", sizeBytes: 2, contentType: "Field report photo content type 2", duplicateOfPhotoId: "frp2-002", retentionUntil: "2026-12-04", purgedAt: "2026-12-04T09:15:00.000Z" },
  { id: "frp2-003", reportId: "frp-003", gcsPath: "gs://bhoomipe-private/fieldreportphoto/frp2-003.pdf", geoLat: 16.31, geoLng: 80.44, geoAccuracyM: 0.91, capturedAt: "2026-12-11T11:40:00.000Z", sha256: "Field report photo sha256 3", sizeBytes: 0, contentType: "Field report photo content type 3", duplicateOfPhotoId: "frp2-003", retentionUntil: "2026-12-11", purgedAt: "" },
]

export const entity: Entity<FieldReportPhoto> = {
  name: 'fieldReportPhoto',
  rows: fieldReportPhotos,
  spec: fieldReportPhotoSpec,
  rules: [],
  relations: [
    { field: 'reportId', to: 'fieldReport' },
    { field: 'duplicateOfPhotoId', to: 'fieldReportPhoto' },
  ],
}
