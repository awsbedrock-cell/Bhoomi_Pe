import { createElement, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { makeRenderer } from '@shared/lib/layout'
import { useLanguage } from '@shared/lib/i18n'
import { pages } from '@shared/pages'
import { playground } from '@shared/playground'
import { api, matches } from '@shared/store/api'
import { useSession } from '@shared/store/session'
import { pageOf, viewUser } from '@shared/view/context'
import type { Ctx } from '@shared/view/types'
import { components } from './components'
import { layouts } from './layouts'

const { renderBlock } = makeRenderer<ReactNode>({ h: createElement, pages, layouts, components, api, matches })
/** Every part on its own, with examples. `?only=Badge` shows one. */
export default function Playground() {
  useSession()
  useLanguage()
  const [query] = useSearchParams()
  const only = query.get('only')
  const ctx = (params: Record<string, string> = {}): Ctx => ({ params, user: viewUser(), page: pageOf('home-and-search') })
  return (
    <main className="app-canvas min-h-screen space-y-s8 p-s4 text-content">
      <h1 className="font-display text-2xl font-extrabold">Components</h1>
      {Object.entries(playground).filter(([name]) => !only || name === only).map(([name, examples]) => (
        <section key={name} id={name} data-component={name} className="space-y-s4">
          <h2 className="font-display text-xl font-bold">{name}</h2>
          {examples.map((e) => <div key={e.name} className="space-y-s2"><p className="text-sm text-content-subtle">{e.name}</p><div className="relative">{renderBlock(e.block, ctx(e.params))}</div></div>)}
        </section>
      ))}
    </main>
  )
}
