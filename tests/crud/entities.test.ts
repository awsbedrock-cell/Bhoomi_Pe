import { beforeEach, describe, expect, it } from 'vitest'
import { ENTITY_KEYS, REGISTRY } from '../../src/store/registry'
import { db } from '../../src/store/store'

const admin = { role: 'ADMIN', label: 'Test admin', id: 'emp-001' }

describe('CRUD on every entity through the store', () => {
  beforeEach(() => db.reset())
  for (const k of ENTITY_KEYS) {
    const sample = REGISTRY[k].rows[0]
    it.skipIf(!sample)(`${k}: create → read → update → delete`, () => {
      const { id: _id, ...data } = sample as Record<string, unknown>
      void _id
      const created = db.create(k, data, admin)
      expect(created.ok, JSON.stringify(created)).toBe(true)
      if (!created.ok) return
      expect(db.get(k, created.record.id)).toBeTruthy()
      const updated = db.update(k, created.record.id, {}, admin)
      expect(updated.ok).toBe(true)
      db.remove(k, created.record.id, admin)
      expect(db.get(k, created.record.id)).toBeUndefined()
    })
  }
})
