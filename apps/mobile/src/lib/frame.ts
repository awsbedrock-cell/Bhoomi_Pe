/** lib/frame.ts — what a page tells the frame around it: the title in the bar, and the one main button that stays at the bottom. */
import { createContext, useContext, useLayoutEffect, useRef } from 'react'

export type Bar = { title: string; back: (() => void) | null; language: boolean }
export type Dock = { label: string; disabled: boolean; press: () => void }
export type Frame = { setBar: (b: Bar | null) => void; setDock: (d: Dock | null) => void }
export const FrameContext = createContext<Frame>({ setBar: () => undefined, setDock: () => undefined })

/** PageHeader puts its title and its way back into the bar. */
export function useBar(title: string, back: (() => void) | null, language: boolean, show: boolean): void {
  const { setBar } = useContext(FrameContext)
  const latest = useRef(back)
  latest.current = back
  const canGoBack = Boolean(back)
  useLayoutEffect(() => {
    if (show) setBar({ title, back: canGoBack ? () => latest.current?.() : null, language })
  }, [title, canGoBack, language, show, setBar])
}
/** The main button of the screen, always in reach of the thumb. */
export function useDock(label: string, press: (() => void) | null, disabled = false): void {
  const { setDock } = useContext(FrameContext)
  const latest = useRef(press)
  latest.current = press
  const on = Boolean(press) && Boolean(label)
  useLayoutEffect(() => {
    if (!on) return
    setDock({ label, disabled, press: () => latest.current?.() })
    return () => setDock(null)
  }, [label, disabled, on, setDock])
}
