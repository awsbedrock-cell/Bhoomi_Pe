import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { imagery } from '@shared/config/imagery'
import { ACCESS } from '@shared/config/access'
import { useSession } from '@shared/store/session'
import { derived, useRows } from '@shared/store/store'
import { dateTime, fill, humanize } from '@shared/lib/format'
import type { EntityRecord } from '@shared/lib/entity'
import { S } from '@shared/strings/en'
import { StatCard } from '../../components/ui/StatCard'
import { Card, CardHeader } from '../../components/ui/Card'
import { ButtonLink } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/Badge'
import { ListingCard } from '../../components/listing/ListingCard'
import { refTitle } from '@shared/lib/labels'

type Stat = { label: string; value: number | string; to: string }
type Action = { label: string; to: string }

function Banner({ name, role }: { name: string; role: string }) {
  return (
    <section className="relative -mt-s6 mb-s8 overflow-hidden rounded-lg bg-ink text-on-ink shadow-pop">
      <img src={imagery.dashboardBanner} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-overlay/90 via-overlay/60 to-overlay/20" />
      <div className="relative px-s6 py-s12 sm:px-s12">
        <p className="text-sm font-semibold text-accent-ink">{fill(S.dashboard.roleLabel, { role: humanize(role) })}</p>
        <span className="mt-s3 block h-px w-12 bg-accent" aria-hidden="true" />
        <h1 className="mt-s4 font-display text-3xl font-extrabold tracking-tight sm:text-5xl" data-testid="dashboard-greeting">
          {fill(S.dashboard.greeting, { name: name.split(' ')[0] })}
        </h1>
        <p className="mt-s3 max-w-xl text-on-ink/80">{S.dashboard.subtitle}</p>
      </div>
    </section>
  )
}

function Stats({ items }: { items: Stat[] }) {
  return (
    <div className="mb-s8 grid grid-cols-2 gap-s4 lg:grid-cols-4">
      {items.map((s) => (
        <StatCard key={s.label} label={s.label} value={s.value} to={s.to} />
      ))}
    </div>
  )
}

function Actions({ items }: { items: Action[] }) {
  return (
    <Card>
      <CardHeader title={S.dashboard.quickActions} />
      <div className="grid gap-s2">
        {items.map((a, i) => (
          <ButtonLink key={a.to} to={a.to} variant={i === 0 ? 'primary' : 'secondary'} className="justify-between">
            {a.label}
            <span aria-hidden="true">→</span>
          </ButtonLink>
        ))}
      </div>
    </Card>
  )
}

function Activity({ rows }: { rows: EntityRecord[] }) {
  return (
    <Card>
      <CardHeader title={S.dashboard.activity} />
      {rows.length === 0 ? <p className="text-sm text-content-subtle">{S.dashboard.noActivity}</p> : null}
      <ol className="space-y-s4">
        {rows.slice(0, 6).map((r) => (
          <li key={r.id} className="flex gap-s3">
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-pill bg-accent" aria-hidden="true" />
            <div className="min-w-0">
              <p className="truncate text-sm text-content">
                {humanize(String(r.action).split('.').pop())} · {refTitle(String(r.targetType), r.targetId)}
              </p>
              <p className="text-xs text-content-subtle">
                {dateTime(r.createdAt)} {r.toState ? '· ' : ''}
                {r.toState ? humanize(r.toState) : ''}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  )
}

function Layout({ main, side }: { main: ReactNode; side: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-s6 lg:grid-cols-3">
      <div className="min-w-0 space-y-s6 lg:col-span-2">{main}</div>
      <div className="min-w-0 space-y-s6">{side}</div>
    </div>
  )
}

/** Role-aware home for a signed-in person: what needs them, quick actions, recent activity. */
export default function Dashboard() {
  const { persona } = useSession()
  const listings = useRows('listing')
  const media = useRows('mediaAsset')
  const saves = useRows('savedListing')
  const leads = useRows('buyerLead')
  const visits = useRows('siteVisit')
  const milestones = useRows('transactionMilestone')
  const sellers = useRows('seller')
  const brokers = useRows('broker')
  const demand = useRows('demandSnapshot')
  const claims = useRows('attributionClaim')
  const deals = useRows('deal')
  const payouts = useRows('commissionPayout')
  const audit = useRows('auditLog')
  const complaints = useRows('complaint')
  const refunds = useRows('refundCase')
  const reports = useRows('fieldReport')
  const cover = (id: unknown) => media.find((m) => m.listingId === id && m.reviewStatus === 'APPROVED')
  const account = persona.accountId
  const name = persona.label.split(' — ')[0]
  const live = listings.filter((l) => l.status === 'VERIFIED')

  if (persona.role === 'SELLER') {
    const seller = sellers.find((s) => s.accountId === account)
    const mine = listings.filter((l) => seller && l.sellerId === seller.id)
    const ids = new Set(mine.map((l) => l.id))
    const interest = demand.filter((d) => ids.has(String(d.listingId))).reduce((n, d) => n + Number(d.qualifiedLeadCount7d) + Number(d.visitRequestCount7d), 0)
    return (
      <div>
        <Banner name={name} role={persona.role} />
        <Stats
          items={[
            { label: S.dashboard.live, value: mine.filter((l) => l.status === 'VERIFIED').length, to: '/seller/listings' },
            { label: S.dashboard.inReview, value: mine.filter((l) => ['SUBMITTED', 'UNDER_REVIEW'].includes(String(l.status))).length, to: '/seller/listings' },
            { label: S.dashboard.actionNeeded, value: mine.filter((l) => l.status === 'PENDING_INFO').length, to: '/seller/listings' },
            { label: S.dashboard.interest7d, value: interest, to: '/seller/demand' },
          ]}
        />
        <Layout
          main={
            <Card>
              <CardHeader title={S.dashboard.myListings} action={<StatusBadge value={seller?.kycStatus} />} />
              <ul className="divide-y divide-border">
                {mine.map((l) => (
                  <li key={l.id}>
                    <Link to={`/seller/listings/${l.id}`} className="flex items-center gap-s4 py-s3 hover:bg-muted/50">
                      <span className="h-12 w-16 shrink-0 overflow-hidden rounded-md bg-map-land">
                        <img src={String(cover(l.id)?.thumbSrc ?? imagery.listingFallback[mine.indexOf(l) % imagery.listingFallback.length])} alt="" className={`h-full w-full object-cover ${cover(l.id) ? '' : 'opacity-60 grayscale-[40%]'}`} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-display text-base text-content">{String(l.title)}</span>
                        <span className="text-xs text-content-subtle">{String(l.listingId || l.id)}</span>
                      </span>
                      <StatusBadge value={l.status} label={String(derived('listing', l).sellerStatusLabel)} />
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          }
          side={
            <>
              <Actions items={[{ label: S.nav.sellerNew, to: '/seller/listings/new' }, { label: S.nav.sellerDocuments, to: '/seller/documents' }, { label: S.nav.sellerDemand, to: '/seller/demand' }, { label: S.nav.sellerHome, to: '/seller' }]} />
              <Activity rows={audit.filter((a) => ids.has(String(a.targetId)))} />
            </>
          }
        />
      </div>
    )
  }

  if (persona.role === 'BROKER') {
    const broker = brokers.find((b) => b.accountId === account)
    const bid = broker?.id
    return (
      <div>
        <Banner name={name} role={persona.role} />
        <Stats
          items={[
            { label: S.dashboard.kyc, value: humanize(broker?.status ?? '—'), to: '/broker' },
            { label: S.dashboard.claims, value: claims.filter((c) => c.brokerId === bid).length, to: '/broker/claims' },
            { label: S.dashboard.deals, value: deals.filter((d) => d.brokerId === bid && d.status === 'ACTIVE').length, to: '/broker/deals' },
            { label: S.dashboard.payouts, value: payouts.filter((p) => p.brokerId === bid && p.status !== 'PAID').length, to: '/broker/payouts' },
          ]}
        />
        <Layout
          main={
            <>
              <h2 className="font-display text-2xl text-content">{S.dashboard.pickedForYou}</h2>
              <div className="grid gap-s6 sm:grid-cols-2">
                {live.filter((l) => !broker || l.district === broker.operatingDistrict).slice(0, 2).map((l) => (
                  <ListingCard key={l.id} listing={l} cover={cover(l.id)} />
                ))}
              </div>
            </>
          }
          side={
            <>
              <Actions items={[{ label: S.broker.newClaim, to: '/broker/claims' }, { label: S.nav.brokerShare, to: '/broker/share' }, { label: S.nav.brokerDeals, to: '/broker/deals' }, { label: S.nav.brokerPayouts, to: '/broker/payouts' }]} />
              <Activity rows={audit.filter((a) => claims.some((c) => c.brokerId === bid && c.id === a.targetId))} />
            </>
          }
        />
      </div>
    )
  }

  if (persona.role === 'BUYER') {
    const mySaves = saves.filter((s) => s.buyerId === account && !s.deletedAt)
    const savedListings = mySaves.map((s) => listings.find((l) => l.id === s.listingId)).filter((l): l is EntityRecord => Boolean(l && l.status === 'VERIFIED'))
    const picks = savedListings.length ? savedListings : live
    return (
      <div>
        <Banner name={name} role={persona.role} />
        <Stats
          items={[
            { label: S.dashboard.saved, value: mySaves.length, to: '/buyer/saved' },
            { label: S.dashboard.requests, value: leads.filter((l) => l.buyerAccountId === account && l.status !== 'CLOSED').length, to: '/buyer/requests' },
            { label: S.dashboard.visits, value: visits.filter((v) => v.buyerId === account).length, to: '/buyer/requests' },
            { label: S.dashboard.bookings, value: milestones.filter((m) => m.buyerId === account && !['CLOSED', 'DROPPED'].includes(String(m.stage))).length, to: '/buyer/bookings' },
          ]}
        />
        <Layout
          main={
            <>
              <h2 className="font-display text-2xl text-content">{savedListings.length ? S.dashboard.saved : S.dashboard.pickedForYou}</h2>
              <div className="grid gap-s6 sm:grid-cols-2">
                {picks.slice(0, 4).map((l) => (
                  <ListingCard key={l.id} listing={l} cover={cover(l.id)} />
                ))}
              </div>
            </>
          }
          side={
            <>
              <Actions items={[{ label: S.nav.search, to: '/search' }, { label: S.nav.buyerRequests, to: '/buyer/requests' }, { label: S.nav.buyerBookings, to: '/buyer/bookings' }, { label: S.nav.buyerFinancing, to: '/buyer/financing' }]} />
              <Activity rows={audit.filter((a) => leads.some((l) => l.buyerAccountId === account && l.id === a.targetId))} />
            </>
          }
        />
      </div>
    )
  }

  // Staff
  const staffActions = [
    { label: S.nav.adminOverview, to: '/admin', access: 'adminOverview' },
    { label: S.nav.adminSupport, to: '/admin/support', access: 'support' },
    { label: S.nav.adminVerification, to: '/admin/verification', access: 'verification' },
    { label: S.nav.adminPayments, to: '/admin/payments', access: 'payments' },
    { label: S.nav.adminBrokers, to: '/admin/brokers', access: 'brokers' },
    { label: S.nav.adminAccess, to: '/admin/access', access: 'access' },
  ] as const
  const queues: Stat[] = [
    { label: S.admin.queues.verification, value: listings.filter((l) => ['SUBMITTED', 'UNDER_REVIEW'].includes(String(l.status))).length, to: '/admin/verification' },
    { label: S.admin.queues.visits, value: visits.filter((v) => ['REQUESTED', 'PENDING_READINESS'].includes(String(v.status))).length, to: '/admin/site-visits' },
    { label: S.admin.queues.complaints, value: complaints.filter((c) => !['CLOSED', 'MERGED'].includes(String(c.status))).length, to: '/admin/complaints' },
    { label: S.admin.queues.refunds, value: refunds.filter((r) => ['REQUESTED', 'UNDER_REVIEW'].includes(String(r.status))).length, to: '/admin/payments' },
  ]
  return (
    <div>
      <Banner name={name} role={persona.role} />
      <Stats items={queues} />
      <Layout
        main={
          <Card>
            <CardHeader title={S.admin.queues.fieldReports} action={<ButtonLink to="/admin/monitoring" variant="secondary" size="sm">{S.dashboard.continueTo}</ButtonLink>} />
            <ul className="divide-y divide-border">
              {reports.filter((r) => r.adminStatus === 'PENDING').map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-s3 py-s3 text-sm">
                  <span className="truncate text-content">{refTitle('listing', r.listingId)}</span>
                  <StatusBadge value={r.adminStatus} />
                </li>
              ))}
            </ul>
          </Card>
        }
        side={
          <>
            <Actions items={staffActions.filter((a) => (ACCESS[a.access] as readonly string[]).includes(persona.role))} />
            <Activity rows={audit} />
          </>
        }
      />
    </div>
  )
}
