import type { ReactNode } from 'react'
import { useState } from 'react'
import { S } from '@shared/strings/en'
import { useRows } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Alert } from '../../components/ui/Alert'
import { EntityForm } from '../../components/entity/EntityForm'

/** One settings screen: edits the named fields of the single settings row; every change is recorded with who and when. */
export default function SettingsPage({ entity = 'appSetting', title, subtitle, fields, backTo }: { entity?: 'appSetting' | 'routingSetting'; title: ReactNode; subtitle?: ReactNode; fields: readonly string[]; backTo?: string }) {
  const { actor } = useSession()
  const row = useRows(entity)[0]
  const [saved, setSaved] = useState(false)
  return (
    <div className="max-w-2xl">
      <PageHeader backTo={backTo} backLabel={backTo ? S.common.back : undefined} title={title} subtitle={subtitle} />
      {saved ? <div className="mb-s4"><Alert tone="success">{S.brokerWork.saved}</Alert></div> : null}
      <Card>{row ? <EntityForm key={String(row.updatedAt ?? row.id)} entity={entity} actor={actor} initial={row} only={fields} staffView fixed={entity === 'appSetting' ? { updatedBy: actor.id ?? '' } : {}} submitLabel={S.common.save} onDone={() => setSaved(true)} /> : null}</Card>
    </div>
  )
}
