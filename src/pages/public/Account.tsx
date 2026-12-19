import { useState } from 'react'
import { JOURNEYS, accountSpec } from '../../data/account'
import { db, useRecord } from '../../store/store'
import { useSession } from '../../store/session'
import { validateField } from '../../lib/validation'
import { fill, humanize } from '../../lib/format'
import { requestDeletion } from '../../store/workflows'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card, CardHeader } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { TextField } from '../../components/ui/Field'
import { Alert } from '../../components/ui/Alert'
import { StatusBadge } from '../../components/ui/Badge'
import { EmptyState } from '../../components/ui/EmptyState'
import { RecordDetail } from '../../components/entity/RecordDetail'

export default function Account() {
  const { persona, actor, isStaff } = useSession()
  const account = useRecord('account', persona.accountId)
  const [msg, setMsg] = useState('')
  const [phone, setPhone] = useState('')
  const [err, setErr] = useState('')

  if (isStaff) return <EmptyState title={S.account.title} body={S.account.staff} />
  if (!account) return <EmptyState title={S.account.title} body={S.account.guest} />

  const journeys = (account.journeys as string[]) ?? []

  return (
    <div>
      <PageHeader title={S.account.title} subtitle={S.account.subtitle} />
      {msg ? (
        <div className="mb-s4">
          <Alert tone="success">{msg}</Alert>
        </div>
      ) : null}
      <div className="grid gap-s6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title={S.account.profile} action={<StatusBadge value={account.status} />} />
          <RecordDetail entity="account" record={account} staffView={false} />
        </Card>
        <div className="space-y-s6">
          <Card>
            <CardHeader title={S.account.journeys} />
            <div className="mb-s4 flex flex-wrap gap-s2">
              {journeys.map((j) => (
                <StatusBadge key={j} value="ACTIVE" label={humanize(j)} />
              ))}
            </div>
            <div className="space-y-s2">
              {JOURNEYS.filter((j) => !journeys.includes(j)).map((j) => (
                <Button
                  key={j}
                  variant="secondary"
                  className="w-full"
                  onClick={() => {
                    const res = db.update('account', account.id, { journeys: [...journeys, j] }, actor)
                    if (res.ok) setMsg(S.account.journeyAdded)
                  }}
                >
                  {fill(S.account.addJourney, { journey: humanize(j).toLowerCase() })}
                </Button>
              ))}
            </div>
          </Card>
          <Card>
            <CardHeader title={S.account.changePhone} subtitle={S.account.changePhoneBody} />
            <form
              className="space-y-s3"
              noValidate
              onSubmit={(e) => {
                e.preventDefault()
                const v = validateField('mobile', phone, accountSpec.mobile)
                if (v) return setErr(v)
                if (db.all('account').some((a) => a.mobile === phone && a.id !== account.id)) return setErr(accountSpec.mobile.label + ' — ' + S.account.phoneTaken)
                const res = db.update('account', account.id, { mobile: phone }, actor)
                if (res.ok) {
                  setErr('')
                  setPhone('')
                  setMsg(S.account.phoneChanged)
                }
              }}
            >
              <TextField id="new-phone" label={S.account.newPhone} type="tel" inputMode="tel" value={phone} onChange={setPhone} error={err} />
              <Button type="submit" variant="secondary">
                {S.common.confirm}
              </Button>
            </form>
          </Card>
          <Card>
            <CardHeader title={S.account.deleteTitle} subtitle={S.account.deleteBody} />
            {account.deletionRequestedAt ? (
              <Alert tone="info">{S.account.deleteRequested}</Alert>
            ) : (
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  const res = requestDeletion(account.id, actor)
                  setErr(res.ok ? '' : res.errors.join(' '))
                  if (res.ok) setMsg(S.account.deleteRequested)
                }}
              >
                {S.account.deleteAction}
              </Button>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
