import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { StepsView } from '@shared/view/actions'
import { t } from '@shared/lib/i18n'
import { focusInside, onKey, pageBody } from '../lib/dom'
import Button from './Button'
import Field from './Field'
import Icon from './Icon'

type Props = { title?: string; text?: string; open?: boolean; onClose?: () => void; children?: ReactNode; footer?: ReactNode; steps?: StepsView; still?: boolean }
/** Sheet from the bottom on a narrow screen, window on a wide one. `steps` shows the questions of the step that is open. */
export default function Modal({ title = '', text = '', open = true, onClose, children, footer, steps, still = false }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const step = steps?.open
  const shown = steps ? Boolean(step) : open
  const close = steps ? steps.close : onClose
  const latest = useRef(close)
  latest.current = close
  useEffect(() => {
    if (!shown || still) return
    const undo = focusInside(box.current)
    const off = onKey('Escape', () => latest.current?.())
    return () => { off(); undo() }
  }, [shown, still])
  if (!shown) return null
  const heading = step ? step.label : t(title)
  const body = (
    <div ref={box} role="dialog" aria-modal={!still} aria-label={heading} tabIndex={-1} className="flex max-h-[88vh] w-full max-w-lg flex-col rounded-t-lg bg-surface-raised shadow-pop outline-none sm:rounded-lg">
      <div className="flex items-start gap-s3 border-b border-border p-s4">
        <h2 className="flex-1 font-display text-lg font-bold text-content">{heading}</h2>
        {close ? <button type="button" onClick={close} aria-label={t('Close')} className="-m-s2 flex h-11 w-11 items-center justify-center rounded-pill text-content-subtle hover:bg-muted"><Icon name="close" /></button> : null}
      </div>
      <div className="space-y-s4 overflow-y-auto p-s4">
        {step?.confirm || text ? <p className="text-content">{step?.confirm || t(text)}</p> : null}
        {steps && step ? <Field form={{ ...steps, fields: step.fields }} /> : children}
      </div>
      {steps && step ? (
        <div className="flex flex-col-reverse gap-s3 border-t border-border p-s4 sm:flex-row sm:justify-end">
          <Button tone="ghost" label={t('Go back')} onPress={steps.close} />
          <Button tone={step.tone === 'danger' ? 'danger' : 'primary'} label={step.label} onPress={steps.send} name="confirm-step" />
        </div>
      ) : footer ? <div className="border-t border-border p-s4">{footer}</div> : null}
    </div>
  )
  // On the top of everything: inside the page, cards and the side menu would cover it.
  return still ? body : createPortal(<div className="fixed inset-0 z-50 flex items-end justify-center bg-overlay/60 sm:items-center sm:p-s4" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) close?.() }}>{body}</div>, pageBody())
}
