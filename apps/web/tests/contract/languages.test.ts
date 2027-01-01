import { describe, expect, it } from 'vitest'
import { hi } from '@shared/strings/hi'
import { or } from '@shared/strings/or'
import { missing } from '../../scripts/texts'

const places = (s: string) => (s.match(/\{[\w.]+\}/g) ?? []).sort().join()
describe('Hindi and Odia', () => {
  it('has every text the site can show', () => { expect(missing()).toEqual([]) }, 60_000)
  it('keeps the places that are filled in', () => {
    const wrong = [hi, or].flatMap((book) => Object.entries(book).filter(([k, v]) => places(k) !== places(v)).map(([k]) => k))
    expect(wrong).toEqual([])
  })
})
