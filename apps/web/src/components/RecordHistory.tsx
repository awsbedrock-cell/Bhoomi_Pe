import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useHistory } from '@shared/view/records'
import Card from './Card'

export default function RecordHistory(p: BlockProps) {
  const h = useHistory(p)
  return (
    <Card title={h.title}>
      {h.lines.length ? <ol className="space-y-s3 border-l-2 border-border pl-s4">{h.lines.map((l) => <li key={l.id} className="text-sm"><p className="font-bold text-content">{l.what}{l.refused ? <span className="ml-s2 text-danger">{t('refused')}</span> : null}</p>{l.change ? <p className="text-content">{l.change}</p> : null}{l.note ? <p className="text-content">{l.note}</p> : null}<p className="text-content-subtle">{l.who} · {l.when}</p></li>)}</ol> : <p className="text-sm text-content-subtle">{h.empty}</p>}
    </Card>
  )
}
