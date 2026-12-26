/** Text kit — parallel names to web headings and body copy; token classes only. */
import type { ReactNode } from 'react'
import { Text } from 'react-native'

type P = { children: ReactNode; className?: string; testID?: string; numberOfLines?: number }

export const H1 = ({ children, className = '', testID }: P) => (
  <Text testID={testID} accessibilityRole="header" className={`text-3xl font-extrabold tracking-tight text-content ${className}`}>{children}</Text>
)
export const H2 = ({ children, className = '' }: P) => (
  <Text accessibilityRole="header" className={`text-xl font-extrabold text-content ${className}`}>{children}</Text>
)
export const Body = ({ children, className = '', numberOfLines }: P) => (
  <Text numberOfLines={numberOfLines} className={`text-base leading-6 text-content ${className}`}>{children}</Text>
)
export const Small = ({ children, className = '', numberOfLines, testID }: P) => (
  <Text testID={testID} numberOfLines={numberOfLines} className={`text-sm text-content-subtle ${className}`}>{children}</Text>
)
export const Eyebrow = ({ children, className = '' }: P) => (
  <Text className={`text-xs font-bold uppercase tracking-wide text-accent-ink ${className}`}>{children}</Text>
)
