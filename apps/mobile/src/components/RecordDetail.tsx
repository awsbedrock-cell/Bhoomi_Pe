import { Image, Pressable, Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { nav } from '@shared/lib/nav'
import { useDetail } from '@shared/view/records'
import { LINK, SMALL, STRONG } from '@mobile/lib/look'
import Badge from './Badge'
import Card from './Card'
import Icon from './Icon'

/** Label over value, one per line. */
export default function RecordDetail(p: BlockProps) {
  const d = useDetail(p)
  return (
    <Card title={d.title}>
      {d.records.map((r) => (
        <View key={r.id} className={d.single ? '' : 'border-b border-border pb-s3'}>
          {d.single ? null : (
            <Pressable role={r.to ? 'link' : undefined} disabled={!r.to} onPress={() => nav.go(r.to ?? '/')} className="min-h-[48px] flex-row items-center gap-s2">
              <Text className={`flex-1 ${r.to ? LINK : STRONG}`}>{r.title}</Text>{r.status ? <Badge {...r.status} /> : null}{r.to ? <Icon name="forward" size={18} color="contentSubtle" /> : null}
            </Pressable>
          )}
          {r.cells.map((c) => (
            <View key={c.key} className="gap-s1 py-s2">
              <Text className={SMALL}>{c.label}</Text>
              {c.picture ? <Image source={{ uri: c.picture }} accessibilityLabel={c.label} resizeMode="cover" className="h-48 w-full rounded-md" /> : c.to ? <Text role="link" onPress={() => nav.go(c.to ?? '/')} className={`${LINK} min-h-[44px]`}>{c.value}</Text> : <Text selectable className="text-base text-content">{c.value}</Text>}
            </View>
          ))}
        </View>
      ))}
      {d.records.length ? null : <Text className={SMALL}>{d.empty}</Text>}
    </Card>
  )
}
