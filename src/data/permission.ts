/**
 * Permission — One thing a person may do.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Access Control and Audit).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const PERMISSION_SENSITIVITYS = ['SENSITIVE', 'STANDARD'] as const
export const PERMISSION_SCOPE_POLICYS = ['NONE', 'OWNER', 'ASSIGNED', 'SELF'] as const

export type Permission = {
  id: string
  permissionKey: string
  module: string
  description: string
  sensitivity: (typeof PERMISSION_SENSITIVITYS)[number]
  adminLevel: boolean
  scopePolicy: (typeof PERMISSION_SCOPE_POLICYS)[number]
}

export const permissionSpec: EntitySpec = {
  permissionKey: { label: "Permission key", required: true },
  module: { label: "Module", required: true },
  description: { label: "Description", required: true },
  sensitivity: { label: "Sensitivity", required: true, enum: PERMISSION_SENSITIVITYS },
  adminLevel: { label: "Admin level" },
  scopePolicy: { label: "Scope policy", required: true, enum: PERMISSION_SCOPE_POLICYS },
  id: { label: 'Id', required: true },
}

export const permissionMeta: EntityMeta = {
  key: 'permission',
  table: 'Permission',
  label: "Permission",
  labelPlural: "Permissions",
  titleField: 'id',
  spec: permissionSpec,
  fields: [
    { key: 'permissionKey', input: 'text' },
    { key: 'module', input: 'text' },
    { key: 'description', input: 'textarea' },
    { key: 'sensitivity', input: 'select', options: PERMISSION_SENSITIVITYS },
    { key: 'adminLevel', input: 'checkbox' },
    { key: 'scopePolicy', input: 'select', options: PERMISSION_SCOPE_POLICYS },
  ],
  transitions: [],
  rules: [],
  prd: ['access-control-and-audit'],
  idPrefix: 'per2',
}

export const permissions: Permission[] = [
  { id: "per2-001", permissionKey: "permission_1", module: "Permission module 1", description: "Boundary stone missing near the road side.", sensitivity: "SENSITIVE", adminLevel: false, scopePolicy: "NONE" },
  { id: "per2-002", permissionKey: "permission_2", module: "Permission module 2", description: "Buyer reported the plot size differs from the ROR.", sensitivity: "STANDARD", adminLevel: false, scopePolicy: "OWNER" },
  { id: "per2-003", permissionKey: "permission_3", module: "Permission module 3", description: "Partner asked for documents outside the agreed list.", sensitivity: "SENSITIVE", adminLevel: false, scopePolicy: "ASSIGNED" },
]

export const entity: Entity<Permission> = {
  name: 'permission',
  rows: permissions,
  spec: permissionSpec,
  rules: [],
  relations: [],
}
