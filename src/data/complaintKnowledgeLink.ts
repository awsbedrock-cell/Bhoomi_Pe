/**
 * ComplaintKnowledgeLink — Guidance used on a ticket.
 * Generated from the BhoomiPe project hub (Tables and fields; source: Complaint Management).
 * Field names follow the hub columns (snake_case → camelCase). Rows are demo data.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export type ComplaintKnowledgeLink = {
  complaintId: string
  articleId: string
  linkedBy: string
  linkedAt: string
  id: string
}

export const complaintKnowledgeLinkSpec: EntitySpec = {
  complaintId: { label: "Complaint", required: true },
  articleId: { label: "Article", required: true },
  linkedBy: { label: "Linked by", required: true },
  linkedAt: { label: "Linked at", required: true },
  id: { label: 'Id', required: true },
}

export const complaintKnowledgeLinkMeta: EntityMeta = {
  key: 'complaintKnowledgeLink',
  table: 'ComplaintKnowledgeLink',
  label: "Complaint knowledge link",
  labelPlural: "Complaint knowledge links",
  titleField: 'id',
  spec: complaintKnowledgeLinkSpec,
  fields: [
    { key: 'complaintId', input: 'ref', ref: 'complaint' },
    { key: 'articleId', input: 'ref', ref: 'knowledgeArticle' },
    { key: 'linkedBy', input: 'ref', ref: 'account', locked: true },
    { key: 'linkedAt', input: 'datetime', locked: true },
  ],
  transitions: [],
  rules: [],
  prd: ['complaint-management'],
  idPrefix: 'ckl',
}

export const complaintKnowledgeLinks: ComplaintKnowledgeLink[] = [
  { id: 'ckl-001', complaintId: "cmp-001", articleId: "kb-001", linkedBy: "acc-001", linkedAt: "2026-11-28T05:30:00.000Z" },
  { id: 'ckl-002', complaintId: "cmp-002", articleId: "kb-002", linkedBy: "acc-002", linkedAt: "2026-12-04T09:15:00.000Z" },
  { id: 'ckl-003', complaintId: "cmp-003", articleId: "kb-003", linkedBy: "acc-003", linkedAt: "2026-12-11T11:40:00.000Z" },
]

export const entity: Entity<ComplaintKnowledgeLink> = {
  name: 'complaintKnowledgeLink',
  rows: complaintKnowledgeLinks,
  spec: complaintKnowledgeLinkSpec,
  rules: [],
  relations: [
    { field: 'complaintId', to: 'complaint' },
    { field: 'articleId', to: 'knowledgeArticle' },
    { field: 'linkedBy', to: 'account' },
  ],
}
