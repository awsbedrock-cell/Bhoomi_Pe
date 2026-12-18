/**
 * Staff-only read panels built from the store: financing demand report, requirement matches,
 * internal high-demand listings, and the role × screen / action permission matrix.
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ACCESS } from '../../config/access'
import { EMPLOYEE_ROLES } from '../../data/role'
import { REGISTRY, ENTITY_KEYS } from '../../store/registry'
import { useRows } from '../../store/store'
import { matchListings } from '../../store/workflows'
import { humanize, inr } from '../../lib/format'
import { S } from '../../strings/en'
import { Card, CardHeader } from '../ui/Card'
import { Table } from '../ui/Table'
import { SelectField } from '../ui/Field'
import { EmptyState } from '../ui/EmptyState'
import { refTitle } from './labels'

/** Financing demand by district and need (Financing Support FR-006 — reporting, no lender handoff). */
export function FinancingDemand() {
  const needs = useRows('financingNeed')
  const listings = useRows('listing')
  const groups = new Map<string, { id: string; district: string; signal: string; n: number; budget: number; handoff: number }>()
  for (const n of needs) {
    const district = String(listings.find((l) => l.id === n.listingId)?.district ?? '')
    const key = `${district}|${String(n.needSignal)}`
    const g = groups.get(key) ?? { id: key, district, signal: String(n.needSignal), n: 0, budget: 0, handoff: 0 }
    g.n += 1
    g.budget += Number(n.budget ?? 0)
    g.handoff += n.handoffCandidate ? 1 : 0
    groups.set(key, g)
  }
  const rows = [...groups.values()].sort((a, b) => b.n - a.n)
  return (
    <Card>
      <CardHeader title={S.admin.financingDemandTitle} subtitle={S.admin.financingDemandHint} />
      <Table
        rows={rows}
        empty={<EmptyState title={S.common.noRecords} />}
        columns={[
          { key: 'd', header: S.admin.colDistrict, render: (r) => (r.district ? refTitle('geography', r.district) : '—') },
          { key: 's', header: S.admin.colNeed, render: (r) => humanize(r.signal) },
          { key: 'n', header: S.admin.colCount, render: (r) => r.n },
          { key: 'b', header: S.admin.colBudget, render: (r) => (r.budget ? inr(r.budget) : '—') },
          { key: 'h', header: S.admin.colHandoff, render: (r) => r.handoff },
        ]}
      />
    </Card>
  )
}

/** Verified listings that fit a buyer requirement (CRM FR-003, FR-007). */
export function RequirementMatches() {
  const reqs = useRows('buyerRequirement')
  const [pick, setPick] = useState(reqs[0]?.id ?? '')
  const req = reqs.find((r) => r.id === pick)
  const matches = req ? matchListings(req) : []
  return (
    <Card>
      <CardHeader title={S.admin.matchesTitle} subtitle={S.admin.matchesHint} />
      <div className="mb-s4 w-80">
        <SelectField id="req-pick" label={S.admin.tabRequirements} value={pick} onChange={setPick} options={reqs.map((r) => r.id)} labels={Object.fromEntries(reqs.map((r) => [r.id, `${refTitle('buyerLead', r.leadId)} · ${humanize(r.landPurpose)}`]))} allowEmpty={false} />
      </div>
      <Table
        rows={matches}
        empty={<EmptyState title={S.admin.noMatches} />}
        columns={[
          { key: 't', header: S.admin.colListing, render: (l) => <Link className="text-primary hover:underline" to={`/listings/${l.id}`}>{String(l.title)}</Link> },
          { key: 'd', header: S.admin.colDistrict, render: (l) => refTitle('geography', l.district) },
          { key: 'p', header: S.admin.colBudget, render: (l) => (l.askingPriceInr ? inr(Number(l.askingPriceInr)) : '—') },
          { key: 'o', header: S.admin.colFit, render: (l) => (req && l.district !== req.preferredDistrict ? S.admin.fitOther : S.admin.fitPreferred) },
        ]}
      />
    </Card>
  )
}

/** Internal-only high-demand view (Seller Demand Signals FR-005 — never shown to buyers). */
export function HighDemand() {
  const snaps = useRows('demandSnapshot')
  const rows = [...snaps].sort((a, b) => Number(b.qualifiedLeadCount7d) + Number(b.visitRequestCount7d) - (Number(a.qualifiedLeadCount7d) + Number(a.visitRequestCount7d))).slice(0, 5)
  return (
    <Card>
      <CardHeader title={S.admin.highDemandTitle} subtitle={S.admin.highDemandHint} />
      <Table
        rows={rows}
        columns={[
          { key: 'l', header: S.admin.colListing, render: (r) => refTitle('listing', r.listingId) },
          { key: 'v', header: S.admin.colViews7d, render: (r) => Number(r.visitCount7d) },
          { key: 's', header: S.admin.colShortlists7d, render: (r) => Number(r.shortlistCount7d) },
          { key: 'q', header: S.admin.colLeads7d, render: (r) => Number(r.qualifiedLeadCount7d) },
          { key: 'r', header: S.admin.colVisits7d, render: (r) => Number(r.visitRequestCount7d) },
        ]}
      />
    </Card>
  )
}

/** Role × screen and role × action matrix, generated from config/access.ts and each entity's transition actors (User Onboarding FR-009). */
export function PermissionMatrix() {
  const roles = EMPLOYEE_ROLES as readonly string[]
  const screens = Object.entries(ACCESS).filter(([k]) => !['public', 'guests', 'account', 'buyer', 'seller', 'broker'].includes(k))
  const actions = ENTITY_KEYS.flatMap((k) => REGISTRY[k].meta.transitions.map((t) => ({ id: `${k}.${t.action}`, entity: REGISTRY[k].meta.label, label: t.label, actors: t.actors as readonly string[] }))).filter((a) => a.actors.some((r) => roles.includes(r)))
  const mark = (ok: boolean) => (ok ? '✓' : '·')
  return (
    <div className="space-y-s6">
      <Card>
        <CardHeader title={S.admin.matrixScreens} subtitle={S.admin.matrixHint} />
        <Table
          rows={screens.map(([k, v]) => ({ id: k, v: v as readonly string[] }))}
          columns={[{ key: 'k', header: S.admin.colScreen, render: (r) => humanize(r.id) }, ...roles.map((role) => ({ key: role, header: humanize(role), className: 'text-center', render: (r: { id: string; v: readonly string[] }) => mark(r.v.includes(role)) }))]}
        />
      </Card>
      <Card>
        <CardHeader title={S.admin.matrixActions} />
        <Table
          rows={actions}
          columns={[{ key: 'k', header: S.admin.colAction, render: (r) => `${r.entity} · ${r.label}` }, ...roles.map((role) => ({ key: role, header: humanize(role), className: 'text-center', render: (r: { actors: readonly string[] }) => mark(r.actors.includes(role)) }))]}
        />
      </Card>
    </div>
  )
}
