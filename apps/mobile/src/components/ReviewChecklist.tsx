import { Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { nav } from '@shared/lib/nav'
import { useChecklist } from '@shared/view/parts'
import { LINK, SMALL, STRONG } from '@mobile/lib/look'
import Card from './Card'
import Icon from './Icon'

const MARK = { ok: ['check', 'success'], warn: ['shield', 'warning'], bad: ['close', 'danger'] } as const
export default function ReviewChecklist(p: BlockProps) {
  const c = useChecklist(p)
  return (
    <Card title={c.title}>
      <Text role="status" className={`rounded-md p-s3 font-bold ${c.blocked.length ? 'bg-danger-soft text-danger' : 'bg-success-soft text-success'}`}>{c.blocked.length ? t('It cannot go live yet: {what}', { what: c.blocked.join(', ') }) : t('Nothing blocks this listing.')}</Text>
      {c.checks.map((x) => <View key={x.key} className="min-h-[48px] flex-row items-center gap-s3 border-b border-border py-s2"><Icon name={MARK[x.state][0]} color={MARK[x.state][1]} /><View className="flex-1"><Text className={STRONG}>{x.label}</Text>{x.to ? <Text role="link" onPress={() => nav.go(x.to)} className={LINK}>{x.text}</Text> : <Text className={SMALL}>{x.text}</Text>}</View></View>)}
      {c.before.length ? <View className="mt-s3 gap-s1 rounded-md bg-warning-soft p-s3"><Text className={STRONG}>{t('Changed since buyers last saw it')}</Text>{c.before.map((b) => <Text key={b} className="text-sm text-content">{b}</Text>)}</View> : null}
    </Card>
  )
}
