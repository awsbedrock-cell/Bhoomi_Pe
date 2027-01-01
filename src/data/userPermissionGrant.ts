/**
 * UserPermissionGrant — An extra permission for a person.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Access Control and Audit).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const USER_PERMISSION_GRANT_EFFECTS = ['ALLOW', 'DENY'] as const

export type UserPermissionGrant = {
  id: string
  userId: string
  permissionId: string
  effect: (typeof USER_PERMISSION_GRANT_EFFECTS)[number]
  grantedBy: string
  approvedBy: string
  changeRequestId: string
  reason: string
  grantedAt: string
  expiresAt: string
  revokedAt: string
  revokedBy: string
}

export const userPermissionGrantSpec: EntitySpec = {
  userId: { label: "User", required: true },
  permissionId: { label: "Permission", required: true },
  effect: { label: "Effect", required: true, enum: USER_PERMISSION_GRANT_EFFECTS },
  grantedBy: { label: "Granted by", required: true },
  approvedBy: { label: "Approved by" },
  changeRequestId: { label: "Change request" },
  reason: { label: "Reason", required: true },
  grantedAt: { label: "Granted at", required: true },
  expiresAt: { label: "Expires at" },
  revokedAt: { label: "Revoked at" },
  revokedBy: { label: "Revoked by" },
  id: { label: 'Id', required: true },
}

export const userPermissionGrantMeta: EntityMeta = {
  key: 'userPermissionGrant',
  table: 'UserPermissionGrant',
  label: "User permission grant",
  labelPlural: "User permission grants",
  titleField: 'id',
  spec: userPermissionGrantSpec,
  fields: [
    { key: 'userId', input: 'ref', ref: 'account' },
    { key: 'permissionId', input: 'ref', ref: 'permission' },
    { key: 'effect', input: 'select', options: USER_PERMISSION_GRANT_EFFECTS },
    { key: 'grantedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'approvedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'changeRequestId', input: 'ref', ref: 'permissionChangeRequest' },
    { key: 'reason', input: 'textarea' },
    { key: 'grantedAt', input: 'datetime', locked: true },
    { key: 'expiresAt', input: 'datetime', locked: true },
    { key: 'revokedAt', input: 'datetime', locked: true },
    { key: 'revokedBy', input: 'ref', ref: 'account', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['access-control-and-audit'],
  idPrefix: 'upg',
}

export const userPermissionGrants: UserPermissionGrant[] = [
  { id: "upg-001", userId: "acc-001", permissionId: "per2-001", effect: "ALLOW", grantedBy: "acc-001", approvedBy: "acc-001", changeRequestId: "pcr-001", reason: "Checked against the ROR and seller documents.", grantedAt: "2026-11-28T05:30:00.000Z", expiresAt: "2026-11-28T05:30:00.000Z", revokedAt: "2026-11-28T05:30:00.000Z", revokedBy: "acc-001" },
  { id: "upg-002", userId: "acc-002", permissionId: "per2-002", effect: "DENY", grantedBy: "acc-002", approvedBy: "acc-002", changeRequestId: "pcr-001", reason: "Duplicate of an earlier entry; merged.", grantedAt: "2026-12-04T09:15:00.000Z", expiresAt: "2026-12-04T09:15:00.000Z", revokedAt: "2026-12-04T09:15:00.000Z", revokedBy: "acc-002" },
  { id: "upg-003", userId: "acc-003", permissionId: "per2-003", effect: "ALLOW", grantedBy: "acc-003", approvedBy: "acc-003", changeRequestId: "pcr-001", reason: "Customer asked by phone; recorded by support.", grantedAt: "2026-12-11T11:40:00.000Z", expiresAt: "", revokedAt: "", revokedBy: "acc-003" },
]

export const entity: Entity<UserPermissionGrant> = {
  name: 'userPermissionGrant',
  rows: userPermissionGrants,
  spec: userPermissionGrantSpec,
  rules: [],
  relations: [
    { field: 'userId', to: 'account' },
    { field: 'permissionId', to: 'permission' },
    { field: 'grantedBy', to: 'account' },
    { field: 'approvedBy', to: 'account' },
    { field: 'changeRequestId', to: 'permissionChangeRequest' },
    { field: 'revokedBy', to: 'account' },
  ],
}
