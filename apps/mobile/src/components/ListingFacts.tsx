import { Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useFacts } from '@shared/view/land'
import { BODY, H2, SMALL } from '@mobile/lib/look'
import Icon from './Icon'

export default function ListingFacts(p: BlockProps) {
  const f = useFacts(p)
  if (!f) return null
  return (
    <View className="gap-s4">
      <View className="gap-s1">
        <Text className="text-3xl font-extrabold text-content">{f.price}</Text>
        <Text className="text-base font-bold text-content">{f.size} · {f.place}</Text>
        <Text className={`text-sm font-bold ${f.verified.startsWith(t('Not live now')) ? 'text-warning' : 'text-success'}`}>{f.verified}{f.code ? ` · ${f.code}` : ''}</Text>
      </View>
      {f.compact ? null : (
        <>
          <View>{f.facts.map((x) => <View key={x.label} className="flex-row justify-between gap-s4 border-b border-border py-s3"><Text className={SMALL}>{x.label}</Text><Text className="shrink text-right text-base font-semibold text-content">{x.value}</Text></View>)}</View>
          {f.text ? <Text className={BODY}>{f.text}</Text> : null}
          <View className="gap-s2 rounded-lg bg-muted p-s4">
            <Text accessibilityRole="header" className={H2}>{t('What we checked')}</Text>
            {f.checks.map((c) => <View key={c.text} className="flex-row gap-s3"><Icon name={c.ok ? 'check' : 'close'} size={20} color={c.ok ? 'success' : 'contentSubtle'} /><Text className={`${BODY} flex-1`}>{c.text}</Text></View>)}
          </View>
          <Text className={SMALL}>{f.caution}</Text>
        </>
      )}
    </View>
  )
}
