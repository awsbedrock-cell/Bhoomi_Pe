import { render } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import type { SitePage } from '@shared/view/types'
import Page from '../../src/Page'

export const walk = {
  mount: (page: SitePage, at: string) => render(<MemoryRouter initialEntries={[at]}><Routes><Route path={page.route} element={<Page id={page.id} />} /><Route path="*" element={<p>elsewhere</p>} /></Routes></MemoryRouter>).container.querySelector('main') as HTMLElement | null,
  title: (root: HTMLElement) => root.querySelectorAll('h1').length,
}
