import { describe, expect, it } from 'vitest'
import { evalCondition, evalFormula, runRules, runRuleTests, validateField, validateRecord, type BusinessRule } from '../../src/lib/validation'

describe('canonical validation (lib/validation.ts, copied verbatim)', () => {
  it('validates required, phone, pincode and length', () => {
    expect(validateField('mobile', '', { label: 'Mobile', required: true })).toBe('Mobile is required')
    expect(validateField('mobile', '9437012345', { type: 'phone' })).toBeNull()
    expect(validateField('mobile', '12345', { label: 'Mobile', type: 'phone' })).toMatch(/10-digit/)
    expect(validateField('pin', '75100', { label: 'Pincode', type: 'pincode' })).toMatch(/6 digits/)
    expect(validateField('title', 'abc', { label: 'Title', min: 5 })).toMatch(/at least 5/)
  })
  it('validateRecord returns one error per failing field', () => {
    const e = validateRecord({ name: '', mobile: 'x' }, { name: { required: true }, mobile: { type: 'phone' } })
    expect(Object.keys(e).sort()).toEqual(['mobile', 'name'])
  })
  it('evaluates conditions and formulas without eval', () => {
    expect(evalCondition({ all: [{ field: 'a', op: 'gt', value: 1 }, { not: { field: 'b', op: 'truthy' } }] }, { a: 2, b: false })).toBe(true)
    expect(evalFormula('price * qty - discount', { price: 10, qty: 3, discount: 5 })).toBe(25)
  })
  it('runs guard/set/compute rules and their declarative tests', () => {
    const rules: BusinessRule[] = [
      { id: 'T-1', type: 'guard', when: { field: 'qty', op: 'gt', value: 0 }, field: 'qty', message: 'qty must be positive', tests: [{ input: { qty: 0 }, expectErrors: ['qty'] }, { input: { qty: 2 } }] },
      { id: 'T-2', type: 'compute', field: 'total', formula: 'qty * 2', tests: [{ input: { qty: 3 }, expectPatch: { total: 6 } }] },
    ]
    expect(runRules({ qty: 0 }, rules).errors.qty).toBe('qty must be positive')
    expect(runRuleTests(rules).every((t) => t.passed)).toBe(true)
  })
})
