import { useEffect, type ReactNode } from 'react'
import { onKey } from '../../lib/dom'
import { S } from '@shared/strings/en'

export function Modal({ open, title, onClose, children, footer, wide = false }: { open: boolean; title: ReactNode; onClose: () => void; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  useEffect(() => (open ? onKey('Escape', onClose) : undefined), [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-overlay/50 p-0 sm:items-center sm:p-s4" role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : undefined}>
      <div className={`flex max-h-[92vh] w-full flex-col rounded-t-lg bg-surface-raised shadow-pop sm:rounded-lg ${wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'}`}>
        <div className="flex items-start justify-between gap-s4 border-b border-border px-s4 py-s3 sm:px-s6">
          <h2 className="font-display text-xl font-extrabold tracking-tight text-content">{title}</h2>
          <button type="button" onClick={onClose} className="rounded-md px-s2 py-s1 text-sm text-content-subtle hover:bg-muted" aria-label={S.common.close}>
            ✕
          </button>
        </div>
        <div className="overflow-y-auto px-s4 py-s4 sm:px-s6">{children}</div>
        {footer ? <div className="flex flex-wrap justify-end gap-s2 border-t border-border px-s4 py-s3 sm:px-s6">{footer}</div> : null}
      </div>
    </div>
  )
}
