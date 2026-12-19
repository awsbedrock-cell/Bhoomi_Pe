import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { brand } from '../../config/brand'
import { imagery } from '../../config/imagery'
import { useRows } from '../../store/store'
import { fill } from '../../lib/format'
import { S } from '../../strings/en'
import { Button, ButtonLink } from '../../components/ui/Button'
import { Section } from '../../components/ui/Section'
import { ListingCard } from '../../components/listing/ListingCard'

const JOURNEY_LINKS = ['/search', '/login', '/login'] as const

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
      <section className="relative flex min-h-[100svh] flex-col overflow-hidden bg-ink text-on-ink">
        <img src={imagery.hero} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-overlay/90 via-overlay/65 to-overlay/20" />
        <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-s4 pb-s12 pt-32 sm:px-s6">
          <p className="text-sm font-semibold text-accent">{S.home.eyebrow}</p>
          <span className="mt-s3 block h-px w-16 bg-accent" aria-hidden="true" />
          <h1 className="mt-s4 max-w-3xl font-display text-5xl font-medium leading-[1.02] sm:text-7xl">{S.home.title}</h1>
          <p className="mt-s6 max-w-xl text-base text-on-ink/85 sm:text-lg">{fill(S.home.body, { brand: brand.name })}</p>
          <form
            className="mt-s8 flex max-w-2xl flex-col gap-s2 rounded-lg border sm:rounded-pill border-on-ink/20 bg-on-ink/10 p-s2 backdrop-blur sm:flex-row"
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
        <div className="relative border-t border-on-ink/15 bg-overlay/45 backdrop-blur">
          <div className="mx-auto grid max-w-7xl grid-cols-2 px-s4 sm:px-s6 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="border-on-ink/15 px-s4 py-s6 odd:border-r md:border-r md:last:border-r-0">
              <p className="font-display text-4xl text-accent">{s.value}</p>
              <p className="text-xs text-on-ink/75">{s.label}</p>
            </div>
          ))}
          </div>
        </div>
        <p className="absolute right-s4 top-24 hidden text-[11px] text-on-ink/50 sm:right-s6 sm:block">{S.home.imageCredit}</p>
      </section>

      <div className="mx-auto max-w-7xl px-s4 pt-s12 sm:px-s6">

      <Section title={S.home.featured} subtitle={S.home.featuredHint} action={<ButtonLink to="/search" variant="secondary" size="sm">{S.nav.search}</ButtonLink>}>
        <div className="grid gap-s6 sm:grid-cols-2 lg:grid-cols-3">
          {live.map((l) => (
            <ListingCard key={l.id} listing={l} cover={coverOf(l.id)} />
          ))}
        </div>
      </Section>

      <Section title={fill(S.home.pillarsTitle, { brand: brand.name })}>
        <div className="grid gap-s6 sm:grid-cols-2 lg:grid-cols-4">
          {S.home.pillars.map((p, i) => (
            <article key={p.title} className="group overflow-hidden rounded-lg border border-border bg-surface-raised shadow-card">
              <div className="relative h-40 overflow-hidden">
                <img src={imagery.pillars[i % imagery.pillars.length]} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-overlay/70 to-transparent" />
                <span className="absolute bottom-s3 left-s4 h-px w-10 bg-accent" aria-hidden="true" />
              </div>
              <div className="p-s6">
                <h3 className="font-display text-xl font-medium text-content">{p.title}</h3>
                <p className="mt-s2 text-sm text-content-subtle">{p.body}</p>
              </div>
            </article>
          ))}
        </div>
      </Section>

      </div>

      <section className="relative mb-s12 overflow-hidden bg-ink text-on-ink">
        <img src={imagery.band} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-overlay/60" />
        <div className="relative mx-auto max-w-7xl px-s4 py-32 text-center sm:px-s6">
          <span className="mx-auto mb-s6 block h-px w-16 bg-accent" aria-hidden="true" />
          <p className="mx-auto max-w-3xl font-display text-3xl leading-snug sm:text-4xl">{S.home.bandQuote}</p>
          <div className="mt-s8 flex flex-wrap justify-center gap-s3">
            <ButtonLink to="/login" variant="gold">
              {S.auth.signIn}
            </ButtonLink>
            <ButtonLink to="/search" variant="glass">
              {S.home.searchCta}
            </ButtonLink>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-s4 pb-s12 sm:px-s6">
      <Section title={S.home.journeysTitle}>
        <div className="grid gap-s6 md:grid-cols-3">
          {S.home.journeys.map((j, i) => (
            <article key={j.title} className="group relative min-h-[320px] overflow-hidden rounded-lg bg-ink text-on-ink shadow-card">
              <img src={imagery.journeys[i % imagery.journeys.length]} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-overlay/95 via-overlay/50 to-overlay/10" />
              <div className="relative flex h-full min-h-[320px] flex-col justify-end p-s6">
                <h3 className="font-display text-3xl font-medium">{j.title}</h3>
                <p className="mt-s2 text-sm text-on-ink/80">{j.body}</p>
                <ButtonLink to={JOURNEY_LINKS[i]} variant={i === 0 ? 'gold' : 'glass'} size="sm" className="mt-s6 self-start">
                  {j.cta}
                </ButtonLink>
              </div>
            </article>
          ))}
        </div>
      </Section>
      </div>
    </div>
  )
}
