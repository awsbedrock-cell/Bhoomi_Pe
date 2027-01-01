/**
 * lib/layout.ts — canonical page renderer: a page is data, not code.
 *
 * Copy verbatim into the site's `src/lib/layout.ts`. One page file,
 * `src/pages/<id>.json`, draws the same page on web, mobile and desktop:
 * it names a layout and says which component sits in which slot, fed by
 * which entity. Each target passes its own layouts and components, with
 * the same names. This file has no React import, so it runs anywhere.
 *
 *   const { renderPage } = makeRenderer({ h: createElement, pages, layouts, components, api, matches: makeMatcher(api.find) })   // lib/match.ts
 *   renderPage('listing-detail', { params: { id: 'l1' } })
 */
import type { Condition } from './validation'
import type { MockApi, Row } from './mock-api'

export type Block = {
  component: string
  entity?: string
  fields?: string[]
  /** Which rows to show. A value may be 'ctx.params.id' or 'ctx.user.id' (lib/match.ts). */
  where?: Condition
  /** Show the one row whose id is in this route parameter. */
  param?: string
  /** Plain settings, such as a strings key. Never business data. */
  props?: Record<string, unknown>
}
export type PageDef = { id: string; route: string; layout: string; slots: Record<string, Block[]> }
export type PageContext = { params?: Record<string, string>; user?: Record<string, unknown> } & Record<string, unknown>

/** What every component receives, on every target. */
export type BlockProps = {
  entity?: string
  fields: string[]
  rows: Row[]
  row?: Row
  api: MockApi
  ctx: PageContext
} & Record<string, unknown>

type Setup<Node> = {
  h: (type: any, props: any, ...children: any[]) => Node
  pages: PageDef[]
  layouts: Record<string, any>
  components: Record<string, any>
  api: MockApi
  matches: (condition: Condition, record: Record<string, unknown>, ctx?: Record<string, unknown>) => boolean
}

export function makeRenderer<Node>({ h, pages, layouts, components, api, matches }: Setup<Node>) {
  function renderBlock(block: Block, ctx: PageContext = {}, key: string | number = 0): Node {
    const component = components[block.component]
    if (!component) throw new Error(`layout: no component "${block.component}" on this target`)
    let rows: Row[] = []
    if (block.entity) {
      const id = block.param ? ctx.params?.[block.param] : undefined
      rows = api.list(block.entity, (r) => (!block.param || r.id === id) && (!block.where || matches(block.where, r, ctx)))
    }
    const fields = block.fields ?? (block.entity ? Object.keys(api.entity(block.entity).spec) : [])
    return h(component, { ...block.props, key, entity: block.entity, fields, rows, row: block.param ? rows[0] : undefined, api, ctx })
  }

  /** The layout receives one prop, `slots`: { slotName: rendered blocks }. */
  function renderPage(id: string, ctx: PageContext = {}): Node {
    const page = pages.find((p) => p.id === id)
    if (!page) throw new Error(`layout: no page "${id}"`)
    const layout = layouts[page.layout]
    if (!layout) throw new Error(`layout: no layout "${page.layout}" on this target`)
    const slots = Object.fromEntries(Object.entries(page.slots).map(([name, blocks]) => [name, blocks.map((b, i) => renderBlock(b, ctx, i))]))
    return h(layout, { slots, ctx })
  }
  return { renderPage, renderBlock }
}
