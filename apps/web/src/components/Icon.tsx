import { ICON_PATHS, type IconName } from '@shared/config/icons'

/** Icons by name, from the one shared set; the colour is the colour of the text around it. */
export default function Icon({ name = 'check', className = 'h-5 w-5', filled = false }: { name?: IconName | string; className?: string; filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`shrink-0 ${className}`} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d={ICON_PATHS[name as IconName] ?? ICON_PATHS.check} />
    </svg>
  )
}
