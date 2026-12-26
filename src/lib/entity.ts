/**
 * lib/entity.ts — the shape every entity mockup in src/data/ follows.
 * One file per entity: typed model + rows + `spec` (validations) + `meta` (fields, transitions, rules).
 * This contract is what the platform importer derives entities from 1:1.
 */
import type { EntitySpec } from './validation'
import type { EntityRule, Transition } from './rules'

export type FieldInput =
  | 'text' | 'textarea' | 'number' | 'money' | 'select' | 'multiselect'
  | 'checkbox' | 'date' | 'datetime' | 'ref' | 'phone' | 'email' | 'readonly'

export interface FieldMeta {
  key: string
  input: FieldInput
  options?: readonly string[]
  /** For `ref` inputs: the entity key the value points at. */
  ref?: string
  /** Only offer referenced records whose fields equal these values (e.g. { type: 'DISTRICT' }). */
  refFilter?: Readonly<Record<string, unknown>>
  /** Shown in staff views only — never on buyer, seller or broker screens (PRD "staff only" fields). */
  staffOnly?: boolean
  /** Not editable through the generic form (server-set or transition-only). */
  locked?: boolean
}

export interface EntityMeta {
  key: string
  /**
   * The table this entity becomes downstream, as named in the BhoomiPe project hub (Tables and fields).
   * Empty for site-only entities the hub does not define (demo personas, roadmap, analytics, notifications…).
   */
  table: string
  label: string
  labelPlural: string
  /** Field used as the record's display title. */
  titleField: string
  /** Lifecycle field driven by `transitions` (omit for entities without a state machine). */
  statusField?: string
  spec: EntitySpec
  fields: readonly FieldMeta[]
  transitions: readonly Transition[]
  rules: readonly EntityRule[]
  /** Source PRD(s) this entity was derived from. */
  prd: readonly string[]
  /** Prefix for ids created in the browser. */
  idPrefix: string
  /** Editing any of `fields` while the record is in one of `from` sends it back to `to` for review (e.g. Trust Content BR-004). */
  reviewOnEdit?: { fields: readonly string[]; from: readonly string[]; to: string }
}

export interface EntityRecord {
  id: string
  [field: string]: unknown
}
