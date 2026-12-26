import { useSession } from '@shared/store/session'
import { useRows } from '@shared/store/store'
import { S } from '@shared/strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card, CardHeader } from '../../components/ui/Card'
import { StatusBadge } from '../../components/ui/Badge'
import { TransitionActions } from '../../components/entity/TransitionActions'

export default function Roadmap() {
  const { actor } = useSession()
  const items = useRows('roadmapItem')
  return (
    <div>
      <PageHeader title={S.roadmap.title} subtitle={S.roadmap.subtitle} />
      <div className="grid gap-s4 lg:grid-cols-3">
        {items.map((i) => (
          <Card key={i.id}>
            <CardHeader title={String(i.title)} action={<StatusBadge value={i.activationStatus} />} />
            <p className="text-sm text-content-subtle">{String(i.summary)}</p>
            <p className="mt-s4 text-xs font-semibold uppercase tracking-wide text-content-subtle">{S.roadmap.guardrails}</p>
            <ul className="mt-s2 list-disc space-y-s1 pl-s4 text-sm text-content">
              {(i.guardrails as string[]).map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
            <div className="mt-s4">
              <TransitionActions entity="roadmapItem" record={i} actor={actor} />
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
