import { beforeEach, describe, expect, it } from 'vitest'
import { nowMs } from '@shared/lib/clock'
import { ACCESS, type AccessKey } from '@shared/config/access'
import { pages } from '@shared/pages'
import { runHandler } from '@shared/store/handlers'
import { metaOf } from '@shared/store/registry'
import { currentActor, signInPersona } from '@shared/store/session'
import { endOldRequests, takeStep } from '@shared/store/steps'
import { db } from '@shared/store/store'
import { pageOf, viewUser } from '@shared/view/context'
import { fieldsFor } from '@shared/view/form'
import { recordSteps } from '@shared/view/actions'

const must = <T,>(x: T | undefined): T => { if (!x) throw new Error('no such sample row'); return x }
const ctx = (params: Record<string, string> = {}) => ({ params, user: viewUser(), page: pageOf('home-and-search') })
beforeEach(() => db.reset())

describe('customers never choose from other people’s records', () => {
  const outside = ['GUEST', 'BUYER', 'SELLER', 'BROKER']
  type Node = { entity?: string; of?: string; ask?: (string | { key: string; options?: unknown })[] }
  it('every question on a customer page that names a record has its own list', () => {
    const open: string[] = []
    for (const p of pages.filter((x) => (ACCESS[x.access as AccessKey] as readonly string[]).some((r) => outside.includes(r)))) {
      const go = (o: unknown, entity: string): void => {
        if (Array.isArray(o)) return o.forEach((x) => go(x, entity))
        if (!o || typeof o !== 'object') return
        const n = o as Node
        const e = typeof n.of === 'string' ? n.of : n.entity ?? entity
        for (const f of Array.isArray(n.ask) ? n.ask : []) {
          const key = typeof f === 'string' ? f : f.key
          const ref = e ? metaOf(e).fields.find((x) => x.key === key)?.ref : undefined
          if (ref && ref !== 'geography' && !(typeof f === 'object' && f.options)) open.push(`${p.id}: ${key} → ${ref}`)
        }
        Object.values(o).forEach((x) => go(x, e))
      }
      go(p.slots, '')
    }
    expect(open).toEqual([])
  })
  it('a buyer sees only their own loan requests', () => {
    signInPersona('per-buyer')
    const own = fieldsFor('financingNeed', [{ key: 'leadId', options: '@ownLoanRequests' as never }])[0].options ?? []
    const mobile = viewUser().mobile
    expect(own.every((o) => db.get('buyerLead', o.value)?.mobile === mobile)).toBe(true)
  })
})

describe('what is stopped stays in the staff log', () => {
  it('a refused step leaves one row with the person in it', () => {
    signInPersona('per-support')
    const listing = must(db.all('listing').find((l) => l.status === 'UNDER_REVIEW'))
    expect(takeStep('listing', listing.id, 'verify', {}, currentActor()).ok).toBe(false)
    expect(db.all('auditLog')[0]).toMatchObject({ result: 'BLOCKED', actorId: 'emp-005', action: 'listing.verify' })
  })
})

describe('access', () => {
  it('a request for access ends after 7 days and cannot be applied any more', () => {
    const r = must(db.all('permissionChangeRequest').find((x) => x.status === 'PENDING'))
    db.update('permissionChangeRequest', r.id, { expiresAt: new Date(nowMs() - 1000).toISOString() }, { role: 'ADMIN', label: 'x' })
    const step = takeStep('permissionChangeRequest', r.id, 'apply', {}, { role: 'ADMIN', label: 'Ananya', id: 'emp-002' })
    expect(step.ok ? '' : step.errors.join()).toMatch(/expired/)
    endOldRequests()
    expect(db.get('permissionChangeRequest', r.id)?.status).toBe('EXPIRED')
  })
  it('a change of team counts at once', () => {
    signInPersona('per-support')
    db.update('employee', 'emp-005', { role: 'FINANCE' }, { role: 'ADMIN', label: 'x' })
    expect(viewUser().role).toBe('FINANCE')
  })
})

describe('money', () => {
  it('the first payment goes through', () => {
    const order = must(db.all('paidServiceOrder').find((o) => o.status === 'AWAITING_PAYMENT' && !db.all('paymentTransaction').some((t) => t.orderId === o.id)) ?? db.all('paidServiceOrder').find((o) => o.status === 'AWAITING_PAYMENT'))
    for (const tx of db.all('paymentTransaction').filter((t) => t.orderId === order.id)) db.remove('paymentTransaction', tx.id, { role: 'ADMIN', label: 'x' })
    signInPersona('per-buyer')
    const r = runHandler('pay', { values: { termsAccepted: true, result: 'SUCCESS' }, row: order, ctx: ctx() })
    expect(r.ok ? [] : [r.errors, r.fieldErrors]).toEqual([])
  })
  it('a refund opened on an order holds the order and has a case', () => {
    signInPersona('per-finance')
    const order = must(db.all('paidServiceOrder').find((o) => o.paymentBasis === 'PAID' && ['PENDING_PERMISSION', 'READY_TO_DELIVER', 'DELIVERED'].includes(String(o.status)) && !db.all('refundCase').some((c) => c.orderId === o.id && c.status !== 'DENIED')))
    const r = runHandler('openRefund', { values: { amountInr: 1, reason: 'SERVICE_NOT_DELIVERABLE' }, row: order, ctx: ctx() })
    expect(r.ok ? [] : [r.errors, r.fieldErrors]).toEqual([])
    expect(db.get('paidServiceOrder', order.id)?.status).toBe('REFUND_REVIEW')
    expect(db.all('refundCase').some((c) => c.orderId === order.id)).toBe(true)
  })
  it('a new price is a new version, put on sale by another person, and the old one retires', () => {
    signInPersona('per-finance')
    const old = must(db.get('servicePackage', 'pkg-001'))
    const r = runHandler('newPackageVersion', { values: { amountInr: 1299, inclusions: 'The same paper for 30 days' }, row: old, ctx: ctx() })
    expect(r.ok ? [] : [r.errors, r.fieldErrors]).toEqual([])
    const made = must(db.all('servicePackage').find((p) => p.version === 2 && p.packageKey === old.packageKey))
    expect(takeStep('servicePackage', made.id, 'activate', {}, { role: 'ADMIN', label: 'x', id: String(made.createdBy) }).ok).toBe(false)
    expect(takeStep('servicePackage', made.id, 'activate', {}, { role: 'ADMIN', label: 'Vineet', id: 'emp-001' }).ok).toBe(true)
    expect(db.get('servicePackage', old.id)?.status).toBe('RETIRED')
  })
})

describe('monitoring', () => {
  const add = (values: Record<string, unknown>) => runHandler('addMonitoring', { values, ctx: ctx() })
  it('support adds land that was never listed, and buyers do not see it', () => {
    signInPersona('per-support')
    const before = db.all('listing').length
    const base = { ownerUserId: 'acc-002', planId: String(must(db.all('monitoringPlan').find((p) => p.status === 'APPROVED')).id) }
    expect(add(base)).toMatchObject({ ok: false, fieldErrors: { village: expect.any(String), district: expect.any(String) } })
    const r = add({ ...base, village: 'Jatni', district: 'geo-khordha', landSizeValue: 2 })
    expect(r.ok ? [] : [r.errors, r.fieldErrors]).toEqual([])
    expect(db.all('listing').length).toBe(before + 1)
    expect(db.all('listing')[0].status).toBe('DRAFT')
  })
  it('the person who wrote the first report does not check it without a reason', () => {
    const alert = must(db.all('encroachmentAlert')[0])
    const who = String(must(db.get('fieldReport', String(alert.sourceReportId))).reportedBy)
    const admin = { role: 'ADMIN', label: 'x', id: 'emp-001' }
    const t = db.create('monitoringFieldTask', { subscriptionId: alert.subscriptionId, listingId: alert.listingId, kind: 'SITE_CHECK', dueDate: '2026-12-28', assignedTo: '', status: 'SCHEDULED', requestedByOwner: false }, admin)
    if (!t.ok) throw new Error(JSON.stringify(t))
    expect(takeStep('monitoringFieldTask', t.record.id, 'assign', { assignedTo: who }, admin).ok).toBe(false)
    expect(takeStep('monitoringFieldTask', t.record.id, 'assign', { assignedTo: who, sameAgentOverrideReason: 'Nobody else is near this week' }, admin).ok).toBe(true)
  })
  it('the steps of an alert offer only site checks of its own plan', () => {
    signInPersona('per-admin')
    const alert = must(db.all('encroachmentAlert').find((a) => a.reviewStatus === 'SUSPECTED'))
    const field = recordSteps('encroachmentAlert', alert as never, ctx()).find((s) => s.key === 'confirm')?.fields.find((f) => f.key === 'siteCheckReportId')
    expect((field?.options ?? []).every((o) => db.get('fieldReport', o.value)?.subscriptionId === alert.subscriptionId && db.get('fieldReport', o.value)?.reportKind === 'SITE_CHECK')).toBe(true)
  })
})
