import { Pressable, Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { nav } from '@shared/lib/nav'
import { useDevices } from '@shared/view/parts'
import { LINK, SMALL, STRONG } from '@mobile/lib/look'
import Badge from './Badge'
import Card from './Card'

/** You are on the phone already: the list as it is here, and how the office sees it. */
export default function DevicePreview(p: BlockProps) {
  const d = useDevices(p)
  const office = (cells: string[], key: string, head = false) => <View key={key} className="flex-row border-b border-border">{cells.map((c, i) => <Text key={i} numberOfLines={1} className={`flex-1 p-1 text-xs ${head ? 'font-bold' : ''} text-content`}>{c}</Text>)}</View>
  return (
    <View className="gap-s4">
      <Card title={d.title}>
        {d.rows.map((r) => <Pressable key={r.id} role="link" onPress={() => nav.go(r.to)} className="min-h-[56px] gap-s1 border-b border-border py-s3"><Text className={LINK}>{r.title}</Text><Text className={SMALL}>{r.when}</Text>{r.status ? <Badge {...r.status} /> : null}</Pressable>)}
        <Text className={`${SMALL} pt-s3`}>{d.phone}</Text>
      </Card>
      <Card>
        {office(d.heads, 'head', true)}
        {d.rows.map((r) => office([r.title, r.when, r.status?.text ?? ''], r.id))}
        <Text className={`${STRONG} pt-s3`}>{d.desktop}</Text>
      </Card>
    </View>
  )
}
