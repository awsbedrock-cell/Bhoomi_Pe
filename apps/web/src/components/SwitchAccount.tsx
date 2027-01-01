import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useSwitch } from '@shared/view/parts'
import ChoiceList from './ChoiceList'

export default function SwitchAccount(p: BlockProps) {
  const s = useSwitch(p)
  if (!s.items.length) return null
  return <section className="space-y-s4"><ChoiceList big label={t('Continue as')} value={s.items.find((i) => i.on)?.key ?? ''} options={s.items.map((i) => ({ value: i.key, label: i.label, text: i.text, icon: i.icon as never }))} onPick={(v) => s.items.find((i) => i.key === v)?.run()} /></section>
}
