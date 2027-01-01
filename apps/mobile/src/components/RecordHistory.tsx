import { Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useHistory } from '@shared/view/records'
import { SMALL, STRONG } from '@mobile/lib/look'
import Card from './Card'

export default function RecordHistory(p: BlockProps) {
  const h = useHistory(p)
  return (
    <Card title={h.title}>
      {h.lines.map((l) => (
        <View key={l.id} className="gap-s1 border-l-4 border-border py-s2 pl-s3">
          <Text className={STRONG}>{l.what}{l.refused ? ` (${t('refused')})` : ''}</Text>
          {l.change ? <Text className={SMALL}>{l.change}</Text> : null}
          {l.note ? <Text className={SMALL}>{l.note}</Text> : null}
          <Text className="text-xs text-content-subtle">{l.who} · {l.when}</Text>
        </View>
      ))}
      {h.lines.length ? null : <Text className={SMALL}>{h.empty}</Text>}
    </Card>
  )
}
