/**
 * lib/match.ts — which rows a page shows. Copy verbatim into `src/lib/match.ts`.
 *
 * validation.ts reads `value` as written, so a page could not ask for "my own rows".
 * Pass makeMatcher(find) to makeRenderer as `matches`; `find` gives any row by its id.
 */
import { evalCondition, type Condition } from './validation.ts'
import type { Row } from './mock-api.ts'

type Bag = Record<string, unknown>

/**
 * evalCondition for page data, with these additions:
 *  - `value: 'ctx.params.id'` reads the page context, and 'ctx.params.id.listingId' follows the record it names
 *  - `field: 'listingId.sellerId.userId'` follows links between entities
 *  - a field that holds a list matches when the list has the value
 *  - `value: { list: 'claim', field: 'listingId', where }` is that field of every such claim, for `in` and `nin`
 */
export function makeMatcher(find: (id: string) => Row | undefined, rows: (entity: string, keep: (r: Row) => boolean) => Row[] = () => []) {
  const dig = (o: unknown, path: string): unknown => path.split('.').reduce<unknown>((x, k) => { const at = typeof x === 'string' ? find(x) : x; return at == null ? undefined : (at as Bag)[k] }, o)
  const follow = (record: Bag, path: string): unknown => {
    const [first, ...rest] = path.split('.')
    let v: unknown = record[first]
    for (const k of rest) {
      const next = typeof v === 'string' ? find(v) : (v as Bag | undefined)
      v = next == null ? undefined : (next as Bag)[k]
    }
    return v
  }
  const day = (x: unknown) => (typeof x === 'string' && /^\d{4}-\d\d-\d\d/.test(x) ? Date.parse(x) : x)
  return function matches(c: Condition, record: Bag, ctx: Bag = {}): boolean {
    if (c.all) return c.all.every((x) => matches(x, record, ctx))
    if (c.any) return c.any.some((x) => matches(x, record, ctx))
    if (c.not) return !matches(c.not, record, ctx)
    const field = c.field ?? 'id'
    let v = field.startsWith('ctx.') ? dig(ctx, field.slice(4)) : follow(record, field)
    let value = typeof c.value === 'string' && c.value.startsWith('ctx.') ? dig(ctx, c.value.slice(4)) : c.value
    if (value && typeof value === 'object' && 'list' in value) { const { list, field: f, where } = value as { list: string; field: string; where?: Condition }; value = rows(list, (r) => !where || matches(where, r, ctx)).map((r) => follow(r, f)) }
    if (Array.isArray(v) && (c.op === 'eq' || c.op === 'neq')) return v.includes(value) === (c.op === 'eq')
    if (Array.isArray(v) && Array.isArray(value) && (c.op === 'in' || c.op === 'nin')) return v.some((x) => (value as unknown[]).includes(x)) === (c.op === 'in')
    if (c.op && ['gt', 'gte', 'lt', 'lte'].includes(c.op)) { v = day(v); value = day(value) }
    return evalCondition({ field: 'v', op: c.op, value }, { v })
  }
}
