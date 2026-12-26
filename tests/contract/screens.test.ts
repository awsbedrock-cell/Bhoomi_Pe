import { describe, expect, it } from 'vitest'
import { screens } from '../../src/data/screen'
import { personas } from '../../src/data/persona'
import { ROUTE_PATHS } from '../../src/App'

describe('every project-hub screen is a route in the App router', () => {
  it('covers all 192 hub screens', () => {
    expect(screens.length).toBe(192)
    expect(new Set(screens.map((s) => s.hubKey)).size).toBe(192)
  })
  it('each screen route is registered', () => {
    const missing = screens.filter((s) => !ROUTE_PATHS.includes(s.route)).map((s) => `${s.hubKey} → ${s.route}`)
    expect(missing).toEqual([])
  })
  it('each sample URL fills every route parameter and names a real persona', () => {
    const bad = screens.filter((s) => s.sampleUrl.includes(':') || !personas.some((p) => p.id === s.persona)).map((s) => s.hubKey)
    expect(bad).toEqual([])
  })
  it('routes are unique in the App router', () => {
    expect(ROUTE_PATHS.filter((p, i) => ROUTE_PATHS.indexOf(p) !== i)).toEqual([])
  })
})
