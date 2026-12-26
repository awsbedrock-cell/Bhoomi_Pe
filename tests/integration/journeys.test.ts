import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '../../src/store/store'
import { addJourney, changePhone, createAccountFromSignup, deleteAccount, registerBroker, sendInvite, setSignupIntent } from '../../src/store/workflows'

const guest = { role: 'GUEST', label: 'Guest', id: '' }

describe('end-to-end journeys on the shared store', () => {
  beforeEach(() => db.reset())
  it('sign-up → sell own land → seller profile → listing submitted for review', () => {
    const acc = createAccountFromSignup({ name: 'Integration Seller', mobile: '9876511111', language: 'OD' }, guest)
    expect(acc.ok).toBe(true)
    if (!acc.ok) return
    const actor = { role: 'SELLER', label: 'Integration Seller', id: acc.record.id }
    expect(setSignupIntent(acc.record.id, 'SELL', 'OWN_LAND', actor).ok).toBe(true)
    expect(db.get('account', acc.record.id)?.journeys).toContain('SELLER')
    const seller = db.create('seller', { accountId: acc.record.id, role: 'OWNER', kycStatus: 'KYC_PENDING', assistedOnboarding: false, agentId: '', district: 'geo-khordha', address: 'Village road, Jatni, Khordha', aadhaarMaskedReference: '', rejectionCount: 0, reapplyAllowedAt: '', kycSubmittedAt: '', sellerReasonCategory: '', internalReason: '' }, actor)
    expect(seller.ok).toBe(true)
    if (!seller.ok) return
    const base = db.all('listing')[0]
    const draft = db.create('listing', { ...base, id: undefined, sellerId: seller.record.id, submittedByUserId: acc.record.id, status: 'DRAFT', listingId: '', plotRefs: 'Khata 7001, Plot 1', termsAccepted: true, submittedAt: '', verifiedAt: '' }, actor)
    expect(draft.ok, JSON.stringify(draft)).toBe(true)
    if (!draft.ok) return
    const sub = db.transition('listing', draft.record.id, 'submit', {}, actor)
    expect(sub.ok, JSON.stringify(sub)).toBe(true)
    expect(db.get('listing', draft.record.id)?.status).toBe('SUBMITTED')
    // the same person cannot list the same plot twice (PD-004)
    const again = db.create('listing', { ...base, id: undefined, sellerId: seller.record.id, submittedByUserId: acc.record.id, status: 'DRAFT', listingId: '', plotRefs: 'Khata 7001, Plot 1', termsAccepted: true }, actor)
    if (!again.ok) return
    expect(db.transition('listing', again.record.id, 'submit', {}, actor).ok).toBe(false)
  })
  it('one number, one account: phone change refuses a taken number', () => {
    const [a, b] = db.all('account').filter((x) => x.status === 'ACTIVE')
    expect(changePhone(a.id, String(b.mobile), { role: 'BUYER', label: 'x', id: a.id }).ok).toBe(false)
    expect(changePhone(a.id, '9876522222', { role: 'BUYER', label: 'x', id: a.id }).ok).toBe(true)
  })
  it('delete account is blocked while a listing is live', () => {
    const seller = db.all('seller').find((s) => db.all('listing').some((l) => l.sellerId === s.id && l.status === 'VERIFIED'))!
    const r = deleteAccount(String(seller.accountId), { role: 'SELLER', label: 'x', id: String(seller.accountId) })
    expect(r.ok).toBe(false)
  })
  it('adding a journey keeps the others; adding twice is refused', () => {
    const acc = db.all('account').find((a) => (a.journeys as string[]).length === 1)!
    const actor = { role: 'BUYER', label: 'x', id: acc.id }
    expect(addJourney(acc.id, 'BROKER', actor).ok).toBe(true)
    expect(addJourney(acc.id, 'BROKER', actor).ok).toBe(false)
  })
  it('an assisted invitation records the helper and refuses numbers that have an account', () => {
    const helper = { role: 'FIELD_AGENT', label: 'Agent', id: 'emp-007' }
    const ok = sendInvite({ name: 'New Owner', mobile: '9876533333', journey: 'SELLER', channel: 'SMS' }, helper)
    expect(ok.ok && ok.record.helperEmployeeId).toBe('emp-007')
    expect(sendInvite({ name: 'Taken', mobile: String(db.all('account')[0].mobile), journey: 'SELLER', channel: 'SMS' }, helper).ok).toBe(false)
  })
  it('broker registration: same mobile is a hard block (PD-003)', () => {
    const b = db.all('broker')[0]
    expect(registerBroker({ ...b, id: undefined, mobileNumber: b.mobileNumber }, { role: 'BROKER', label: 'x', id: '' }).ok).toBe(false)
  })
})
