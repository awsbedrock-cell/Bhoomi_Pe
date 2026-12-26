/** Card, Badge, Alert, Empty, Row — the layout pieces every screen composes. */
import type { ReactNode } from 'react'
import { Pressable, Text, View } from 'react-native'
import { Icon, type IconName } from './Icon'

export const Card = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <View className={`rounded-lg border border-border bg-surface-raised p-s4 ${className}`}>{children}</View>
)

type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'primary'
const tones: Record<Tone, [string, string]> = {
  neutral: ['bg-neutral-soft', 'text-neutral'],
  success: ['bg-success-soft', 'text-success'],
  warning: ['bg-warning-soft', 'text-warning'],
  danger: ['bg-danger-soft', 'text-danger'],
  info: ['bg-info-soft', 'text-info'],
  primary: ['bg-primary-soft', 'text-primary-strong'],
}

export const Badge = ({ children, tone = 'neutral' }: { children: ReactNode; tone?: Tone }) => (
  <View className={`self-start rounded-pill px-s3 py-1 ${tones[tone][0]}`}>
    <Text className={`text-xs font-bold ${tones[tone][1]}`}>{children}</Text>
  </View>
)

export const Alert = ({ children, tone = 'info', testID }: { children: ReactNode; tone?: Tone; testID?: string }) => (
  <View testID={testID} accessibilityRole="alert" className={`rounded-md px-s4 py-s3 ${tones[tone][0]}`}>
    <Text className={`text-sm ${tones[tone][1]}`}>{children}</Text>
  </View>
)

export const Empty = ({ title, body }: { title: string; body?: string }) => (
  <View className="items-center gap-s2 rounded-lg border border-dashed border-border p-s8">
    <Text className="text-base font-bold text-content">{title}</Text>
    {body ? <Text className="text-center text-sm text-content-subtle">{body}</Text> : null}
  </View>
)

/** A tappable list row: icon, title, hint, chevron. */
export function Row({ title, hint, icon, onPress, testID, right }: { title: string; hint?: string; icon?: IconName; onPress?: () => void; testID?: string; right?: ReactNode }) {
  return (
    <Pressable testID={testID} accessibilityRole={onPress ? 'link' : undefined} onPress={onPress} className="flex-row items-center gap-s3 border-b border-border py-s3">
      {icon ? <Icon name={icon} color="primary" /> : null}
      <View className="flex-1">
        <Text className="text-base font-semibold text-content" numberOfLines={2}>{title}</Text>
        {hint ? <Text className="text-sm text-content-subtle" numberOfLines={2}>{hint}</Text> : null}
      </View>
      {right}
      {onPress ? <Icon name="forward" size={18} color="contentSubtle" /> : null}
    </Pressable>
  )
}

/** Label + value pair for record details. */
export const KeyValue = ({ label, value }: { label: string; value: string }) => (
  <View className="border-b border-border py-s2">
    <Text className="text-xs font-semibold text-content-subtle">{label}</Text>
    <Text className="text-base text-content">{value}</Text>
  </View>
)
