import { Text, View } from 'react-native'
import type { BlockProps, Ctx } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useOtpCheck } from '@shared/view/parts'
import { useDock } from '@mobile/lib/frame'
import { BAD, BODY, GOOD, SMALL } from '@mobile/lib/look'
import Button from './Button'
import Field from './Field'

export default function OtpCheck(p: BlockProps) {
  const o = useOtpCheck(p)
  const docked = (p.ctx as Ctx).page.layout === 'StepLayout'
  const ready = !o.missing && !o.hidden
  useDock(o.sent ? t('Check the code') : o.sendLabel, docked && ready && (o.sent || o.canSend) ? (o.sent ? o.check : () => o.send('SMS')) : null, o.sent && Boolean(o.locked))
  if (o.missing) return <View className="gap-s3"><Text className={BODY}>{o.missing.text}</Text><Button label={t('Enter my number')} onPress={o.missing.go} /></View>
  if (o.hidden) return null
  return (
    <View className="gap-s4">
      <View className="gap-s1"><Text accessibilityRole="header" className="text-2xl font-extrabold text-content">{o.title}</Text><Text className={SMALL}>{o.to}</Text></View>
      {o.sent ? <Field field={{ key: 'code', label: t('6-digit code'), input: 'code', required: true, max: 6 }} value={o.code} error={o.error} onChange={(v) => o.setCode(String(v))} /> : o.error ? <Text role="alert" className={BAD}>{o.error}</Text> : null}
      {o.locked ? <Text role="alert" className={BAD}>{o.locked}</Text> : null}
      {o.notice ? <Text role="status" className={GOOD}>{o.notice}</Text> : null}
      {o.left ? <Text className={SMALL}>{o.left}</Text> : null}
      {o.sent && !docked ? <Button name="check-code" label={t('Check the code')} onPress={o.check} disabled={Boolean(o.locked)} /> : null}
      {o.canSend && (o.sent || !docked) ? <Button name="send-code" tone={o.sent ? 'ghost' : 'primary'} label={o.sendLabel} onPress={() => o.send('SMS')} /> : null}
      {o.canCall && o.sent ? <Button tone="ghost" icon="phone" label={t('Call me with the code')} onPress={() => o.send('CALL')} /> : null}
      {o.change ? <Button tone="ghost" label={t('Change the number')} onPress={o.change} /> : null}
      <Text className={SMALL}>{o.demo}</Text>
    </View>
  )
}
