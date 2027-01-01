import { Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { useNotice } from '@shared/view/parts'
import { BODY, STRONG, TONE } from '@mobile/lib/look'
import Button from './Button'
import Icon from './Icon'

export default function Notice(p: BlockProps) {
  const n = useNotice(p)
  if (n.hidden) return null
  const tone = n.tone as keyof typeof TONE
  return (
    <View role={tone === 'danger' ? 'alert' : 'status'} className={`gap-s3 rounded-lg p-s4 ${TONE[tone] ?? TONE.info}`}>
      <View className="flex-row gap-s3">
        <Icon name={tone === 'success' ? 'check' : tone === 'info' ? 'bell' : 'shield'} color={tone === 'neutral' ? 'content' : tone} />
        <View className="flex-1 gap-s1">
          {n.title ? <Text className={STRONG}>{n.title}</Text> : null}
          {n.text ? <Text className={BODY}>{n.text}</Text> : null}
          {n.points.map((x) => <Text key={x} className={BODY}>•  {x}</Text>)}
        </View>
      </View>
      <Button steps={n.actions} />
    </View>
  )
}
