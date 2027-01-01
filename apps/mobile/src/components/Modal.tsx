import type { ReactNode } from 'react'
import { KeyboardAvoidingView, Modal as Sheet, Pressable, ScrollView, Text, View } from 'react-native'
import type { StepsView } from '@shared/view/actions'
import { t } from '@shared/lib/i18n'
import { BODY } from '@mobile/lib/look'
import Button from './Button'
import Field from './Field'
import Icon from './Icon'

type Props = { title?: string; text?: string; open?: boolean; onClose?: () => void; children?: ReactNode; footer?: ReactNode; steps?: StepsView; still?: boolean }
/** A sheet that comes up from the bottom. `steps` shows the questions of the step that is open. */
export default function Modal({ title = '', text = '', open = true, onClose, children, footer, steps, still = false }: Props) {
  const step = steps?.open
  const shown = steps ? Boolean(step) : open
  const close = steps ? steps.close : onClose
  if (!shown) return null
  const body = (
    <View role="dialog" aria-modal={!still} aria-label={step ? step.label : t(title)} className="max-h-[88%] w-full max-w-[640px] self-center rounded-t-lg bg-surface-raised">
      <View className="items-center pt-s2"><View className="h-1 w-10 rounded-pill bg-border" /></View>
      <View className="flex-row items-center gap-s2 px-s4 py-s2">
        <Text accessibilityRole="header" className="flex-1 text-lg font-bold text-content">{step ? step.label : t(title)}</Text>
        {close ? <Pressable role="button" accessibilityLabel={t('Close')} onPress={close} className="h-11 w-11 items-center justify-center"><Icon name="close" /></Pressable> : null}
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="gap-s4 px-s4 pb-s6">
        {step?.confirm || text ? <Text className={BODY}>{step?.confirm || t(text)}</Text> : null}
        {steps && step ? <Field form={{ ...steps, fields: step.fields }} /> : children}
      </ScrollView>
      {steps && step ? <View className="border-t border-border p-s4"><Button name="confirm-step" tone={step.tone === 'danger' ? 'danger' : 'primary'} label={step.label} onPress={steps.send} /></View> : footer ? <View className="border-t border-border p-s4">{footer}</View> : null}
    </View>
  )
  if (still) return body
  return (
    <Sheet transparent animationType="slide" visible onRequestClose={() => close?.()}>
      <KeyboardAvoidingView behavior="padding" className="flex-1 justify-end bg-overlay/60">
        <Pressable accessibilityLabel={t('Close')} onPress={() => close?.()} className="flex-1" />
        {body}
      </KeyboardAvoidingView>
    </Sheet>
  )
}
