/**
 * Icon — draws a path from the shared icon set (config/icons.ts) as inline SVG, so icons render without an icon font.
 * Stroke uses currentColor, so color comes from token text classes.
 */
import { ICON_PATHS, type IconName } from '@shared/config/icons'

export type { IconName }


export function Icon({ name, className = 'h-5 w-5', filled = false }: { name: IconName; className?: string; filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d={ICON_PATHS[name]} />
    </svg>
  )
}
