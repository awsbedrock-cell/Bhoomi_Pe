/** ServicePackage — the catalog of paid services and their versioned prices (Paid Services, Payments and Refunds: ServicePackage). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'
/** The same list as in data/paidServiceOrder.ts; a test keeps them equal. Copied because an entity file loads on its own. */
const SERVICE_TYPES = ['DOCUMENT_PACKAGE', 'MONITORING_PLAN'] as const

export const PACKAGE_STATUSES = ['DRAFT', 'ACTIVE', 'RETIRED'] as const

export type ServicePackage = {
  id: string
  name: string
  serviceType: (typeof SERVICE_TYPES)[number]
  amountInr: number
  inclusions: string
  version: number
  status: (typeof PACKAGE_STATUSES)[number]
  packageKey: string
  priceMinor: number
  currency: string
  accessPeriodDays: number | null
  onSaleFrom: string
  onSaleTo: string
  createdBy: string
  approvedBy: string
  approvedAt: string
}

export const servicePackageSpec: EntitySpec = {
  name: { label: 'Package name', required: true, min: 3, max: 80 },
  serviceType: { label: 'Service', required: true, enum: SERVICE_TYPES },
  amountInr: { label: 'Price (INR)', required: true, type: 'number', min: 1 },
  inclusions: { label: 'What is included', required: true, min: 10, max: 500 },
  version: { label: 'Version', required: true, type: 'number', min: 1 },
  packageKey: { label: "Package key" },
  priceMinor: { label: "Price minor", type: 'number' },
  currency: { label: "Currency" },
  accessPeriodDays: { label: "Access period days", type: 'number' },
  onSaleFrom: { label: "On sale from" },
  onSaleTo: { label: "On sale to" },
  createdBy: { label: "Created by" },
  approvedBy: { label: "Approved by" },
  approvedAt: { label: "Approved at" },
  id: { label: 'Id', required: true },
  status: { label: 'Status', enum: PACKAGE_STATUSES },
}

export const servicePackageMeta: EntityMeta = {
  key: 'servicePackage',
  table: 'ServicePackage',
  label: 'Service package',
  labelPlural: 'Service packages',
  titleField: 'name',
  statusField: 'status',
  spec: servicePackageSpec,
  fields: [
    { key: 'name', input: 'text' },
    { key: 'serviceType', input: 'select', options: SERVICE_TYPES },
    { key: 'amountInr', input: 'money' },
    { key: 'inclusions', input: 'textarea' },
    { key: 'version', input: 'number' },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'packageKey', input: 'text', locked: true },
    { key: 'priceMinor', input: 'number', locked: true },
    { key: 'currency', input: 'text', locked: true },
    { key: 'accessPeriodDays', input: 'number', locked: true },
    { key: 'onSaleFrom', input: 'datetime', locked: true },
    { key: 'onSaleTo', input: 'datetime', locked: true },
    { key: 'createdBy', input: 'ref', ref: 'account', locked: true },
    { key: 'approvedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'approvedAt', input: 'datetime', locked: true },
  ],
  transitions: [
    { action: 'activate', label: 'Activate', from: ['DRAFT'], to: 'ACTIVE', actors: ['ADMIN'], guards: [{ field: 'createdBy', op: 'neqField', other: '_actorId', message: 'Another person puts it on sale, not the one who wrote it' }], prdRef: 'ServicePackage.status' },
    { action: 'retire', label: 'Retire', from: ['ACTIVE'], to: 'RETIRED', actors: ['ADMIN', 'FINANCE'], tone: 'danger', prdRef: 'ServicePackage.status — orders keep the version bought' },
  ],
  rules: [
    { kind: 'compute', id: 'pkg-price', field: 'priceDisplay', label: 'Price', cases: [], otherwise: { format: 'inr', field: 'amountInr' }, prdRef: 'amount snapshot shown to the buyer' },
  ],
  prd: ['admin-payments-refunds'],
  idPrefix: 'pkg',
}

/** TODO(real): package prices are not set in the PRD — demo amounts until Finance publishes them. */
export const servicePackages: ServicePackage[] = [
  { id: 'pkg-001', name: 'Document access package', serviceType: 'DOCUMENT_PACKAGE', amountInr: 999, inclusions: 'Watermarked access to the requested document for 30 days after approval.', version: 1, status: 'ACTIVE', packageKey: "servicepackage_1", priceMinor: 99900, currency: "INR", accessPeriodDays: 30, onSaleFrom: "2026-11-01T00:00:00.000Z", onSaleTo: "", createdBy: "acc-001", approvedBy: "acc-001", approvedAt: "2026-11-28T05:30:00.000Z" },
  { id: 'pkg-002', name: 'Standard field monitoring (1 year)', serviceType: 'MONITORING_PLAN', amountInr: 4800, inclusions: 'Quarterly geo-tagged field visits with an admin-reviewed report after each visit.', version: 1, status: 'ACTIVE', packageKey: "servicepackage_2", priceMinor: 480000, currency: "INR", accessPeriodDays: 365, onSaleFrom: "2026-11-01T00:00:00.000Z", onSaleTo: "", createdBy: "acc-002", approvedBy: "acc-002", approvedAt: "2026-12-04T09:15:00.000Z" },
]

export const entity: Entity<ServicePackage> = {
  name: 'servicePackage',
  rows: servicePackages,
  spec: servicePackageSpec,
  rules: [],
  relations: [
    { field: 'createdBy', to: 'account' },
    { field: 'approvedBy', to: 'account' },
  ],
}
