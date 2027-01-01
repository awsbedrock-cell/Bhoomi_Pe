/**
 * AppSetting — the switches and numbers Admins set without a release (one row).
 * Site-only entity: the hub names these settings on its screens (Sign-ups paused, Visit window setting,
 * Site visit settings, Monitoring settings, Broker settings, 12-month number check) but defines no table.
 * TODO(real): engineering decides where these live (config service or table).
 */
import type { BusinessRule, EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type AppSetting = {
  id: string
  signupsOpen: boolean
  reverifyMonths: number
  visitWindowDays: number
  visitUnconfirmedFlagHours: number
  visitNoOutcomeFlagHours: number
  monitoringPlansPerAgent: number
  brokerClaimsPerDay: number
  staffSessionHours: number
  updatedBy: string
  updatedAt: string
}

export const appSettingSpec: EntitySpec = {
  reverifyMonths: { label: 'Months inactive before a number check', type: 'number', required: true, min: 1, max: 36 },
  visitWindowDays: { label: 'How many days ahead a buyer can ask for a visit', type: 'number', required: true, min: 1, max: 60 },
  visitUnconfirmedFlagHours: { label: 'Hours before an unconfirmed visit is flagged', type: 'number', required: true, min: 1, max: 168 },
  visitNoOutcomeFlagHours: { label: 'Hours after a visit before a missing outcome is flagged', type: 'number', required: true, min: 1, max: 168 },
  monitoringPlansPerAgent: { label: 'Monitoring plans one field person can look after', type: 'number', required: true, min: 1, max: 200 },
  brokerClaimsPerDay: { label: 'Broker claims allowed per day', type: 'number', required: true, min: 1, max: 100 },
  staffSessionHours: { label: 'Staff session length (hours)', type: 'number', required: true, min: 1, max: 24 },
  id: { label: 'Id', required: true },
  signupsOpen: { label: 'Signups open' },
  updatedBy: { label: 'Updated by' },
  updatedAt: { label: 'Updated at', type: 'date' },
}

export const appSettingMeta: EntityMeta = {
  key: 'appSetting',
  table: '',
  label: 'Setting',
  labelPlural: 'Settings',
  titleField: 'id',
  spec: appSettingSpec,
  fields: [
    { key: 'signupsOpen', input: 'checkbox' },
    { key: 'reverifyMonths', input: 'number' },
    { key: 'visitWindowDays', input: 'number' },
    { key: 'visitUnconfirmedFlagHours', input: 'number' },
    { key: 'visitNoOutcomeFlagHours', input: 'number' },
    { key: 'monitoringPlansPerAgent', input: 'number' },
    { key: 'brokerClaimsPerDay', input: 'number' },
    { key: 'staffSessionHours', input: 'number' },
    { key: 'updatedBy', input: 'ref', ref: 'employee', locked: true },
    { key: 'updatedAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [
  ],
  prd: ['user-onboarding-and-roles', 'site-visit-coordination', 'remote-monitoring-operations', 'broker-source-attribution'],
  idPrefix: 'set',
}

export const appSettings: AppSetting[] = [
  { id: 'set-001', signupsOpen: true, reverifyMonths: 12, visitWindowDays: 14, visitUnconfirmedFlagHours: 24, visitNoOutcomeFlagHours: 48, monitoringPlansPerAgent: 40, brokerClaimsPerDay: 10, staffSessionHours: 12, updatedBy: 'emp-001', updatedAt: '2026-12-01T05:00:00.000Z' },
]

/** Checked and applied on every save. Rules that need today's date or compare two fields are in appSettingMeta.rules. */
export const appSettingRules: BusinessRule[] = [
  {
    id: 'set-stamp',
    type: 'set',
    entity: 'appSetting',
    description: 'Every setting change is recorded with who and when',
    priority: 10,
    field: 'updatedAt',
    formula: 'ctx.now',
    tests: [
      { input: {  }, ctx: { now: '2026-12-20T04:30:00.000Z' }, expectPatch: { updatedAt: '2026-12-20T04:30:00.000Z' } },
    ],
  },
]

export const entity: Entity<AppSetting> = {
  name: 'appSetting',
  rows: appSettings,
  spec: appSettingSpec,
  rules: appSettingRules,
  relations: [
    { field: 'updatedBy', to: 'employee' },
  ],
}
