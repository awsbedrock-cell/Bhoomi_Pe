/**
 * config/staffDesk.ts — the tiles on Staff home and the Operations desk. Each tile opens a route,
 * is shown only to roles allowed by config/access.ts, and counts open work declaratively
 * (entity + field + values). Labels live in strings/en.ts (S.desk).
 */
import type { AccessKey } from './access'
import type { EntityKey } from '../store/registry'
import type { IconName } from '../components/ui/Icon'

export type DeskTile = { id: string; to: string; access: AccessKey; icon: IconName; count?: { entity: EntityKey; field: string; in?: readonly unknown[]; notEmpty?: boolean } }

export const DESK_TILES: readonly DeskTile[] = [
  { id: 'employees', to: '/admin/employees', access: 'access', icon: 'user', count: { entity: 'employee', field: 'status', in: ['ACTIVE'] } },
  { id: 'approvals', to: '/admin/approvals', access: 'access', icon: 'check', count: { entity: 'employee', field: 'status', in: ['PENDING_ADMIN_APPROVAL'] } },
  { id: 'accounts', to: '/admin/accounts', access: 'accounts', icon: 'grid', count: { entity: 'account', field: 'status', in: ['SUSPENDED'] } },
  { id: 'agents', to: '/admin/field-agents', access: 'access', icon: 'pin', count: { entity: 'employee', field: 'status', in: ['PENDING_APPROVAL'] } },
  { id: 'recoveries', to: '/admin/recoveries', access: 'support', icon: 'phone', count: { entity: 'account', field: 'recoveryRequestedAt', notEmpty: true } },
  { id: 'audit', to: '/admin/audit', access: 'access', icon: 'shield' },
  { id: 'kyc', to: '/admin/kyc', access: 'kyc', icon: 'shield', count: { entity: 'seller', field: 'kycStatus', in: ['KYC_SUBMITTED'] } },
  { id: 'listings', to: '/admin/verification', access: 'verification', icon: 'doc', count: { entity: 'listing', field: 'status', in: ['SUBMITTED', 'UNDER_REVIEW'] } },
  { id: 'appeals', to: '/admin/appeals', access: 'verification', icon: 'doc', count: { entity: 'listing', field: 'isAppeal', in: [true] } },
  { id: 'boundary', to: '/admin/boundary', access: 'boundary', icon: 'map', count: { entity: 'boundaryGeometry', field: 'displayApproved', in: [false] } },
  { id: 'buyerRequests', to: '/admin/buyer-requests', access: 'crm', icon: 'list', count: { entity: 'buyerLead', field: 'status', in: ['ROUTING_FAILED', 'SPAM_SUSPECTED'] } },
  { id: 'docRequests', to: '/admin/document-requests', access: 'documents', icon: 'doc', count: { entity: 'documentAccessRequest', field: 'status', in: ['UNDER_REVIEW'] } },
  { id: 'visits', to: '/admin/site-visits', access: 'siteVisits', icon: 'pin', count: { entity: 'siteVisit', field: 'status', in: ['REQUESTED', 'PENDING_READINESS'] } },
  { id: 'deals', to: '/admin/deals', access: 'bookings', icon: 'check' },
  { id: 'complaints', to: '/admin/complaints', access: 'complaints', icon: 'bell', count: { entity: 'complaint', field: 'status', in: ['OPEN', 'ESCALATED', 'PENDING_ACTION'] } },
  { id: 'payments', to: '/admin/payments', access: 'payments', icon: 'grid', count: { entity: 'refundCase', field: 'status', in: ['REQUESTED', 'UNDER_REVIEW'] } },
  { id: 'monitoring', to: '/admin/monitoring', access: 'monitoring', icon: 'map' },
  { id: 'fieldTasks', to: '/field/tasks', access: 'fieldAssist', icon: 'queue' },
  { id: 'fieldChecks', to: '/field/checks', access: 'fieldChecks', icon: 'pin' },
  { id: 'trust', to: '/admin/trust-content', access: 'trust', icon: 'play', count: { entity: 'trustContent', field: 'status', in: ['UNDER_REVIEW'] } },
  { id: 'brokers', to: '/admin/brokers', access: 'brokers', icon: 'user', count: { entity: 'attributionClaim', field: 'status', in: ['SUBMITTED', 'DUPLICATE_REVIEW', 'DISPUTED'] } },
  { id: 'partners', to: '/admin/partners', access: 'partners', icon: 'grid' },
  { id: 'ai', to: '/admin/ai', access: 'aiAdmin', icon: 'shield' },
  { id: 'access', to: '/admin/access', access: 'access', icon: 'shield', count: { entity: 'permissionChangeRequest', field: 'status', in: ['PENDING'] } },
  { id: 'find', to: '/admin/find', access: 'adminOverview', icon: 'search' },
  { id: 'invite', to: '/invite/new', access: 'invite', icon: 'user' },
]
