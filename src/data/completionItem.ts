/** CompletionItem — what counts towards a listing's completion score and how much; Admin sets these (Land Listing Submission PD-006, PD-007). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'

/** `key` is a document type, or one of these listing facts. */
export const COMPLETION_FACTS = ['location', 'plotRefs', 'price'] as const

export type CompletionItem = {
  id: string
  key: string
  label: string
  points: number
  active: boolean
}

export const completionItemSpec: EntitySpec = {
  key: { label: 'Counts', required: true, min: 2, max: 40 },
  label: { label: 'Shown to the seller as', required: true, min: 3, max: 80 },
  points: { label: 'Points', required: true, type: 'number', min: 0, max: 100 },
}

export const completionItemMeta: EntityMeta = {
  key: 'completionItem',
  table: '',
  label: 'Completion score item',
  labelPlural: 'Completion score items',
  titleField: 'label',
  spec: completionItemSpec,
  fields: [
    { key: 'key', input: 'text', locked: true },
    { key: 'label', input: 'text' },
    { key: 'points', input: 'number' },
    { key: 'active', input: 'checkbox' },
  ],
  transitions: [],
  rules: [
    { kind: 'guard', id: 'ci-ror-counts', when: [{ field: 'key', op: 'eq', value: 'ROR' }], require: [{ field: 'points', op: 'gt', value: 0 }], message: 'The ROR is required to go live, so it must carry points (PD-006)', prdRef: 'Land Listing Submission PD-006' },
  ],
  prd: ['seller-listing-submission', 'buyer-pdp'],
  idPrefix: 'ci',
}

/** Buyer-facing label bands for the score (Property Page PD-005). */
export const COMPLETION_BANDS = [
  { min: 80, label: 'Highly complete' },
  { min: 50, label: 'Mostly complete' },
  { min: 0, label: 'Basic details' },
] as const

export const completionItems: CompletionItem[] = [
  { id: 'ci-001', key: 'location', label: 'Location or map pin', points: 15, active: true },
  { id: 'ci-002', key: 'plotRefs', label: 'Revenue plot / khata number', points: 10, active: true },
  { id: 'ci-003', key: 'price', label: 'Asking price', points: 5, active: true },
  { id: 'ci-004', key: 'ROR', label: 'ROR (required to go live)', points: 25, active: true },
  { id: 'ci-005', key: 'ENCUMBRANCE_CERTIFICATE', label: 'Encumbrance certificate (EC)', points: 15, active: true },
  { id: 'ci-006', key: 'TITLE_DEED', label: 'Title deed', points: 6, active: true },
  { id: 'ci-007', key: 'SURVEY_SKETCH', label: 'Survey sketch', points: 6, active: true },
  { id: 'ci-008', key: 'MUTATION_RECORD', label: 'Mutation record', points: 6, active: true },
  { id: 'ci-009', key: 'KHATA', label: 'Khata', points: 6, active: true },
  { id: 'ci-010', key: 'PATTA', label: 'Patta', points: 6, active: true },
]
