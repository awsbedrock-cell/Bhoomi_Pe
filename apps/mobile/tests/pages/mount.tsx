import { render } from '@testing-library/react'
import type { SitePage } from '@shared/view/types'
import Page from '@mobile/Page'
import { setAddress } from '../stubs/expo-router'

export const walk = {
  mount: (page: SitePage, at: string) => {
    const names = page.route.split('/'), got = at.split('/')
    setAddress(Object.fromEntries(names.flatMap((n, i) => (n.startsWith(':') ? [[n.slice(1), got[i]]] : []))), at)
    return render(<Page id={page.id} />).container.querySelector(`[data-testid="page-${page.id}"]`) as HTMLElement | null
  },
  title: (root: HTMLElement) => root.querySelectorAll('[data-testid="title"]').length,
}
