/** KnowledgeArticle — approved company literature, policy and run books linked to complaints (Complaint Management FR-008, BR-005). */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const ARTICLE_CATEGORIES = ['POLICY', 'LITERATURE', 'REFUND_POLICY', 'RUN_BOOK', 'OTHER'] as const
export const ARTICLE_STATUSES = ['DRAFT', 'APPROVED', 'RETIRED'] as const

export type KnowledgeArticle = {
  id: string
  title: string
  category: (typeof ARTICLE_CATEGORIES)[number]
  body: string
  linkedComplaintIds: string[]
  status: (typeof ARTICLE_STATUSES)[number]
  draftedBy: string
  approvedBy: string
  articleKey: string
  version: number
  attachmentPath: string
  approvedAt: string
}

export const knowledgeArticleSpec: EntitySpec = {
  title: { label: 'Title', required: true, min: 4, max: 120 },
  category: { label: 'Category', required: true, enum: ARTICLE_CATEGORIES },
  body: { label: 'Content', required: true, min: 20, max: 8000 },
  articleKey: { label: "Article key" },
  version: { label: "Version", type: 'number' },
  attachmentPath: { label: "Attachment path" },
  approvedAt: { label: "Approved at" },
  id: { label: 'Id', required: true },
  linkedComplaintIds: { label: 'Linked complaint ids' },
  status: { label: 'Status', enum: ARTICLE_STATUSES },
  draftedBy: { label: 'Drafted by' },
  approvedBy: { label: 'Approved by' },
}

export const knowledgeArticleMeta: EntityMeta = {
  key: 'knowledgeArticle',
  table: 'KnowledgeArticle',
  label: 'Knowledge article',
  labelPlural: 'Knowledge base',
  titleField: 'title',
  statusField: 'status',
  spec: knowledgeArticleSpec,
  fields: [
    { key: 'title', input: 'text' },
    { key: 'category', input: 'select', options: ARTICLE_CATEGORIES },
    { key: 'body', input: 'textarea' },
    { key: 'linkedComplaintIds', input: 'multiselect', ref: 'complaint' },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'draftedBy', input: 'ref', ref: 'employee', locked: true },
    { key: 'approvedBy', input: 'ref', ref: 'employee', locked: true },
    { key: 'articleKey', input: 'text', locked: true },
    { key: 'version', input: 'number', locked: true },
    { key: 'attachmentPath', input: 'text', locked: true },
    { key: 'approvedAt', input: 'datetime', locked: true },
  ],
  transitions: [
    { action: 'approve', label: 'Approve', from: ['DRAFT'], to: 'APPROVED', actors: ['LEGAL_RISK', 'ADMIN'], inputs: ['approvedBy'], guards: [{ field: 'approvedBy', op: 'truthy', message: 'Record the approver' }, { field: 'approvedBy', op: 'neqField', other: 'draftedBy', message: 'The approver must be different from the author' }], prdRef: 'KnowledgeArticle.approved_by ≠ drafted_by' },
    { action: 'retire', label: 'Retire', from: ['APPROVED'], to: 'RETIRED', actors: ['LEGAL_RISK', 'ADMIN'], tone: 'danger', prdRef: 'KnowledgeArticle.status' },
  ],
  rules: [],
  prd: ['admin-complaints'],
  idPrefix: 'kb',
}

export const knowledgeArticles: KnowledgeArticle[] = [
  { id: 'kb-001', title: 'Refund policy for paid services', category: 'REFUND_POLICY', body: 'A duplicate payment is always refunded in full. A document package is refundable before any document is opened; after access, refunds need a Finance decision with a reason.', linkedComplaintIds: ['cmp-003'], status: 'APPROVED', draftedBy: 'emp-008', approvedBy: 'emp-010', articleKey: "knowledgearticle_1", version: 1, attachmentPath: "gs://bhoomipe-private/knowledgearticle/kb-001.pdf", approvedAt: "2026-11-28T05:30:00.000Z" },
  { id: 'kb-002', title: 'Run book: competing ownership claim on a live listing', category: 'RUN_BOOK', body: '1) Hold the listing at once. 2) Ask both parties for the ROR and mutation record. 3) Escalate to Legal / Risk within one working day. 4) Tell the complainant what happens next.', linkedComplaintIds: ['cmp-002'], status: 'APPROVED', draftedBy: 'emp-005', approvedBy: 'emp-010', articleKey: "knowledgearticle_2", version: 1, attachmentPath: "gs://bhoomipe-private/knowledgearticle/kb-002.pdf", approvedAt: "2026-12-04T09:15:00.000Z" },
  { id: 'kb-003', title: 'Site visit etiquette for coordinators', category: 'LITERATURE', body: 'Arrive 15 minutes early, carry the listing ID, never discuss price beyond the listed price, and record the outcome the same day.', linkedComplaintIds: ['cmp-001'], status: 'DRAFT', draftedBy: 'emp-005', approvedBy: '', articleKey: "knowledgearticle_3", version: 1, attachmentPath: "gs://bhoomipe-private/knowledgearticle/kb-003.pdf", approvedAt: "" },
]

export const entity: Entity<KnowledgeArticle> = {
  name: 'knowledgeArticle',
  rows: knowledgeArticles,
  spec: knowledgeArticleSpec,
  rules: [],
  relations: [
    { field: 'linkedComplaintIds', to: 'complaint' },
    { field: 'draftedBy', to: 'employee' },
    { field: 'approvedBy', to: 'employee' },
  ],
}
