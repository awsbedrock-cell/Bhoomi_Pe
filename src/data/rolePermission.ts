/**
 * RolePermission — Permissions in each role.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Access Control and Audit).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

export type RolePermission = {
  roleId: string
  permissionId: string
  matrixVersion: string
}

export const rolePermissionSpec: EntitySpec = {
  roleId: { label: "Role", required: true },
  permissionId: { label: "Permission", required: true },
  matrixVersion: { label: "Matrix version", required: true },
}

export const rolePermissionMeta: EntityMeta = {
  key: 'rolePermission',
  table: 'RolePermission',
  label: "Role permission",
  labelPlural: "Role permissions",
  titleField: 'id',
  spec: rolePermissionSpec,
  fields: [
    { key: 'roleId', input: 'ref', ref: 'role' },
    { key: 'permissionId', input: 'ref', ref: 'permission' },
    { key: 'matrixVersion', input: 'text' },
  ],
  transitions: [],
  rules: [],
  prd: ['access-control-and-audit'],
  idPrefix: 'rpo',
}

export const rolePermissions: RolePermission[] = [
  { roleId: "rol-guest", permissionId: "per2-001", matrixVersion: "v1" },
  { roleId: "rol-buyer", permissionId: "per2-002", matrixVersion: "v1" },
  { roleId: "rol-seller", permissionId: "per2-003", matrixVersion: "v1" },
]
