import { Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { useResult } from '@shared/view/parts'
import { BODY, STRONG, TONE } from '@mobile/lib/look'
import Button from './Button'
import Icon from './Icon'

export default function ResultMessage(p: BlockProps) {
  const r = useResult(p)
  if (r.hidden) return null
  const tone = r.tone as 'info' | 'success' | 'warning' | 'danger'
  return (
    <View role="status" className="gap-s4 pt-s6">
      <View className={`h-20 w-20 items-center justify-center self-center rounded-pill ${TONE[tone]}`}><Icon name={tone === 'success' ? 'check' : tone === 'danger' ? 'close' : 'bell'} size={36} color={tone} /></View>
      <Text accessibilityRole="header" className="text-center text-2xl font-extrabold text-content">{r.title}</Text>
      {r.text ? <Text className={`${BODY} text-center`}>{r.text}</Text> : null}
      {r.points.length ? (
        <View className="gap-s3 rounded-lg bg-muted p-s4">
          {r.pointsTitle ? <Text className={STRONG}>{r.pointsTitle}</Text> : null}
          {r.points.map((x, i) => <View key={x} className="flex-row gap-s3"><Text className="font-bold text-primary-strong">{i + 1}</Text><Text className={`${BODY} flex-1`}>{x}</Text></View>)}
        </View>
      ) : null}
      <Button steps={r.actions} />
    </View>
  )
}
