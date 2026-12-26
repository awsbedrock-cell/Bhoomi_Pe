import { describe, expect, it } from 'vitest'
import { evaluate, runSaveRules } from '../../src/lib/rules'

const NOW = Date.parse('2026-12-20T00:00:00Z')

describe('lib/rules.ts — every operator is evaluated by the canonical engine', () => {
  const r = { s: '  hello ', n: 5, d: '2026-12-25T00:00:00Z', old: '2026-01-01T00:00:00Z', a: ['ROR'], x: 'A', y: 'B', empty: '' }
  it.each([
    [{ field: 's', op: 'minLength', value: 5 }, true],
    [{ field: 's', op: 'maxLength', value: 4 }, false],
    [{ field: 'd', op: 'future' }, true],
    [{ field: 'd', op: 'past' }, false],
    [{ field: 'old', op: 'olderThanDays', value: 30 }, true],
    [{ field: 'old', op: 'notOlderThanDays', value: 30 }, false],
    [{ field: 'empty', op: 'notOlderThanDays', value: 30 }, true],
    [{ field: 'x', op: 'neqField', other: 'y' }, true],
    [{ field: 'n', op: 'gteField', other: 'n' }, true],
    [{ field: 'a', op: 'includes', value: 'ROR' }, true],
    [{ field: 'a', op: 'excludes', value: 'ROR' }, false],
    [{ field: 'empty', op: 'anyOf', other: ['empty', 'x'] }, true],
    [{ field: 'n', op: 'in', value: [1, 5] }, true],
    [{ field: 'n', op: 'notIn', value: [1, 5] }, false],
    [{ field: 'empty', op: 'truthy' }, false],
    [{ field: 'empty', op: 'falsy' }, true],
  ] as const)('%o → %s', (cond, expected) => {
    expect(evaluate(cond as never, r, NOW)).toBe(expected)
  })
  it('applies set rules before guards on save', () => {
    const out = runSaveRules<Record<string, unknown>>({ status: 'A' }, [
      { kind: 'set', id: 's', when: [{ field: 'status', op: 'eq', value: 'A' }], set: { flag: { literal: true } }, prdRef: 't' },
      { kind: 'guard', id: 'g', require: [{ field: 'flag', op: 'truthy' }], message: 'flag needed', prdRef: 't' },
    ])
    expect(out.errors).toEqual([])
    expect(out.record.flag).toBe(true)
  })
})
