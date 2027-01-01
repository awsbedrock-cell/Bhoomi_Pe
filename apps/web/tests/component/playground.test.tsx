// @vitest-environment jsdom
/** Every part of the site has examples, and every example shows something. */
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import { playground } from '@shared/playground'
import Playground from '../../src/Playground'
import { components } from '../../src/components'

it('has an example of every component', () => expect(Object.keys(playground).sort()).toEqual(Object.keys(components).sort()))
for (const name of Object.keys(playground)) {
  it(`shows ${name}`, () => {
    const problem = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const { container } = render(<MemoryRouter initialEntries={[`/playground?only=${name}`]}><Playground /></MemoryRouter>)
    const parts = [...container.querySelectorAll(`[data-component="${name}"] > div > div`)]
    expect(parts.length).toBe(playground[name].length)
    for (const p of parts) expect(p.innerHTML.length, name).toBeGreaterThan(20)
    expect(problem).not.toHaveBeenCalled()
  })
}
