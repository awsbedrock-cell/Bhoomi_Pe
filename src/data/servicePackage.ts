/** ServicePackage — the catalog of paid services and their versioned prices (Paid Services, Payments and Refunds: ServicePackage). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import { SERVICE_TYPES } from './paidServiceOrder'

export const PACKAGE_STATUSES = ['DRAFT', 'ACTIVE', 'RETIRED'] as const

export type ServicePackage = {
  id: string
  name: string
  serviceType: (typeof SERVICE_TYPES)[number]
  amountInr: number
  inclusions: string
  version: number
  status: (typeof PACKAGE_STATUSES)[number]
}

export const servicePackageSpec: EntitySpec = {
  name: { label: 'Package name', required: true, min: 3, max: 80 },
  serviceType: { label: 'Service', required: true, enum: SERVICE_TYPES },
  amountInr: { label: 'Price (INR)', required: true, type: 'number', min: 1 },
  inclusions: { label: 'What is included', required: true, min: 10, max: 500 },
  version: { label: 'Version', required: true, type: 'number', min: 1 },
}

export const servicePackageMeta: EntityMeta = {
  key: 'servicePackage',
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
  ],
  transitions: [
    { action: 'activate', label: 'Activate', from: ['DRAFT'], to: 'ACTIVE', actors: ['ADMIN', 'FINANCE'], prdRef: 'ServicePackage.status' },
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
  { id: 'pkg-001', name: 'Document access package', serviceType: 'DOCUMENT_PACKAGE', amountInr: 999, inclusions: 'Watermarked access to the requested document for 30 days after approval.', version: 1, status: 'ACTIVE' },
  { id: 'pkg-002', name: 'Standard field monitoring (1 year)', serviceType: 'MONITORING_PLAN', amountInr: 4800, inclusions: 'Quarterly geo-tagged field visits with an admin-reviewed report after each visit.', version: 1, status: 'ACTIVE' },
]
