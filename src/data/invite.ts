/**
 * Invite — an assisted sign-up invitation (User Onboarding: "Assisted sign-up is an invitation").
 * A helper (field agent or support) sends it; the person still verifies their own number by OTP, and the
 * helper is recorded as the source permanently. Site-only: the hub stores the result on User and defines
 * no table for the invitation itself. TODO(real): engineering confirms where invitations live.
 */
import type { EntitySpec } from '../lib/validation'
import type { EntityMeta } from '../lib/entity'
import type { Entity } from '../lib/mock-api'

export const INVITE_STATUSES = ['SENT', 'ACCEPTED', 'EXPIRED', 'CANCELLED'] as const
export const INVITE_CHANNELS = ['SMS', 'WHATSAPP'] as const
export const INVITE_JOURNEYS = ['SELLER', 'BROKER', 'BUYER'] as const
/** Invitations expire after this many days. TODO(real): confirm with product. */
export const INVITE_VALID_MINUTES = 10

export type Invite = {
  id: string
  name: string
  mobile: string
  journey: (typeof INVITE_JOURNEYS)[number]
  channel: (typeof INVITE_CHANNELS)[number]
  status: (typeof INVITE_STATUSES)[number]
  helperEmployeeId: string
  acceptedAccountId: string
  expiresAt: string
  createdAt: string
}

export const inviteSpec: EntitySpec = {
  name: { label: 'Name', required: true, min: 2, max: 80 },
  mobile: { label: 'Mobile', required: true, type: 'phone' },
  journey: { label: 'Journey', required: true, enum: INVITE_JOURNEYS },
  channel: { label: 'Send by', required: true, enum: INVITE_CHANNELS },
  status: { label: 'Status', required: true, enum: INVITE_STATUSES },
  helperEmployeeId: { label: 'Helper', required: true },
  id: { label: 'Id', required: true },
  acceptedAccountId: { label: 'Accepted account' },
  expiresAt: { label: 'Expires at', type: 'date' },
  createdAt: { label: 'Created at', type: 'date' },
}

export const inviteMeta: EntityMeta = {
  key: 'invite',
  table: '',
  label: 'Invitation',
  labelPlural: 'Invitations',
  titleField: 'name',
  statusField: 'status',
  spec: inviteSpec,
  fields: [
    { key: 'name', input: 'text' },
    { key: 'mobile', input: 'phone' },
    { key: 'journey', input: 'select', options: INVITE_JOURNEYS },
    { key: 'channel', input: 'select', options: INVITE_CHANNELS },
    { key: 'status', input: 'readonly', locked: true },
    { key: 'helperEmployeeId', input: 'ref', ref: 'employee', locked: true },
    { key: 'acceptedAccountId', input: 'ref', ref: 'account', locked: true },
    { key: 'expiresAt', input: 'datetime', locked: true },
  ],
  transitions: [
    { action: 'cancel', label: 'Cancel invitation', from: ['SENT'], to: 'CANCELLED', actors: ['FIELD_AGENT', 'SUPPORT', 'ADMIN'], tone: 'danger', prdRef: 'Assisted invite' },
    { action: 'expire', label: 'Mark expired', from: ['SENT'], to: 'EXPIRED', actors: ['SYSTEM', 'ADMIN'], guards: [{ field: 'expiresAt', op: 'past', message: 'The invitation has not expired yet' }], prdRef: 'Assisted invite · expired' },
  ],
  rules: [
    { kind: 'set', id: 'inv-expiry', when: [{ field: 'expiresAt', op: 'falsy' }], set: { expiresAt: { daysFromNow: INVITE_VALID_MINUTES / 1440 } }, prdRef: 'Invitation validity' },
    { kind: 'compute', id: 'inv-live', field: 'usable', label: 'Can still be used', cases: [{ when: [{ field: 'status', op: 'eq', value: 'SENT' }, { field: 'expiresAt', op: 'future' }], value: { literal: true } }], otherwise: { literal: false }, prdRef: 'Assisted invite · expired' },
  ],
  prd: ['user-onboarding-and-roles'],
  idPrefix: 'inv',
}

export const invites: Invite[] = [
  { id: 'inv-001', name: 'Sukanti Behera', mobile: '9437088123', journey: 'SELLER', channel: 'WHATSAPP', status: 'SENT', helperEmployeeId: 'emp-007', acceptedAccountId: '', expiresAt: '2027-01-02T05:00:00.000Z', createdAt: '2026-12-26T05:00:00.000Z' },
  { id: 'inv-002', name: 'Gopal Naik', mobile: '9861203344', journey: 'SELLER', channel: 'SMS', status: 'EXPIRED', helperEmployeeId: 'emp-007', acceptedAccountId: '', expiresAt: '2026-12-10T05:00:00.000Z', createdAt: '2026-12-03T05:00:00.000Z' },
  { id: 'inv-003', name: 'Bijay Mohapatra', mobile: '9437612345', journey: 'SELLER', channel: 'SMS', status: 'ACCEPTED', helperEmployeeId: 'emp-007', acceptedAccountId: '', expiresAt: '2026-11-25T05:00:00.000Z', createdAt: '2026-11-18T05:00:00.000Z' },
]

export const entity: Entity<Invite> = {
  name: 'invite',
  rows: invites,
  spec: inviteSpec,
  rules: [],
  relations: [
    { field: 'helperEmployeeId', to: 'employee' },
    { field: 'acceptedAccountId', to: 'account' },
  ],
}
