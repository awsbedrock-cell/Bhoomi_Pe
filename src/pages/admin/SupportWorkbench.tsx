import { Link } from 'react-router-dom'
import { useRows } from '../../store/store'
import { dateTime, humanize } from '../../lib/format'
import type { EntityRecord } from '../../lib/entity'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { StatusBadge } from '../../components/ui/Badge'
import { EmptyState } from '../../components/ui/EmptyState'
import { refTitle } from '../../components/domain/labels'

type Task = { id: string; group: string; title: string; status: unknown; when: unknown; to: string }

/** Support Portal Direction: one queue of what the system has prepared for a person to review and confirm. */
export default function SupportWorkbench() {
  const leads = useRows('buyerLead')
  const visits = useRows('siteVisit')
  const complaints = useRows('complaint')
  const followUps = useRows('leadFollowUp')
  const financing = useRows('financingNeed')
  const docReqs = useRows('documentAccessRequest')
  const mk = (group: string, to: string, title: (r: EntityRecord) => string, status: string, when: string) => (r: EntityRecord): Task => ({ id: `${group}-${r.id}`, group, title: title(r), status: r[status], when: r[when], to })
  const tasks: Task[] = [
    ...visits.filter((v) => ['REQUESTED', 'PENDING_READINESS'].includes(String(v.status))).map(mk(S.nav.adminSiteVisits, '/admin/site-visits', (r) => refTitle('listing', r.listingId), 'status', 'requestedSlotAt')),
    ...complaints.filter((c) => ['OPEN', 'REOPENED', 'PENDING_ACTION'].includes(String(c.status))).map(mk(S.nav.adminComplaints, '/admin/complaints', (r) => `${String(r.ticketNo)} · ${humanize(r.complaintType)}`, 'status', 'createdAt')),
    ...followUps.map(mk(S.nav.adminCrm, '/admin/crm', (r) => `${refTitle('buyerLead', r.leadId)} — ${String(r.note)}`, 'id', 'nextContactAt')),
    ...financing.filter((f) => f.status === 'PENDING_SUPPORT_CALL').map(mk(S.nav.adminBookings, '/admin/bookings', (r) => refTitle('buyerLead', r.leadId), 'status', 'createdAt')),
    ...docReqs.filter((d) => d.status === 'UNDER_REVIEW').map(mk(S.nav.adminDocuments, '/admin/documents', (r) => `${refTitle('listingDocument', r.docId)} · ${refTitle('listing', r.listingId)}`, 'status', 'requestedAt')),
    ...leads.filter((l) => l.status === 'ROUTING_FAILED').map(mk(S.nav.adminCrm, '/admin/crm', (r) => String(r.name), 'status', 'createdAt')),
  ].sort((a, b) => String(a.when).localeCompare(String(b.when)))

  return (
    <div>
      <PageHeader title={S.admin.supportTitle} subtitle={S.admin.supportSubtitle} />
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
