import { useState } from 'react'
import { Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useMatrix } from '@shared/view/parts'
import { SMALL, STRONG } from '@mobile/lib/look'
import Badge from './Badge'
import Card from './Card'
import Field from './Field'
import Icon from './Icon'

/** Pick a team, then read what it may open: a wide table does not fit a phone. */
export default function AccessMatrix(_: BlockProps) {
  const m = useMatrix()
  const [team, setTeam] = useState(m.roles[0]?.key ?? '')
  const at = Math.max(0, m.roles.findIndex((r) => r.key === team))
  return (
    <View className="gap-s4">
      <Card title={t('Which team opens which desk')}>
        <Field field={{ key: 'team', label: t('Team'), input: 'select', required: true, options: m.roles.map((r) => ({ value: r.key, label: r.label })) }} value={team} onChange={(v) => setTeam(String(v))} />
        {m.rows.map((r) => <View key={r.key} className="min-h-[44px] flex-row items-center justify-between border-b border-border py-s2"><Text className="flex-1 text-base text-content">{r.label}</Text>{r.may[at] ? <View className="flex-row gap-s1"><Icon name="check" size={18} color="success" /><Text className="font-bold text-success">{t('Yes')}</Text></View> : <Text className={SMALL}>{t('No')}</Text>}</View>)}
      </Card>
      <Card title={t('Sensitive rights')}>{m.rights.map((r) => <View key={r.id} className="gap-s1 border-b border-border py-s3"><Text className={STRONG}>{r.name}</Text>{r.strong ? <Badge tone="warning" text={t('Sensitive')} /> : null}<Text className={SMALL}>{r.roles}</Text></View>)}</Card>
    </View>
  )
}
