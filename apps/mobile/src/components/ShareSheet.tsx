import { Image, Text, View } from 'react-native'
import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useShare } from '@shared/view/parts'
import { imageSource } from '@mobile/lib/images'
import { GOOD, SMALL, STRONG } from '@mobile/lib/look'
import Button from './Button'
import Card from './Card'
import Field from './Field'

export default function ShareSheet(p: BlockProps) {
  const s = useShare(p)
  if (!s.card) return null
  return (
    <Card title={s.title}>
      <View className="gap-s3">
        {s.form ? (
          <>
            <View className="flex-row gap-s3 rounded-lg bg-muted p-s3"><Image source={imageSource(s.card.photo)} className="h-20 w-24 rounded-md" /><View className="flex-1"><Text className={STRONG}>{s.card.title}</Text><Text className={SMALL}>{s.card.place}</Text><Text className={STRONG}>{s.card.price}</Text></View></View>
            <Field form={s.form} />
            <Button name="submit" label={t('Share')} onPress={s.form.submit} />
            {s.form.message ? <Text role="status" className={GOOD}>{s.form.message}</Text> : null}
          </>
        ) : <View className="flex-row gap-s3"><View className="flex-1"><Button tone="secondary" label="WhatsApp" onPress={s.whatsapp} /></View><View className="flex-1"><Button tone="secondary" label={t('Copy the link')} onPress={s.copy} /></View></View>}
        {s.message ? <Text role="status" className={GOOD}>{s.message}</Text> : null}
        <Text className={SMALL}>{s.note}</Text>
      </View>
    </Card>
  )
}
