import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useSwitch } from '@shared/view/parts'
import ChoiceList from './ChoiceList'

export default function SwitchAccount(p: BlockProps) {
  const { items } = useSwitch(p)
  const options = items.map((i) => ({ value: i.key, label: i.label, text: i.text, icon: i.icon as never }))
  const run = (v: string | string[]) => items.find((i) => i.key === v)?.run()
  return options.length ? <ChoiceList big label={t('Continue as')} options={options} value={items.find((i) => i.on)?.key ?? ''} onPick={run} /> : null
}
