import { Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { useStatus } from '@shared/view/records'
import { BODY } from '@mobile/lib/look'
import Badge from './Badge'
import Icon from './Icon'

/** The way so far, from top to bottom. */
export default function StatusSteps(p: BlockProps) {
  const s = useStatus(p)
  if (!s) return null
  return (
    <View className="gap-s3 rounded-lg border border-border bg-surface-raised p-s4">
      <Badge text={s.now} tone={s.tone} />
      {s.text ? <Text className={BODY}>{s.text}</Text> : null}
      {s.steps.length && !s.off ? s.steps.map((x, i) => (
        <View key={x.label} aria-selected={x.state === 'now'} className="flex-row gap-s3">
          <View className="items-center">
            <View className={`h-7 w-7 items-center justify-center rounded-pill ${x.state === 'done' ? 'bg-success' : x.state === 'now' ? 'bg-accent' : 'bg-muted'}`}>{x.state === 'done' ? <Icon name="check" size={16} color="onPrimary" /> : null}</View>
            {i < s.steps.length - 1 ? <View className={`h-5 w-1 ${x.state === 'done' ? 'bg-success' : 'bg-muted'}`} /> : null}
          </View>
          <Text className={`flex-1 pt-1 text-base ${x.state === 'now' ? 'font-bold text-content' : 'text-content-subtle'}`}>{x.label}</Text>
        </View>
      )) : null}
    </View>
  )
}
