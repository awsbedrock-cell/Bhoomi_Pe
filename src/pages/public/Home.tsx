import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { brand } from '../../config/brand'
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
  const live = listings
    .filter((l) => l.status === 'VERIFIED')
    .sort((a, b) => String(b.verifiedAt).localeCompare(String(a.verifiedAt)))
    .slice(0, 3)

  return (
    <div>
      <section className="mb-s12 overflow-hidden rounded-lg bg-primary px-s6 py-s12 text-on-primary sm:px-s12">
        <p className="text-xs font-semibold uppercase tracking-wide opacity-80">{S.home.eyebrow}</p>
        <h1 className="mt-s2 max-w-2xl text-3xl font-bold sm:text-4xl">{S.home.title}</h1>
        <p className="mt-s4 max-w-2xl text-sm opacity-90 sm:text-base">{fill(S.home.body, { brand: brand.name })}</p>
        <form
          className="mt-s6 flex max-w-xl flex-col gap-s2 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault()
            navigate(`/search?q=${encodeURIComponent(q)}`)
          }}
        >
          <label htmlFor="home-q" className="sr-only">
            {S.search.locationLabel}
          </label>
          <input id="home-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder={S.home.searchPlaceholder} className="flex-1 rounded-md border-0 bg-surface-raised px-s4 py-s3 text-sm text-content placeholder:text-content-subtle" />
          <Button type="submit" variant="secondary" className="py-s3">
            {S.home.searchCta}
          </Button>
        </form>
        <div className="mt-s4">
          <ButtonLink to="/seller/listings/new" variant="ghost" className="bg-on-primary/10 text-on-primary hover:bg-on-primary/20 hover:text-on-primary">
            {S.home.listCta}
          </ButtonLink>
        </div>
      </section>

      <Section title={S.home.featured} subtitle={S.home.featuredHint}>
        <div className="grid gap-s4 sm:grid-cols-2 lg:grid-cols-3">
          {live.map((l) => (
            <ListingCard key={l.id} listing={l} cover={String(media.find((m) => m.listingId === l.id && m.reviewStatus === 'APPROVED')?.tone ?? 'land')} />
          ))}
        </div>
      </Section>

      <Section title={fill(S.home.pillarsTitle, { brand: brand.name })}>
        <div className="grid gap-s4 sm:grid-cols-2 lg:grid-cols-4">
          {S.home.pillars.map((p) => (
            <Card key={p.title}>
              <h3 className="font-semibold text-content">{p.title}</h3>
              <p className="mt-s2 text-sm text-content-subtle">{p.body}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section title={S.home.journeysTitle}>
        <div className="grid gap-s4 md:grid-cols-3">
          {S.home.journeys.map((j, i) => (
            <Card key={j.title}>
              <h3 className="font-semibold text-content">{j.title}</h3>
              <p className="mt-s2 text-sm text-content-subtle">{j.body}</p>
              <ButtonLink to={JOURNEY_LINKS[i]} variant="secondary" size="sm" className="mt-s4">
                {j.cta}
              </ButtonLink>
            </Card>
          ))}
        </div>
      </Section>
    </div>
  )
}
