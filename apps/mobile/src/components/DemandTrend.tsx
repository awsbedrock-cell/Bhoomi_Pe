import { Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useDemand } from '@shared/view/parts'
import { BODY, SMALL, STRONG } from '@mobile/lib/look'
import Button from './Button'
import Card from './Card'
import EmptyState from './EmptyState'
import Field from './Field'

export default function DemandTrend(p: BlockProps) {
  const d = useDemand(p)
  if (!d.trend) return <EmptyState title="No interest to show yet" text={d.empty} icon="heart" />
  const top = Math.max(d.trend.before, d.trend.now, 1)
  const bar = (label: string, n: number, look: string) => (
    <View className="gap-s1"><View className="flex-row justify-between"><Text className={SMALL}>{label}</Text><Text className={STRONG}>{n}</Text></View><View className="h-4 rounded-pill bg-muted"><View style={{ width: `${(n / top) * 100}%` }} className={`h-4 rounded-pill ${look}`} /></View></View>
  )
  return (
    <Card title={d.title}>
      <View className="gap-s4">
        {d.options.length > 1 ? <Field field={{ key: 'listing', label: t('Which land?'), input: 'select', options: d.options, required: true }} value={d.picked} onChange={(v) => d.pick(String(v))} /> : null}
        {d.counts.map((c) => <View key={c.label} className="flex-row items-center justify-between gap-s3 border-b border-border pb-s3"><View className="flex-1"><Text className={STRONG}>{c.label}</Text><Text className={SMALL}>{t('{n} this week', { n: c.week })}{c.band ? ` · ${c.band}` : ''}</Text></View><Text className="text-2xl font-extrabold text-content">{c.total}</Text></View>)}
        <Text className={STRONG}>{d.trend.text}</Text>
        {bar(t('Week before'), d.trend.before, 'bg-neutral')}
        {bar(t('This week'), d.trend.now, 'bg-primary')}
        <Text className={SMALL}>{d.peers}</Text>
        {d.nudge ? <View className="gap-s3 rounded-md bg-warning-soft p-s3"><Text className={BODY}>{d.nudge}</Text><Button steps={d.actions} /></View> : null}
        {d.ready ? <Text className="rounded-md bg-success-soft p-s3 text-base text-content">{d.ready}</Text> : null}
        <Text className={SMALL}>{d.fresh}</Text>
      </View>
    </Card>
  )
}
