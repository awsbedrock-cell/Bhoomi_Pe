/** Button — primary (orange CTA), secondary (outlined), ghost (text). Same variant names as the web kit. */
import type { ReactNode } from 'react'
import { ActivityIndicator, Pressable, Text } from 'react-native'
import { colors } from '../../theme/colors'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

const box: Record<Variant, string> = {
  primary: 'bg-accent-strong',
  secondary: 'border border-border bg-surface-raised',
  ghost: 'bg-transparent',
  danger: 'bg-danger',
}
const label: Record<Variant, string> = {
  primary: 'text-on-accent',
  secondary: 'text-content',
  ghost: 'text-primary',
  danger: 'text-on-primary',
}

export function Button({ children, onPress, variant = 'primary', disabled = false, busy = false, className = '', testID, icon }: {
  children: ReactNode
  onPress?: () => void
  variant?: Variant
  disabled?: boolean
  busy?: boolean
  className?: string
  testID?: string
  icon?: ReactNode
}) {
  const off = disabled || busy
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: off }}
      disabled={off}
      onPress={onPress}
      className={`min-h-[48px] flex-row items-center justify-center gap-s2 rounded-pill px-s6 py-s3 ${box[variant]} ${off ? 'opacity-50' : ''} ${className}`}
    >
      {busy ? <ActivityIndicator color={variant === 'secondary' || variant === 'ghost' ? colors.primary : colors.onAccent} /> : icon}
      <Text className={`text-base font-bold ${label[variant]}`}>{children}</Text>
    </Pressable>
  )
}
