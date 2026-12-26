import { useEffect, useState } from 'react'
import { subscribePending } from '@shared/lib/api'

/** Thin bar at the top of the window while any API request is in flight (minimum ~300 ms, no 1-frame flash). */
export function TopProgress() {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    let shownAt = 0
    let hideTimer: ReturnType<typeof setTimeout> | undefined
    const unsubscribe = subscribePending((n) => {
      if (n > 0) {
        if (hideTimer) clearTimeout(hideTimer)
        if (!shownAt) shownAt = Date.now()
        setVisible(true)
      } else if (shownAt) {
        const wait = Math.max(0, 300 - (Date.now() - shownAt))
        hideTimer = setTimeout(() => {
          shownAt = 0
          setVisible(false)
        }, wait)
      }
    })
    return () => {
      unsubscribe()
      if (hideTimer) clearTimeout(hideTimer)
    }
  }, [])
  return (
    <div aria-hidden="true" className={`pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 overflow-hidden transition-opacity ${visible ? 'opacity-100' : 'opacity-0'}`} data-testid="top-progress">
      <div className="h-full w-1/3 animate-[progress_1.1s_ease-in-out_infinite] bg-gradient-to-r from-primary to-accent" />
    </div>
  )
}
