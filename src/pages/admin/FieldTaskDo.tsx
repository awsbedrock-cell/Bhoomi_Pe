import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { readImageAsDataUrl } from '../../lib/dom'
import { S } from '../../strings/en'
import { db, useRecord } from '../../store/store'
import { useSession } from '../../store/session'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { TextArea } from '../../components/ui/Field'
import { Alert, ErrorList } from '../../components/ui/Alert'
import { refTitle } from '../../components/entity/labels'

/** Do a field task: send a report with located photos; it goes to review before the owner sees it (Monitoring FR-004, BR-003). */
export default function FieldTaskDo() {
  const { id = '' } = useParams()
  const { persona, actor } = useSession()
  const navigate = useNavigate()
  const task = useRecord('monitoringFieldTask', id)
  const [notes, setNotes] = useState('')
  const [photos, setPhotos] = useState<string[]>([])
  const [errors, setErrors] = useState<string[]>([])
  if (!task) return <PageHeader backTo="/field/tasks" backLabel={S.common.back} title={S.common.notFound} />
  return (
    <div className="max-w-2xl space-y-s4">
      <PageHeader backTo="/field/tasks" backLabel={S.common.back} eyebrow={refTitle('listing', String(task.listingId))} title={S.ops.fieldTaskTitle} subtitle={S.ops.fieldTaskBody} />
      {task.status !== 'ASSIGNED' ? <Alert tone="info">{S.ops.fieldTaskSent}</Alert> : (
        <Card>
          <div className="grid gap-s4">
            <TextArea id="ft-notes" label={S.ops.fieldTaskNotes} value={notes} onChange={setNotes} required />
            <div className="grid grid-cols-3 gap-s2">{photos.map((p, n) => <img key={n} src={p} alt="" className="aspect-square rounded-md object-cover" />)}</div>
            <input type="file" accept="image/*" aria-label={S.seller.addPhoto} onChange={async (e) => { const f = e.target.files?.[0]; if (f) setPhotos([...photos, await readImageAsDataUrl(f, 640)]) }} />
            {errors.length ? <ErrorList title={S.common.fixErrors} errors={errors} /> : null}
            <Button onClick={() => {
              const today = new Date().toISOString()
              const r = db.create('fieldReport', { listingId: task.listingId, subscriptionId: task.subscriptionId, reportKind: String(task.kind), reportedBy: persona.employeeId, visitDate: today.slice(0, 10), statusFlags: ['OK'], geoCheck: 'UNKNOWN', fieldNotes: notes, summary: '', adminStatus: 'PENDING', reviewedBy: '', rejectReason: '', submittedAt: today, mediaRetainUntil: '', taskId: task.id }, actor)
              if (!r.ok) return setErrors([...r.errors, ...Object.values(r.fieldErrors)])
              photos.forEach((p, n) => db.create('fieldReportPhoto', { reportId: r.record.id, gcsPath: `gs://bhoomipe-private/field/${r.record.id}-${n + 1}.jpg`, geoLat: null, geoLng: null, geoAccuracyM: null, capturedAt: today, sha256: String(p.length), sizeBytes: p.length, contentType: 'image/jpeg', duplicateOfPhotoId: '', retentionUntil: '', purgedAt: '' }, actor))
              db.transition('monitoringFieldTask', task.id, 'submit', {}, actor)
              navigate('/field/tasks')
            }}>{S.ops.fieldTaskSend}</Button>
          </div>
        </Card>
      )}
    </div>
  )
}
