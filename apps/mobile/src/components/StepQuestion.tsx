import { Text, View } from 'react-native'
import type { BlockProps, Ctx } from '@shared/view/types'
import { useQuestion } from '@shared/view/parts'
import { useDock } from '@mobile/lib/frame'
import { BAD, GOOD, SMALL } from '@mobile/lib/look'
import Button from './Button'
import ChoiceList from './ChoiceList'
import Field from './Field'

/** One question; its button waits at the bottom of the screen. */
export default function StepQuestion(p: BlockProps) {
  const q = useQuestion(p)
  const docked = (p.ctx as Ctx).page.layout === 'StepLayout'
  useDock(q.submit, docked && !q.hidden && q.form ? q.form.submit : null)
  if (q.hidden) return null
  return (
    <View className="gap-s6">
      {q.question ? <Text accessibilityRole="header" className="text-2xl font-extrabold leading-8 text-content">{q.question}</Text> : null}
      {q.help ? <Text className={SMALL}>{q.help}</Text> : null}
      {q.choices.length ? <ChoiceList big options={q.choices} value={q.picked} label={q.question} onPick={(v) => { const c = q.choices.find((x) => x.value === v); if (c) q.pick(c) }} /> : null}
      {q.none ? <Text className={SMALL}>{q.none}</Text> : null}
      {q.problem ? <Text role="alert" className={BAD}>{q.problem}</Text> : null}
      {q.form ? <Field form={q.form} /> : null}
      {q.form && !docked ? <Button name="submit" label={q.submit} onPress={q.form.submit} /> : null}
      {q.form?.message ? <Text role="status" className={GOOD}>{q.form.message}</Text> : null}
      <Button steps={q.links} />
    </View>
  )
}
