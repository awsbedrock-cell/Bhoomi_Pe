/** BuyerRequirement — one structured requirement per lead, captured by support (CRM — Lead Capture, Qualification & Matching BR-001). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const LAND_PURPOSES = ['RESIDENTIAL', 'AGRICULTURAL', 'COMMERCIAL', 'INVESTMENT'] as const
export const TIMELINES = ['IMMEDIATE', 'THREE_MONTHS', 'SIX_MONTHS', 'ONE_YEAR', 'FLEXIBLE'] as const
export const FAMILY_DECISION = ['SOLO', 'FAMILY_INVOLVED', 'ADVISOR_INVOLVED'] as const

export type BuyerRequirement = {
  id: string
  leadId: string
  preferredDistrict: string
  preferredTaluk: string
  additionalDistricts: string[]
  budgetMin: number | null
  budgetMax: number | null
  landPurpose: (typeof LAND_PURPOSES)[number] | ''
  landSizeMinAcres: number | null
  landSizeMaxAcres: number | null
  timeline: (typeof TIMELINES)[number] | ''
  familyDecisionStatus: (typeof FAMILY_DECISION)[number] | ''
  financingNeeded: 'YES' | 'NO' | 'NOT_SURE' | ''
  matchedListingIds: string[]
}

export const buyerRequirementSpec: EntitySpec = {
  leadId: { label: 'Lead', required: true },
  budgetMin: { label: 'Budget min (INR)', type: 'number', min: 0 },
  budgetMax: { label: 'Budget max (INR)', type: 'number', min: 0 },
  landSizeMinAcres: { label: 'Size min (acres)', type: 'number', min: 0 },
  landSizeMaxAcres: { label: 'Size max (acres)', type: 'number', min: 0 },
  landPurpose: { label: 'Purpose', enum: LAND_PURPOSES },
  timeline: { label: 'Timeline', enum: TIMELINES },
  familyDecisionStatus: { label: 'Decision maker', enum: FAMILY_DECISION },
  financingNeeded: { label: 'Financing needed', enum: ['YES', 'NO', 'NOT_SURE'] },
  id: { label: 'Id', required: true },
  preferredDistrict: { label: 'Preferred district' },
  preferredTaluk: { label: 'Preferred taluk' },
  additionalDistricts: { label: 'Additional districts' },
  matchedListingIds: { label: 'Matched listing ids' },
}

export const buyerRequirementMeta: EntityMeta = {
  key: 'buyerRequirement',
  table: 'BuyerRequirement',
  label: 'Buyer requirement',
  labelPlural: 'Buyer requirements',
  titleField: 'leadId',
  spec: buyerRequirementSpec,
  fields: [
    { key: 'leadId', input: 'ref', ref: 'buyerLead' },
    { key: 'preferredDistrict', input: 'ref', ref: 'geography', refFilter: { type: 'DISTRICT' } },
    { key: 'preferredTaluk', input: 'ref', ref: 'geography', refFilter: { type: 'TALUKA' } },
    { key: 'additionalDistricts', input: 'multiselect', ref: 'geography', refFilter: { type: 'DISTRICT' } },
    { key: 'budgetMin', input: 'money' },
    { key: 'budgetMax', input: 'money' },
    { key: 'landPurpose', input: 'select', options: LAND_PURPOSES },
    { key: 'landSizeMinAcres', input: 'number' },
    { key: 'landSizeMaxAcres', input: 'number' },
    { key: 'timeline', input: 'select', options: TIMELINES },
    { key: 'familyDecisionStatus', input: 'select', options: FAMILY_DECISION },
    { key: 'financingNeeded', input: 'select', options: ['YES', 'NO', 'NOT_SURE'] },
    { key: 'matchedListingIds', input: 'multiselect', ref: 'listing', refFilter: { status: 'VERIFIED' } },
  ],
  transitions: [],
  rules: [
    { kind: 'guard', id: 'req-budget-range', require: [{ field: 'budgetMax', op: 'gteField', other: 'budgetMin' }], message: 'Budget max must be at least budget min', prdRef: 'BuyerRequirement budget range' },
    { kind: 'guard', id: 'req-size-range', require: [{ field: 'landSizeMaxAcres', op: 'gteField', other: 'landSizeMinAcres' }], message: 'Size max must be at least size min', prdRef: 'BuyerRequirement size range' },
  ],
  prd: ['admin-crm-lead'],
  idPrefix: 'req',
}

export const buyerRequirements: BuyerRequirement[] = [
  { id: 'req-001', leadId: 'led-001', preferredDistrict: 'geo-khordha', preferredTaluk: 'geo-jatni', additionalDistricts: ['geo-cuttack'], budgetMin: 3500000, budgetMax: 5000000, landPurpose: 'AGRICULTURAL', landSizeMinAcres: 2, landSizeMaxAcres: 4, timeline: 'THREE_MONTHS', familyDecisionStatus: 'FAMILY_INVOLVED', financingNeeded: 'NOT_SURE', matchedListingIds: ['lst-001'] },
  { id: 'req-002', leadId: 'led-002', preferredDistrict: 'geo-khordha', preferredTaluk: 'geo-bhubaneswar', additionalDistricts: [], budgetMin: 6000000, budgetMax: 9000000, landPurpose: 'RESIDENTIAL', landSizeMinAcres: 0.3, landSizeMaxAcres: 0.6, timeline: 'IMMEDIATE', familyDecisionStatus: 'SOLO', financingNeeded: 'YES', matchedListingIds: ['lst-002'] },
]

export const entity: Entity<BuyerRequirement> = {
  name: 'buyerRequirement',
  rows: buyerRequirements,
  spec: buyerRequirementSpec,
  rules: [],
  relations: [
    { field: 'leadId', to: 'buyerLead' },
    { field: 'preferredDistrict', to: 'geography' },
    { field: 'preferredTaluk', to: 'geography' },
    { field: 'additionalDistricts', to: 'geography' },
    { field: 'matchedListingIds', to: 'listing' },
  ],
}
