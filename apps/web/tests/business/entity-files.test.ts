import { describe, expect, it } from 'vitest'
import { runRuleTests, validateRecord } from '@shared/lib/validation'
import type { Entity } from '@shared/lib/mock-api'
import { ENTITY_KEYS, rulesOf } from '@shared/store/registry'

type File = Record<string, unknown> & { entity: Entity }
const files = import.meta.glob<File>('../../../../src/data/*.ts', { eager: true })
const sources = import.meta.glob<string>('../../../../src/data/*.ts', { eager: true, query: '?raw', import: 'default' })
const named = (n: string) => Object.entries(files).find(([p]) => p.endsWith(`/${n}.ts`))![1]

describe('every entity file carries the whole entity', () => {
  for (const k of ENTITY_KEYS) {
    it(k, () => {
      const { entity } = named(k)
      expect(entity.name).toBe(k)
      expect(entity.rules).toEqual(rulesOf(k))
      for (const r of entity.rows) expect(validateRecord(r, entity.spec)).toEqual({})
      for (const r of entity.rules) expect(r.tests?.length, r.id).toBeGreaterThan(0)
      expect(runRuleTests(entity.rules).filter((t) => !t.passed)).toEqual([])
    })
  }

  it('a list copied from another entity file is still the same list', () => {
    let copies = 0
    for (const [path, text] of Object.entries(sources)) {
      for (const [, from, name, list] of text.matchAll(/The same list as in data\/(\w+)\.ts;[^\n]*\nconst (\w+) = \[([^\]]*)\] as const/g)) {
        copies++
        expect(list.match(/'([^']+)'/g)?.map((x) => x.slice(1, -1)), `${path} ${name}`).toEqual(named(from)[name])
      }
    }
    expect(copies).toBeGreaterThan(8)
  })
})
