import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { brand } from '@shared/config/brand'
import { accountSpec } from '@shared/data/account'
import { validateField } from '@shared/lib/validation'
import { humanize } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { db, useRecord } from '@shared/store/store'
import { signOut, useSession } from '@shared/store/session'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { TextField } from '../../components/ui/Field'
import { Alert } from '../../components/ui/Alert'
import { StatusBadge } from '../../components/ui/Badge'
import { EmptyState } from '../../components/ui/EmptyState'
import { Icon, type IconName } from '../../components/ui/Icon'

function Row({ to, icon, label, hint, testId }: { to: string; icon: IconName; label: string; hint?: string; testId?: string }) {
  return (
    <Link to={to} data-testid={testId} className="flex items-center gap-s3 rounded-md px-s2 py-s3 hover:bg-muted">
      <span className="flex h-9 w-9 items-center justify-center rounded-pill bg-primary-soft text-primary">
        <Icon name={icon} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold text-content">{label}</span>
        {hint ? <span className="block text-sm text-content-subtle">{hint}</span> : null}
      </span>
      <Icon name="forward" className="h-4 w-4 text-content-subtle" />
    </Link>
  )
}

/** Profile: phone change, optional email, add a journey and delete account all start here (PD-026, PD-027). */
export default function Profile() {
  const { persona, actor, isStaff, isGuest } = useSession()
  const navigate = useNavigate()
  const account = useRecord('account', persona.accountId)
  const [email, setEmail] = useState(String(account?.email ?? ''))
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  if (isGuest) return <EmptyState title={S.profile.title} body={S.account.guest} action={<Link to="/signup/language" className="font-bold text-primary underline">{S.auth.signIn}</Link>} />
  if (isStaff || !account) {
    return (
      <div className="max-w-2xl">
        <PageHeader title={S.profile.title} subtitle={persona.label} />
        <Card>
          <p className="text-sm text-content-subtle">{S.profile.staffNote}</p>
          <Button variant="secondary" className="mt-s4" onClick={() => { signOut(); navigate('/') }}>
            {S.profile.signOut}
          </Button>
        </Card>
      </div>
    )
  }
  const journeys = (account.journeys as string[]) ?? []
  return (
    <div className="max-w-2xl space-y-s6">
      <PageHeader title={String(account.name)} subtitle={`+91 ${String(account.mobile)} · ${brand.languages.find((l) => l.code === account.language)?.label ?? account.language}`} actions={<StatusBadge value={account.status} />} />
      {msg ? <Alert tone="success">{msg}</Alert> : null}
      <Card>
        <h2 className="mb-s3 text-lg font-extrabold text-content">{S.profile.journeysTitle}</h2>
        <div className="flex flex-wrap gap-s2">
          {journeys.map((j) => (
            <StatusBadge key={j} value="ACTIVE" label={humanize(j)} />
          ))}
        </div>
      </Card>
      <Card padded={false} className="divide-y divide-border p-s2">
        <Row to="/account/journeys" icon="grid" label={S.profile.addJourney} testId="profile-add-journey" />
        <Row to="/account/phone" icon="phone" label={S.profile.changePhoneTitle} />
        <Row to="/notifications" icon="bell" label={S.nav.notifications} />
        <Row to="/account/delete" icon="close" label={S.profile.deleteTitle} />
      </Card>
      <Card>
        <form
          className="flex flex-wrap items-end gap-s3"
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            const v = email ? validateField('email', email, accountSpec.email) : null
            if (v) return setErr(v)
            const r = db.update('account', account.id, { email }, actor)
            setErr(r.ok ? '' : r.errors.join(' '))
            if (r.ok) setMsg(S.profile.emailSaved)
          }}
        >
          <div className="min-w-[14rem] flex-1">
            <TextField id="profile-email" label={S.profile.email} type="email" inputMode="email" value={email} onChange={setEmail} error={err || undefined} />
          </div>
          <Button type="submit" variant="secondary" size="sm">
            {S.profile.emailSave}
          </Button>
        </form>
      </Card>
      <Button variant="ghost" onClick={() => { signOut(); navigate('/') }}>
        {S.profile.signOut}
      </Button>
    </div>
  )
}
