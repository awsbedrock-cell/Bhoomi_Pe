import type { ReactNode } from 'react'
import { t } from '@shared/lib/i18n'
import type { Ctx } from '@shared/view/types'

/** One thing after another, full height. */
export default function FeedLayout({ slots, ctx }: { slots: Record<string, ReactNode[]>; ctx: Ctx }) {
  return <div className="space-y-s4"><h1 tabIndex={-1} className="sr-only">{t(ctx.page.title)}</h1>{slots.main}</div>
}
