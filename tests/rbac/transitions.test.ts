import { beforeEach, describe, expect, it } from 'vitest'
import { ENTITY_KEYS, REGISTRY } from '../../src/store/registry'
import { ACTOR_ROLES } from '../../src/data/role'
import { db } from '../../src/store/store'

describe('record-level RBAC: transition actors', () => {
  beforeEach(() => db.reset())
  it('every transition names only known roles', () => {
    const bad: string[] = []
    for (const k of ENTITY_KEYS) for (const t of REGISTRY[k].meta.transitions) for (const a of t.actors) if (a !== 'ANY' && !(ACTOR_ROLES as readonly string[]).includes(a)) bad.push(`${k}.${t.action}: ${a}`)
    expect(bad).toEqual([])
  })
  it('a role outside the actor list is blocked and the attempt is audited', () => {
    const listing = db.all('listing').find((r) => r.status === 'SUBMITTED')!
    const before = db.all('auditLog').length
    const res = db.transition('listing', listing.id, 'approve', {}, { role: 'BUYER', label: 'Buyer', id: 'acc-002' })
    expect(res.ok).toBe(false)
    const last = db.all('auditLog')[0]
    expect(db.all('auditLog').length).toBe(before + 1)
    expect(last.result).toBe('BLOCKED')
  })
})
