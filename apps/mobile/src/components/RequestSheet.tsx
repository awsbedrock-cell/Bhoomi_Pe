import { Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { useRequest } from '@shared/view/parts'
import { useDock } from '@mobile/lib/frame'
import { SMALL } from '@mobile/lib/look'
import Button from './Button'
import Card from './Card'

/** What a buyer can ask for; the first of them also waits at the bottom of the screen. */
export default function RequestSheet(p: BlockProps) {
  const r = useRequest(p)
  const first = p.entity === 'buyerLead' ? r.actions.steps[0] : undefined
  useDock(first?.label ?? '', first && !r.none ? () => r.actions.start(first) : null)
  if (!r.actions.steps.length && !r.none && !r.actions.message) return null
  return <Card title={r.title}>{r.none ? <Text className={SMALL}>{r.none}</Text> : <View className="gap-s3">{r.text ? <Text className={SMALL}>{r.text}</Text> : null}<Button steps={r.actions} /></View>}</Card>
}
