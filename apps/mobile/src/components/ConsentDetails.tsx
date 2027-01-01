import { Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useConsent } from '@shared/view/parts'
import { BODY, SMALL, STRONG } from '@mobile/lib/look'
import Button from './Button'

export default function ConsentDetails(p: BlockProps) {
  const c = useConsent(p)
  if (c.hidden) return null
  const on = (part: string) => !c.part || c.part === part
  const line = (label: string, value: string) => <View key={label} className="gap-s1 border-b border-border pb-s3"><Text className={SMALL}>{label}</Text><Text className={STRONG}>{value}</Text></View>
  return (
    <View className="gap-s3">
      {on('what') ? <><Text accessibilityRole="header" className="text-xl font-extrabold text-content">{c.title}</Text>{c.fields.map((f) => line(f.label, f.value))}</> : null}
      {on('who') ? <>{line(t('With'), c.to)}{c.why ? line(t('Why'), c.why) : null}{line(t('Until'), c.until)}</> : null}
      {on('answer') ? <>{c.state ? <Text role="status" className={BODY}>{c.state}</Text> : null}<Button steps={c.actions} /><Text className={SMALL}>{c.note}</Text></> : null}
    </View>
  )
}
