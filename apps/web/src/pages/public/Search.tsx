import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PROPERTY_TYPES } from '@shared/data/listing'
import { db, useRows, type Actor } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { SelectField, TextField } from '../../components/ui/Field'
import { Tabs } from '../../components/ui/Tabs'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Alert, ErrorList } from '../../components/ui/Alert'
import { ListingCard } from '../../components/listing/ListingCard'
import { PlotMap } from '../../components/listing/PlotMap'

const SORTS = ['newest', 'priceLow', 'priceHigh'] as const
const SORT_LABELS: Record<string, string> = { newest: S.search.sortNewest, priceLow: S.search.sortPriceLow, priceHigh: S.search.sortPriceHigh }

function InterestCapture({ query, actor, sessionId }: { query: string; actor: Actor; sessionId: string }) {
  const [mobile, setMobile] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  const [done, setDone] = useState(false)
  if (done) return <Alert tone="success">{S.search.interestThanks}</Alert>
  return (
    <Card>
      <h2 className="font-semibold text-content">{S.search.noResults}</h2>
      <p className="mt-s1 text-sm text-content-subtle">{fill(S.search.noResultsBody, { query })}</p>
      <form
        className="mt-s4 flex flex-col gap-s3 sm:flex-row sm:items-end"
        onSubmit={(e) => {
          e.preventDefault()
          const res = db.create('interestLead', { mobile, locationQuery: query, sessionId }, actor)
          if (res.ok) setDone(true)
          else setErrors([...res.errors, ...Object.values(res.fieldErrors)])
        }}
      >
        <div className="flex-1">
          <TextField id="interest-mobile" label={S.search.mobileLabel} type="tel" inputMode="tel" value={mobile} onChange={setMobile} />
        </div>
        <Button type="submit">{S.search.interestCta}</Button>
      </form>
      <div className="mt-s3">
        <ErrorList title={S.common.errorsTitle} errors={errors} />
      </div>
    </Card>
  )
}

export default function Search() {
  const [params, setParams] = useSearchParams()
  const { actor, guestSessionId } = useSession()
  const listings = useRows('listing')
  const geos = useRows('geography')
  const media = useRows('mediaAsset')
  const [q, setQ] = useState(params.get('q') ?? '')
  const [type, setType] = useState('')
  const [min, setMin] = useState('')
  const [max, setMax] = useState('')
  const [sort, setSort] = useState<string>('newest')
  const [view, setView] = useState('list')

  const suggestions = q.trim().length >= 2 ? geos.filter((g) => String(g.normalisedName).includes(q.trim().toLowerCase())).slice(0, 8) : []

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const geoMatch = new Set(geos.filter((g) => needle && String(g.normalisedName).includes(needle)).flatMap((g) => [g.id, ...geos.filter((c) => c.parentId === g.id).map((c) => c.id)]))
    const rows = listings.filter((l) => {
      if (l.status !== 'VERIFIED') return false
      if (needle && !(geoMatch.has(String(l.district)) || geoMatch.has(String(l.taluka)) || String(l.locationText).toLowerCase().includes(needle) || String(l.village).toLowerCase().includes(needle))) return false
      if (type && l.propertyType !== type) return false
      const price = l.priceVisible && l.askingPriceInr ? Number(l.askingPriceInr) : null
      if (min && (price == null || price < Number(min))) return false
      if (max && (price == null || price > Number(max))) return false
      return true
    })
    const price = (l: (typeof rows)[number]) => (l.priceVisible && l.askingPriceInr ? Number(l.askingPriceInr) : Number.POSITIVE_INFINITY)
    return [...rows].sort((a, b) => (sort === 'priceLow' ? price(a) - price(b) : sort === 'priceHigh' ? price(b) - price(a) : String(b.verifiedAt).localeCompare(String(a.verifiedAt))))
  }, [listings, geos, q, type, min, max, sort])

  const resultKey = results.map((r) => r.id).join(',')
  useEffect(() => {
    const t = setTimeout(() => {
      db.track(results.length ? 'search_query_submitted' : 'search_no_result', { location_query: q, result_count: results.length, is_guest: guestSessionId !== '' }, actor.role)
      results.forEach((r, i) => db.track('listing_impression', { entityId: r.id, position: i + 1 }, actor.role))
    }, 600)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resultKey, q])

  return (
    <div>
      <PageHeader title={S.search.title} subtitle={S.search.subtitle} />
      <Card className="mb-s6">
        <form
          className="grid gap-s4 md:grid-cols-5"
          onSubmit={(e) => {
            e.preventDefault()
            setParams(q ? { q } : {})
          }}
        >
          <div className="md:col-span-2">
            <TextField id="search-q" label={S.search.locationLabel} placeholder={S.search.locationPlaceholder} value={q} onChange={setQ} />
            {suggestions.length ? (
              <div className="mt-s2 flex flex-wrap gap-s1" aria-label={S.search.suggestions}>
                {suggestions.map((g) => (
                  <button key={g.id} type="button" className="rounded-pill bg-muted px-s2 py-0.5 text-xs text-content hover:bg-primary/10" onClick={() => setQ(String(g.name))}>
                    {String(g.name)}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <SelectField id="search-type" label={S.search.propertyType} value={type} onChange={setType} options={PROPERTY_TYPES} />
          <TextField id="search-min" label={S.search.budgetMin} type="number" inputMode="numeric" value={min} onChange={setMin} />
          <TextField id="search-max" label={S.search.budgetMax} type="number" inputMode="numeric" value={max} onChange={setMax} />
        </form>
        <div className="mt-s4 flex flex-wrap items-end justify-between gap-s3">
          <div className="w-56">
            <SelectField id="search-sort" label={S.search.sort} value={sort} onChange={setSort} options={SORTS} labels={SORT_LABELS} allowEmpty={false} />
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setQ('')
              setType('')
              setMin('')
              setMax('')
              setParams({})
            }}
          >
            {S.search.clearFilters}
          </Button>
        </div>
      </Card>

      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-content" data-testid="result-count">
          {fill(S.search.results, { count: results.length })}
        </p>
      </div>
      <Tabs items={[{ id: 'list', label: S.search.listView }, { id: 'map', label: S.search.mapView }]} active={view} onChange={setView} />

      {results.length === 0 ? (
        <InterestCapture query={q} actor={actor} sessionId={guestSessionId} />
      ) : view === 'map' ? (
        <PlotMap listings={results} height="h-[28rem]" aspect={2.7} />
      ) : (
        <div className="grid gap-s6 sm:grid-cols-2 xl:grid-cols-3">
          {results.map((l) => (
            <ListingCard key={l.id} listing={l} cover={media.find((m) => m.listingId === l.id && m.reviewStatus === 'APPROVED')} />
          ))}
        </div>
      )}
    </div>
  )
}
