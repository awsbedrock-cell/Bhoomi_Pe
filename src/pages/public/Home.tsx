import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { brand } from '../../config/brand'
import { imagery } from '../../config/imagery'
import { useRows } from '../../store/store'
import { fill } from '../../lib/format'
import { S } from '../../strings/en'
import { Button, ButtonLink } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Section } from '../../components/ui/Section'
import { ListingCard } from '../../components/domain/ListingCard'

const JOURNEY_LINKS = ['/search', '/signup', '/signup'] as const

export default function Home() {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const listings = useRows('listing')
  const media = useRows('mediaAsset')
  const geos = useRows('geography')
  const liveAll = listings.filter((l) => l.status === 'VERIFIED')
  const live = [...liveAll].sort((a, b) => String(b.verifiedAt).localeCompare(String(a.verifiedAt))).slice(0, 3)
  const coverOf = (id: string) => media.find((m) => m.listingId === id && m.reviewStatus === 'APPROVED')
  const stats = [
    { label: S.home.stats.live, value: String(liveAll.length) },
    { label: S.home.stats.districts, value: String(geos.filter((g) => g.type === 'DISTRICT').length) },
    { label: S.home.stats.checks, value: S.home.checksValue },
    { label: S.home.stats.people, value: S.home.peopleValue },
  ]

  return (
    <div>
      <section className="relative -mt-s6 mb-s12 overflow-hidden rounded-lg bg-ink text-on-ink shadow-pop">
        <img src={imagery.hero} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-overlay/90 via-overlay/65 to-overlay/20" />
        <div className="relative px-s6 py-s12 sm:px-s12 sm:py-24">
          <p className="text-sm font-semibold text-accent">{S.home.eyebrow}</p>
          <span className="mt-s3 block h-px w-16 bg-accent" aria-hidden="true" />
          <h1 className="mt-s4 max-w-2xl font-display text-4xl font-medium leading-[1.05] sm:text-6xl">{S.home.title}</h1>
          <p className="mt-s6 max-w-xl text-base text-on-ink/85 sm:text-lg">{fill(S.home.body, { brand: brand.name })}</p>
          <form
            className="mt-s8 flex max-w-2xl flex-col gap-s2 rounded-pill border border-on-ink/20 bg-on-ink/10 p-s2 backdrop-blur sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault()
              navigate(`/search?q=${encodeURIComponent(q)}`)
            }}
          >
            <label htmlFor="home-q" className="sr-only">
              {S.search.locationLabel}
            </label>
            <input id="home-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder={S.home.searchPlaceholder} className="flex-1 rounded-pill border-0 bg-surface-raised px-s6 py-3 text-base text-content placeholder:text-content-subtle focus:outline-none focus:ring-2 focus:ring-accent" />
            <Button type="submit" variant="gold" className="py-3">
              {S.home.searchCta}
            </Button>
          </form>
          <div className="mt-s4">
            <ButtonLink to="/seller/listings/new" variant="glass" size="sm">
              {S.home.listCta}
            </ButtonLink>
          </div>
        </div>
        <div className="relative grid grid-cols-2 border-t border-on-ink/15 bg-overlay/40 backdrop-blur md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="border-on-ink/15 px-s6 py-s4 odd:border-r md:border-r md:last:border-r-0">
              <p className="font-display text-3xl text-accent">{s.value}</p>
              <p className="text-xs text-on-ink/75">{s.label}</p>
            </div>
          ))}
        </div>
        <p className="relative px-s6 pb-s2 text-right text-[11px] text-on-ink/50 sm:px-s12">{S.home.imageCredit}</p>
      </section>

      <Section title={S.home.featured} subtitle={S.home.featuredHint} action={<ButtonLink to="/search" variant="secondary" size="sm">{S.nav.search}</ButtonLink>}>
        <div className="grid gap-s6 sm:grid-cols-2 lg:grid-cols-3">
          {live.map((l) => (
            <ListingCard key={l.id} listing={l} cover={coverOf(l.id)} />
          ))}
        </div>
      </Section>

      <Section title={fill(S.home.pillarsTitle, { brand: brand.name })}>
        <div className="grid gap-s4 sm:grid-cols-2 lg:grid-cols-4">
          {S.home.pillars.map((p) => (
            <Card key={p.title} className="border-t-2 border-t-accent">
              <h3 className="font-display text-lg font-medium text-content">{p.title}</h3>
              <p className="mt-s2 text-sm text-content-subtle">{p.body}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section title={S.home.journeysTitle}>
        <div className="grid gap-s4 md:grid-cols-3">
          {S.home.journeys.map((j, i) => (
            <div key={j.title} className={`rounded-lg p-s6 ${i === 0 ? 'bg-primary text-on-primary' : 'border border-border bg-surface-raised'}`}>
              <h3 className="font-display text-2xl font-medium">{j.title}</h3>
              <p className={`mt-s2 text-sm ${i === 0 ? 'text-on-primary/80' : 'text-content-subtle'}`}>{j.body}</p>
              <ButtonLink to={JOURNEY_LINKS[i]} variant={i === 0 ? 'gold' : 'secondary'} size="sm" className="mt-s6">
                {j.cta}
              </ButtonLink>
            </div>
          ))}
        </div>
      </Section>
    </div>
  )
}
