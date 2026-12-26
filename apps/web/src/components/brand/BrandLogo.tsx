import { brand } from '@shared/config/brand'

/**
 * BhoomiPe wordmark — the pin-and-circles mark with the orange land base and "Bhoomi" in logo blue,
 * "Pe" in logo orange (redrawn from the onboarding prototype). Colors come from tokens via classes.
 */
export function BrandLogo({ className = 'h-8 w-auto', markOnly = false }: { className?: string; markOnly?: boolean }) {
  const [nameMain, nameEnd] = brand.wordmark
  return (
    <svg role="img" aria-label={brand.name} viewBox={markOnly ? '140 260 380 480' : '140 260 1730 480'} className={className}>
      <g className="fill-logo-blue">
        <circle cx="308" cy="360" r="92" />
      </g>
      <circle cx="308" cy="360" r="66" className="fill-surface-raised" />
      <circle cx="308" cy="360" r="42" className="fill-logo-blue" />
      <path d="M322 430a107 107 0 0 1 107 107c0 30-14 55-34 75L322 688l-75-76c-20-20-32-45-32-75a107 107 0 0 1 107-107z" className="fill-logo-blue" />
      <circle cx="322" cy="537" r="80" className="fill-surface-raised" />
      <circle cx="322" cy="537" r="52" className="fill-logo-blue" />
      <path d="M148 730l50-85h54l61 55v30zM331 730v-30l61-55h54l50 85z" className="fill-logo-orange" />
      {markOnly ? null : (
        <text x="555" y="626" textLength="1300" lengthAdjust="spacingAndGlyphs" fontWeight="600" fontSize="330" className="fill-logo-blue font-sans">
          {nameMain}
          <tspan className="fill-logo-orange">{nameEnd}</tspan>
        </text>
      )}
    </svg>
  )
}
