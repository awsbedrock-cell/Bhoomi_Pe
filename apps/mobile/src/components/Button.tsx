import { Pressable, Text, View } from 'react-native'
import type { IconName } from '@shared/config/icons'
import { nav } from '@shared/lib/nav'
import type { StepsView } from '@shared/view/actions'
import type { ColorName } from '../theme/colors'
import { BAD, GOOD } from '@mobile/lib/look'
import Icon from './Icon'
import Modal from './Modal'

export type ButtonTone = 'primary' | 'secondary' | 'danger' | 'ghost'
const LOOK: Record<ButtonTone, [string, string, ColorName]> = {
  primary: ['bg-accent', 'text-ink', 'ink'],
  secondary: ['border-2 border-primary bg-surface-raised', 'text-primary-strong', 'primaryStrong'],
  danger: ['border-2 border-danger bg-surface-raised', 'text-danger', 'danger'],
  ghost: ['bg-muted', 'text-primary-strong', 'primaryStrong'],
}
type Props = { label?: string; tone?: ButtonTone; icon?: IconName; to?: string; onPress?: () => void; disabled?: boolean; wide?: boolean; steps?: StepsView; name?: string }
/** A full-width button for the thumb, or (`steps`) all buttons of a record with the sheet they open. */
export default function Button({ label = '', tone = 'primary', icon, to, onPress, disabled = false, wide = true, steps, name }: Props) {
  if (steps) {
    if (!steps.steps.length && !steps.message && !steps.problems.length) return null
    return (
      <View className="gap-s3">
        {steps.steps.map((s) => <Button key={s.key} name={s.key} label={s.label} icon={s.icon} tone={s.tone} onPress={() => steps.start(s)} />)}
        {steps.message ? <Text role="status" className={GOOD}>{steps.message}</Text> : null}
        {!steps.open && steps.problems.length ? <Text role="alert" className={BAD}>{steps.problems.join(' ')}</Text> : null}
        <Modal steps={steps} />
      </View>
    )
  }
  const [box, words, ink] = LOOK[tone]
  return (
    <Pressable testID={name} role={to ? 'link' : 'button'} aria-disabled={disabled} disabled={disabled} onPress={() => (to ? nav.go(to) : onPress?.())} className={`min-h-[52px] flex-row items-center justify-center gap-s2 rounded-pill px-s4 py-s3 ${box} ${wide ? '' : 'self-start'} ${disabled ? 'opacity-50' : ''}`}>
      {icon ? <Icon name={icon} size={20} color={ink} /> : null}
      <Text className={`shrink text-center text-base font-bold ${words}`}>{label}</Text>
    </Pressable>
  )
}
