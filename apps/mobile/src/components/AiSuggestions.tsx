import { Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { nav } from '@shared/lib/nav'
import { useAi } from '@shared/view/parts'
import { BODY, GOOD, LINK, SMALL, STRONG } from '@mobile/lib/look'
import Badge from './Badge'
import Button from './Button'
import Card from './Card'
import Modal from './Modal'

export default function AiSuggestions(p: BlockProps) {
  const a = useAi(p)
  return (
    <Card title={a.title}>
      <Text className={`${SMALL} mb-s3`}>{a.rule}</Text>
      {a.actions.message ? <Text role="status" className={GOOD}>{a.actions.message}</Text> : null}
      {a.items.map((i) => (
        <View key={i.id} className="gap-s2 border-b border-border py-s4">
          <View className="flex-row flex-wrap items-center gap-s2"><Text className={STRONG}>{i.kind}</Text>{i.state ? <Badge {...i.state} /> : null}</View>
          <Text className={BODY}>{i.text}</Text>
          <Text className={SMALL}>{[i.label, i.sources, ...i.evidence].join(' · ')}</Text>
          {i.to ? <Text role="link" onPress={() => nav.go(i.to ?? '/')} className={`${LINK} min-h-[44px] pt-s2`}>{i.land}</Text> : null}
          {i.answer ? <Text className={STRONG}>{i.answer}</Text> : null}
          {i.steps.map((s) => <Button key={s.key} name={s.key} tone="ghost" label={s.label} onPress={() => a.actions.start(s)} />)}
        </View>
      ))}
      {a.items.length ? null : <Text className={SMALL}>{a.empty}</Text>}
      <Modal steps={a.actions} />
    </Card>
  )
}
