/** view/types.ts — what a page file and its parts look like. The same data draws web, phone and desktop. */
import type { Block, BlockProps, PageContext, PageDef } from '../lib/layout'
import type { Condition } from '../lib/validation'
import type { Row } from '../lib/mock-api'
import type { IconName } from '../config/icons'

export type { Block, BlockProps, Condition, Row }

/** The person using the page, as page conditions read it: `ctx.user.sellerId`. */
export type ViewUser = {
  id: string
  role: string
  name: string
  mobile: string
  sellerId: string
  brokerId: string
  employeeId: string
  sessionId: string
  isGuest: boolean
  isStaff: boolean
  /** The site is connected to the real platform. */
  live: boolean
}
export type Ctx = PageContext & { params: Record<string, string>; user: ViewUser; page: SitePage; /** This moment, for conditions on dates. */ now?: string; dayAgo?: string; soon?: string; resultDue?: string; confirmBy?: string }

export type SitePage = PageDef & {
  title: string
  /** A key of config/access.ts. */
  access: string
  /** Where the back arrow goes when there is no earlier page. */
  parent?: string
  /** The record the page is about: a missing one, or one of somebody else (`mine` fails), shows "not found". */
  record?: { entity: string; param: string; mine?: Condition }
}

/** An example of a part. `params` stands in for the route, for parts that show one record. */
export type Example = { name: string; block: Block; params?: Record<string, string> }

export type Option = { value: string; label: string; text?: string; icon?: IconName }
export type FieldKind = 'text' | 'textarea' | 'number' | 'money' | 'phone' | 'email' | 'select' | 'choice' | 'multi' | 'checkbox' | 'date' | 'datetime' | 'code' | 'password' | 'photo' | 'readonly'
export type FieldDef = {
  key: string
  label: string
  input: FieldKind
  /** The choices, or the name of a list in view/form.ts such as `@plans`. */
  options?: Option[]
  required?: boolean
  placeholder?: string
  help?: string
  max?: number
  /** Ask it only while this holds on what was answered before. */
  if?: Condition
}

/** A button as data. `do` names a function of store/handlers.ts; without it the button only goes `to` a page. */
export type Action = {
  label: string
  do?: string
  set?: Record<string, unknown>
  ask?: FieldDef[]
  /** The entity the questions belong to, when it is not the one of the block. */
  of?: string
  to?: string
  icon?: IconName
  tone?: 'primary' | 'secondary' | 'danger'
  /** Offer it only while this holds on the record. */
  show?: Condition
  /** A question to answer yes to before it runs. */
  confirm?: string
}

export type Values = Record<string, unknown>
/** Hands the answer on, at once or when the platform has answered. */
export const settle = (o: Outcome, next: (o: Outcome) => void): void => { if (o.ok && o.later) void o.later.then(next); else next(o) }
export type Outcome =
  | { ok: true; to?: string; message?: string; id?: string; /** The platform answers later (live mode). */ later?: Promise<Outcome> }
  | { ok: false; errors: string[]; fieldErrors: Record<string, string> }
