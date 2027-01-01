import { beforeEach, describe, expect, it } from 'vitest'
import { nowMs } from '@shared/lib/clock'
import { runHandler } from '@shared/store/handlers'
import { signInPersona } from '@shared/store/session'
import { dealChecks, dealFor, takeStep } from '@shared/store/steps'
import { db } from '@shared/store/store'
import { matchListings, photoPlace, sharedPapers, submitHubRequest } from '@shared/store/workflows'
import { pageOf, viewUser } from '@shared/view/context'

const admin = { role: 'ADMIN', label: 'Admin', id: 'emp-001' }
const iso = (hours: number) => new Date(nowMs() + hours * 3_600_000).toISOString()
const must = <T,>(x: T | undefined): T => { if (!x) throw new Error('no such sample row'); return x }
const ctx = (params: Record<string, string> = {}) => ({ params, user: viewUser(), page: pageOf('home-and-search') })
beforeEach(() => db.reset())

describe('steps that look at several records', () => {
  it('a deal is checked again before it moves to booking, and the result is kept', () => {
    const m = must(db.all('transactionMilestone')[0])
    const before = db.all('milestoneGateCheck').length
    takeStep('transactionMilestone', m.id, 'initiate_booking', {}, admin)
    expect(db.all('milestoneGateCheck').length).toBe(before + 1)
    expect(db.get('transactionMilestone', m.id)).toMatchObject(dealChecks(must(db.get('transactionMilestone', m.id))))
  })
  it('a claim that counts gets exactly one deal', () => {
    const claim = must(db.all('attributionClaim').find((c) => c.listingId && !db.all('deal').some((d) => d.attributionClaimId === c.id)))
    dealFor(claim, admin)
    dealFor(claim, admin)
    expect(db.all('deal').filter((d) => d.attributionClaimId === claim.id).length).toBe(1)
  })
  it('two visits of one coordinator near the same time need a tick', () => {
    const [a, b] = db.all('siteVisit')
    const at = iso(50)
    db.update('siteVisit', a.id, { status: 'SCHEDULED', scheduledAt: at, coordinatorUserId: 'emp-007' }, admin)
    db.update('siteVisit', b.id, { status: 'PENDING_READINESS' }, admin)
    const values = { scheduledAt: iso(51), meetingPointText: 'Bus stand', coordinatorType: 'FIELD_TEAM', coordinatorUserId: 'emp-007' }
    const r = takeStep('siteVisit', b.id, 'schedule', values, admin)
    expect(r.ok).toBe(false)
    expect(r.ok ? '' : r.errors.join()).toMatch(/within two hours/)
    const again = takeStep('siteVisit', b.id, 'schedule', { ...values, _clash: true }, admin)
    expect(again.ok ? '' : again.errors.join()).not.toMatch(/within two hours/)
  })
})

describe('papers and money', () => {
  it('one order covers every paper of a land that may be shared, and an unpaid order cannot be refunded', () => {
    const buyer = 'acc-002'
    const land = must(db.all('listing').find((l) => l.status === 'VERIFIED' && sharedPapers(l.id, buyer).length > 0))
    const papers = sharedPapers(land.id, buyer)
    signInPersona('per-buyer')
    const r = submitHubRequest({ actionType: 'DOCUMENT_ACCESS', listingId: land.id, docId: papers[0], name: 'Priya Mohanty', mobile: '9876500099', consent: true, buyerAccountId: buyer } as never, { role: 'BUYER', label: 'Priya', id: buyer })
    expect(r.ok ? [] : r.errors).toEqual([])
    const asked = db.all('documentAccessRequest').filter((x) => x.listingId === land.id && x.buyerId === buyer && papers.includes(String(x.docId)) && x.status === 'PENDING_PAYMENT')
    expect(asked.length).toBe(papers.length)
    expect(new Set(asked.map((x) => x.paidServiceOrderId)).size).toBe(1)
    signInPersona('per-finance')
    expect(runHandler('openRefund', { values: { orderId: asked[0].paidServiceOrderId, amountInr: 1, reason: 'The buyer changed his mind' }, ctx: ctx() }).ok).toBe(false)
  })
  it('only the owner or the broker of the land records the price', () => {
    const m = must(db.all('transactionMilestone').find((x) => x.buyerId === 'acc-002'))
    signInPersona('per-buyer')
    expect(runHandler('recordPrice', { values: { agreedPriceInr: 1, agreedOn: '2026-12-19' }, row: m, ctx: ctx({ id: m.id }) }).ok).toBe(false)
  })
})

describe('small rules', () => {
  it('an empty wish fits no land', () => { expect(matchListings({ id: 'x' } as never)).toEqual([]) })
  it('photos are compared with the pin of the land', () => {
    const land = { id: 'l', geoLat: 20.3, geoLng: 85.8 }
    expect(photoPlace([{ geoLat: 20.3001, geoLng: 85.8001 }], land)).toBe('WITHIN_TOLERANCE')
    expect(photoPlace([{ geoLat: 20.4, geoLng: 85.8 }], land)).toBe('OUTSIDE_TOLERANCE')
    expect(photoPlace([{ geoLat: null, geoLng: null }], land)).toBe('UNKNOWN')
  })
  it('nobody gives themself more access', () => {
    signInPersona('per-admin')
    expect(runHandler('grantPermission', { values: {}, ctx: ctx({ id: 'emp-001' }) }).ok).toBe(false)
  })
})
