import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ACCESS, type AccessKey } from '@shared/config/access'
import { useSession } from '@shared/store/session'
import { REGISTRY, type EntityKey } from '@shared/store/registry'
import { TextField } from '../../components/ui/Field'
import { CardHeader } from '../../components/ui/Card'
import { TabbedEntityScreens } from '../../components/entity/TabbedEntityScreens'
import { EntityScreen } from '../../components/entity/EntityScreen'
import { db, useRows } from '@shared/store/store'
import { dateTime, humanize } from '@shared/lib/format'
import type { EntityRecord } from '@shared/lib/entity'
import { S } from '@shared/strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { StatusBadge } from '../../components/ui/Badge'
import { EmptyState } from '../../components/ui/EmptyState'
import { refTitle } from '@shared/lib/labels'

type Task = { id: string; group: string; title: string; status: unknown; when: unknown; to: string }

/** Which screen each searchable record type opens in, and the access key that screen needs. */
const SEARCHABLE: { entity: EntityKey; to: (id: string) => string; access: AccessKey }[] = [
  { entity: 'listing', to: (id) => `/admin/verification/${id}`, access: 'verification' },
  { entity: 'buyerLead', to: (id) => `/admin/crm/${id}`, access: 'crm' },
  { entity: 'complaint', to: (id) => `/admin/complaints/${id}`, access: 'complaints' },
  { entity: 'siteVisit', to: (id) => `/admin/site-visits/${id}`, access: 'siteVisits' },
  { entity: 'account', to: (id) => `/admin/accounts/${id}`, access: 'accounts' },
  { entity: 'seller', to: (id) => `/admin/kyc/${id}`, access: 'kyc' },
  { entity: 'broker', to: (id) => `/admin/kyc/brokers/${id}`, access: 'kyc' },
  { entity: 'paidServiceOrder', to: (id) => `/admin/payments/orders/${id}`, access: 'payments' },
  { entity: 'partnerReferral', to: (id) => `/admin/partners/referrals/${id}`, access: 'partners' },
]

/** Plain-words search across records, limited to what the signed-in role may open (Support Portal Direction FR-003). */
export function RecordSearch() {
  const { actor } = useSession()
  const [q, setQ] = useState('')
  const term = q.trim().toLowerCase()
  const allowed = SEARCHABLE.filter((s) => (ACCESS[s.access] as readonly string[]).includes(actor.role))
  const hits =
    term.length < 2
      ? []
      : allowed.flatMap((s) =>
          db
            .all(s.entity)
            .filter((r) => Object.values(r).some((v) => String(v ?? '').toLowerCase().includes(term)))
            .slice(0, 8)
            .map((r) => ({ id: `${s.entity}-${r.id}`, label: REGISTRY[s.entity].meta.label, title: refTitle(s.entity, r.id), status: r[REGISTRY[s.entity].meta.statusField ?? 'status'], to: s.to(r.id) })),
        )
  return (
    <Card className="mb-s6">
      <CardHeader title={S.admin.searchTitle} subtitle={S.admin.searchHint} />
      <div className="max-w-md">
        <TextField id="support-search" label={S.admin.searchTitle} value={q} onChange={setQ} placeholder={S.admin.searchPlaceholder} />
      </div>
      {term.length >= 2 ? (
        hits.length === 0 ? (
          <p className="mt-s3 text-sm text-content-subtle">{S.admin.searchNone}</p>
        ) : (
          <ul className="mt-s3 divide-y divide-border" data-testid="search-results">
            {hits.map((h) => (
              <li key={h.id}>
                <Link to={h.to} className="flex flex-wrap items-center gap-s3 py-s2 text-sm hover:bg-muted/60">
                  <span className="w-36 shrink-0 text-xs font-semibold uppercase tracking-wide text-content-subtle">{h.label}</span>
                  <span className="min-w-0 flex-1 text-content">{h.title}</span>
                  {h.status ? <StatusBadge value={h.status} /> : null}
                </Link>
              </li>
            ))}
          </ul>
        )
      ) : null}
    </Card>
  )
}

/** Support Portal Direction: one queue of what the system has prepared for a person to review and confirm. */
export default function SupportWorkbench() {
  const { actor } = useSession()
  const leads = useRows('buyerLead')
  const visits = useRows('siteVisit')
  const complaints = useRows('complaint')
  const followUps = useRows('leadFollowUp')
  const financing = useRows('financingNeed')
  const docReqs = useRows('documentAccessRequest')
  const mk = (group: string, to: string, title: (r: EntityRecord) => string, status: string, when: string) => (r: EntityRecord): Task => ({ id: `${group}-${r.id}`, group, title: title(r), status: r[status], when: r[when], to: to.replace(':id', r.id) })
  const tasks: Task[] = [
    ...visits.filter((v) => ['REQUESTED', 'PENDING_READINESS'].includes(String(v.status))).map(mk(S.nav.adminSiteVisits, '/admin/site-visits/:id', (r) => refTitle('listing', r.listingId), 'status', 'requestedSlotAt')),
    ...complaints.filter((c) => ['OPEN', 'REOPENED', 'PENDING_ACTION'].includes(String(c.status))).map(mk(S.nav.adminComplaints, '/admin/complaints/:id', (r) => `${String(r.ticketNo)} · ${humanize(r.complaintType)}`, 'status', 'createdAt')),
    ...followUps.map(mk(S.nav.adminCrm, '/admin/crm/follow-ups/:id', (r) => `${refTitle('buyerLead', r.leadId)} — ${String(r.note)}`, 'id', 'nextContactAt')),
    ...financing.filter((f) => f.status === 'PENDING_SUPPORT_CALL').map(mk(S.nav.adminBookings, '/admin/financing/:id', (r) => refTitle('buyerLead', r.leadId), 'status', 'createdAt')),
    ...docReqs.filter((d) => d.status === 'UNDER_REVIEW').map(mk(S.nav.adminDocuments, '/admin/document-requests/:id', (r) => `${refTitle('listingDocument', r.docId)} · ${refTitle('listing', r.listingId)}`, 'status', 'requestedAt')),
    ...leads.filter((l) => l.status === 'ROUTING_FAILED').map(mk(S.nav.adminCrm, '/admin/crm/:id', (r) => String(r.name), 'status', 'createdAt')),
  ].sort((a, b) => String(a.when).localeCompare(String(b.when)))

  return (
    <div>
      <PageHeader title={S.admin.supportTitle} subtitle={S.admin.supportSubtitle} />
      <RecordSearch />
      <TabbedEntityScreens
        tabs={[
          { id: 'q', path: '/staff/queue', label: S.admin.tabQueue, render: () => <TaskList tasks={tasks} /> },
          { id: 'rec', path: '/admin/recoveries', label: S.admin.tabRecovery, render: () => <EntityScreen entity="account" detailPath="/admin/recoveries/:id" actor={actor} staffView columns={['name', 'mobileDisplay', 'signInMethods', 'recoveryReason', 'status']} /> },
        ]}
      />
    </div>
  )
}

export function TaskList({ tasks }: { tasks: Task[] }) {
  return (
    <div>
      {tasks.length === 0 ? <EmptyState title={S.common.noRecords} /> : null}
      <Card padded={false}>
        <ul className="divide-y divide-border">
          {tasks.map((t) => (
            <li key={t.id}>
              <Link to={t.to} className="flex flex-wrap items-center gap-s3 px-s4 py-s3 hover:bg-muted/60">
                <span className="w-40 shrink-0 text-xs font-semibold uppercase tracking-wide text-content-subtle">{t.group}</span>
                <span className="min-w-0 flex-1 text-sm text-content">{t.title}</span>
                {String(t.status).includes('-') ? null : <StatusBadge value={t.status} />}
                <span className="text-xs text-content-subtle">{dateTime(t.when)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
