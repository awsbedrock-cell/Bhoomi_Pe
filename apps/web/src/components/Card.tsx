import type { ReactNode } from 'react'

/** A surface that groups things that belong together. */
export default function Card({ title = '', text = '', flush = false, children }: { title?: string; text?: string; flush?: boolean; children?: ReactNode }) {
  return (
    <section className={`overflow-hidden rounded-lg border border-border/60 bg-surface-raised shadow-card ${flush ? '' : 'p-s4 sm:p-s6'}`}>
      {title ? <h2 className={`font-display text-lg font-bold text-content ${flush ? 'px-s4 pt-s4' : 'mb-s3'}`}>{title}</h2> : null}
      {text ? <p className="text-sm text-content-subtle">{text}</p> : null}
      {children}
    </section>
  )
}
