import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AUDIT_RESULTS } from '@shared/data/auditLog'
import { downloadText } from '../../lib/dom'
import { fill, humanize } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { db, useRows } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { SelectField, TextField } from '../../components/ui/Field'
import { Alert } from '../../components/ui/Alert'
import { EntityTable } from '../../components/entity/EntityTable'

const COLS = ['createdAt', 'actorLabel', 'actorRole', 'action', 'targetType', 'targetId', 'fromState', 'toState', 'result'] as const

/** Search and filter the audit log; every export is itself recorded (Admin RBAC & Audit FR-006, AuditExport). */
export default function AuditLogSearch() {
  const { actor } = useSession()
  const navigate = useNavigate()
  const rows = useRows('auditLog')
  const [who, setWho] = useState('')
  const [action, setAction] = useState('')
  const [result, setResult] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [msg, setMsg] = useState('')
  const hits = useMemo(() => rows.filter((r) =>
    (!who || String(r.actorLabel ?? '').toLowerCase().includes(who.toLowerCase())) &&
    (!action || String(r.action ?? '').toLowerCase().includes(action.toLowerCase())) &&
    (!result || r.result === result) &&
    (!from || String(r.createdAt) >= from) &&
    (!to || String(r.createdAt).slice(0, 10) <= to)), [rows, who, action, result, from, to])
  return (
    <div>
      <PageHeader title={S.ops.auditSearchTitle} subtitle={S.ops.auditSearchBody} actions={<Button variant="secondary" size="sm" onClick={() => {
        const csv = [COLS.join(','), ...hits.map((r) => COLS.map((c) => `"${String(r[c] ?? '').replace(/"/g, '""')}"`).join(','))].join('\n')
        downloadText(`audit-${new Date().toISOString().slice(0, 10)}.csv`, csv)
        db.create('auditExport', { requestedBy: actor.id ?? '', filter: JSON.stringify({ who, action, result, from, to }), reason: 'Audit log export from the search screen', rowCount: hits.length, gcsPath: '', createdAt: new Date().toISOString() }, actor)
        setMsg(fill(S.ops.auditExported, { count: hits.length }))
      }}>{S.ops.auditExport}</Button>} />
      <Card className="mb-s4">
        <div className="grid gap-s3 sm:grid-cols-2 lg:grid-cols-5">
          <TextField id="au-who" label={S.ops.auditActor} value={who} onChange={setWho} />
          <TextField id="au-action" label={S.ops.auditAction} value={action} onChange={setAction} />
          <SelectField id="au-result" label={S.ops.auditResult} value={result} onChange={setResult} options={AUDIT_RESULTS} labels={Object.fromEntries(AUDIT_RESULTS.map((r) => [r, humanize(r)]))} />
          <TextField id="au-from" label={S.ops.auditFrom} type="date" value={from} onChange={setFrom} />
          <TextField id="au-to" label={S.ops.auditTo} type="date" value={to} onChange={setTo} />
        </div>
      </Card>
      {msg ? <div className="mb-s4"><Alert tone="success">{msg}</Alert></div> : null}
      <Card padded={false}>
        <EntityTable entity="auditLog" rows={hits} columns={[...COLS]} onOpen={(r) => navigate(`/admin/audit/${r.id}`)} />
      </Card>
    </div>
  )
}
