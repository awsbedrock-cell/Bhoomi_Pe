/** RoutingSetting — Admin-set parameters for broker lead routing (Broker Lead Routing PD-003, PD-005, PD-006, US-003). One row. */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type RoutingSetting = {
  id: string
  responseHours: number
  dayStartHour: number
  dayEndHour: number
  weightResponse: number
  weightClosure: number
  weightRating: number
  neutralResponseHours: number
  neutralClosurePercent: number
  neutralRating: number
  updatedBy: string
}

const hour = (label: string) => ({ label, required: true, type: 'number' as const, min: 0, max: 23 })
const weight = (label: string) => ({ label, required: true, type: 'number' as const, min: 0, max: 1 })

export const routingSettingSpec: EntitySpec = {
  responseHours: { label: 'Working hours to respond', required: true, type: 'number', min: 1, max: 24 },
  dayStartHour: hour('Working day starts (hour)'),
  dayEndHour: hour('Working day ends (hour)'),
  weightResponse: weight('Weight: response time'),
  weightClosure: weight('Weight: closure rate'),
  weightRating: weight('Weight: rating'),
  neutralResponseHours: { label: 'New broker: response hours', required: true, type: 'number', min: 1, max: 48 },
  neutralClosurePercent: { label: 'New broker: closure %', required: true, type: 'number', min: 0, max: 100 },
  neutralRating: { label: 'New broker: rating', required: true, type: 'number', min: 0, max: 5 },
  id: { label: 'Id', required: true },
  updatedBy: { label: 'Updated by' },
}

export const routingSettingMeta: EntityMeta = {
  key: 'routingSetting',
  table: '',
  label: 'Routing settings',
  labelPlural: 'Routing settings',
  titleField: 'id',
  spec: routingSettingSpec,
  fields: [
    { key: 'responseHours', input: 'number' },
    { key: 'dayStartHour', input: 'number' },
    { key: 'dayEndHour', input: 'number' },
    { key: 'weightResponse', input: 'number' },
    { key: 'weightClosure', input: 'number' },
    { key: 'weightRating', input: 'number' },
    { key: 'neutralResponseHours', input: 'number' },
    { key: 'neutralClosurePercent', input: 'number' },
    { key: 'neutralRating', input: 'number' },
    { key: 'updatedBy', input: 'text', locked: true },
  ],
  transitions: [],
  rules: [
    { kind: 'guard', id: 'rs-day', require: [{ field: 'dayEndHour', op: 'gteField', other: 'dayStartHour' }], message: 'The working day must end after it starts', prdRef: 'Lead Routing PD-005' },
  ],
  prd: ['broker-lead-routing'],
  idPrefix: 'rts',
}

export const routingSettings: RoutingSetting[] = [
  { id: 'rts-001', responseHours: 2, dayStartHour: 8, dayEndHour: 21, weightResponse: 0.4, weightClosure: 0.4, weightRating: 0.2, neutralResponseHours: 4, neutralClosurePercent: 20, neutralRating: 3, updatedBy: 'emp-001' },
]

export const entity: Entity<RoutingSetting> = {
  name: 'routingSetting',
  rows: routingSettings,
  spec: routingSettingSpec,
  rules: [],
  relations: [],
}
