import type { ReactNode } from 'react'

/** One question per screen: narrow column, the main button at the end. */
export default function StepLayout({ slots }: { slots: Record<string, ReactNode[]> }) {
  return <div className="mx-auto flex max-w-xl flex-col gap-s6 pt-s4">{slots.top}<div className="space-y-s6">{slots.main}</div>{slots.bottom?.length ? <div className="space-y-s3">{slots.bottom}</div> : null}</div>
}
