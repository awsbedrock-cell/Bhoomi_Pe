import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { brand } from '@shared/config/brand'
import { isOnline, onNetworkChange } from '../../lib/dom'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { derived, useLoaded, useRows } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { toggleSave } from '@shared/store/workflows'
import { ListingCard } from '../../components/listing/ListingCard'
import { CardSkeleton, Skeleton } from '../../components/ui/Loader'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { Tabs } from '../../components/ui/Tabs'
import { Button } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'

/**
 * Guest home (prototype "Guest home"): location chip, search pill, and the verified plots as a swipe deck
 * (default — skip, open, save) or a feed. Loading skeleton, offline banner and empty results are states of
 * this screen. Only VERIFIED listings are ever shown (PDP BR-001).
 */
export default function Home() {
  const navigate = useNavigate()
  const { persona, actor, guestSessionId } = useSession()
  const ready = useLoaded('listing', 'mediaAsset')
  const listings = useRows('listing')
  const media = useRows('mediaAsset')
  const docs = useRows('listingDocument')
  const saved = useRows('savedListing')
  const districts = useRows('geography').filter((g) => g.type === 'DISTRICT')
  const [district, setDistrict] = useState('')
  const [picking, setPicking] = useState(false)
  const [view, setView] = useState<'swipe' | 'feed'>('swipe')
  const [i, setI] = useState(0)
  const [online, setOnline] = useState(isOnline())
  useEffect(() => onNetworkChange(() => setOnline(isOnline())), [])
  const live = useMemo(() => listings.filter((l) => l.status === 'VERIFIED' && (!district || l.district === district)).sort((a, b) => String(b.verifiedAt).localeCompare(String(a.verifiedAt))), [listings, district])
  const cover = (id: string) => media.find((m) => m.listingId === id && m.reviewStatus === 'APPROVED')
  const isSaved = (id: string) => saved.some((s) => s.listingId === id && !s.deletedAt && (persona.accountId ? s.buyerId === persona.accountId : s.sessionId === guestSessionId))
  const card = live[i]
  const place = districts.find((d) => d.id === district)

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-s3 rounded-lg bg-surface-raised px-s4 py-s3 shadow-card">
        <span className="flex items-center gap-s2 text-sm">
          <Icon name="pin" className="h-5 w-5 text-primary" />
          <span>
            <span className="block text-xs text-content-subtle">{S.home.showingNear}</span>
            <span className="font-bold text-content">{place ? String(place.name) : S.home.allPlaces}</span>
          </span>
        </span>
        <button type="button" className="text-sm font-bold text-primary" onClick={() => setPicking((v) => !v)} data-testid="change-place">
          {S.home.change}
        </button>
        {picking ? (
          <div className="flex w-full flex-wrap gap-s2">
            {[{ id: '', name: S.home.allPlaces }, ...districts].map((d) => (
              <button key={d.id || 'all'} type="button" onClick={() => { setDistrict(String(d.id)); setI(0); setPicking(false) }} className={`rounded-pill border px-s3 py-1 text-sm font-semibold ${district === d.id ? 'border-primary bg-primary-soft text-primary-strong' : 'border-border text-content-subtle'}`}>
                {String(d.name)}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <Link to="/search" className="mt-s3 flex items-center justify-center gap-s2 rounded-pill border-2 border-primary bg-surface-raised px-s6 py-3 text-base font-bold text-content shadow-card" data-testid="dream-plot">
        <Icon name="search" className="h-5 w-5 text-primary" />
        {S.home.dreamPlot}
      </Link>

      {!online ? <div className="mt-s3"><Alert tone="warning">{S.home.offline}</Alert></div> : null}

      <div className="mt-s6">
        <Tabs items={[{ id: 'swipe', label: S.home.viewSwipe }, { id: 'feed', label: S.home.viewFeed }]} active={view} onChange={(v) => setView(v as 'swipe' | 'feed')} />
      </div>

      {!ready ? (
        view === 'swipe' ? <Skeleton className="mx-auto h-[28rem] max-w-md" /> : <CardSkeleton />
      ) : !live.length ? (
        <EmptyState title={S.home.empty} />
      ) : view === 'feed' ? (
        <div className="grid gap-s4 sm:grid-cols-2 lg:grid-cols-3">
          {live.map((l) => <ListingCard key={l.id} listing={l} cover={cover(l.id)} />)}
        </div>
      ) : !card ? (
        <EmptyState title={S.home.seenAll} action={<Button variant="secondary" onClick={() => setI(0)}>{S.home.startOver}</Button>} />
      ) : (
        <div className="mx-auto max-w-md" data-testid="swipe-deck">
          <div className="overflow-hidden rounded-lg bg-surface-raised shadow-pop">
            <button type="button" className="relative block aspect-[4/3] w-full overflow-hidden bg-map-land" onClick={() => navigate(`/listings/${card.id}`)}>
              {cover(card.id) ? <img src={String(cover(card.id)?.thumbSrc || cover(card.id)?.src)} alt={String(cover(card.id)?.caption ?? '')} className="h-full w-full object-cover" /> : null}
              <span className="absolute right-s3 top-s3 rounded-pill bg-overlay/60 px-s2 py-0.5 text-xs font-bold text-on-ink">{i + 1} / {live.length}</span>
            </button>
            <div className="space-y-s1 p-s4">
              {docs.some((dd) => dd.listingId === card.id && dd.documentType === 'ROR' && dd.reviewStatus === 'APPROVED') ? (
                <span className="inline-block rounded-pill bg-success-soft px-s2 py-0.5 text-xs font-bold text-success">{S.home.clearTitle}</span>
              ) : (
                <span className="inline-block rounded-pill bg-primary-soft px-s2 py-0.5 text-xs font-bold text-primary-strong">{S.search.verifiedBadge}</span>
              )}
              <p className="text-xl font-extrabold text-content">{String(card.title)}</p>
              <p className="text-2xl font-extrabold text-primary">{String(derived('listing', card).priceDisplay)}</p>
              <p className="text-sm text-content-subtle">{String(card.locationText)} · {String(derived('listing', card).sizeDisplay)}</p>
            </div>
          </div>
          <p className="mt-s3 text-center text-sm text-content-subtle">{S.home.swipeHint}</p>
          <div className="mt-s3 flex justify-center gap-s6">
            <button type="button" aria-label={S.home.skip} onClick={() => setI(i + 1)} className="flex h-14 w-14 items-center justify-center rounded-pill bg-surface-raised text-danger shadow-card" data-testid="swipe-skip"><Icon name="skip" className="h-6 w-6" /></button>
            <button type="button" aria-label={S.home.open} onClick={() => navigate(`/listings/${card.id}`)} className="flex h-14 w-14 items-center justify-center rounded-pill bg-surface-raised text-primary shadow-card" data-testid="swipe-open"><Icon name="open" className="h-6 w-6" /></button>
            <button type="button" aria-label={isSaved(card.id) ? S.home.saved : S.home.save} onClick={() => { toggleSave(card.id, persona.accountId, guestSessionId, actor); setI(i + 1) }} className="flex h-14 w-14 items-center justify-center rounded-pill bg-surface-raised text-accent-strong shadow-card" data-testid="swipe-save"><Icon name="heart" className="h-6 w-6" filled={isSaved(card.id)} /></button>
          </div>
        </div>
      )}

      <section className="mt-s12 grid gap-s3 sm:grid-cols-2 lg:grid-cols-4">
        {S.home.pillars.map((p) => (
          <div key={p.title} className="rounded-lg bg-surface-raised p-s4 shadow-card">
            <p className="font-bold text-content">{p.title}</p>
            <p className="mt-s1 text-sm text-content-subtle">{p.body}</p>
          </div>
        ))}
      </section>
      <p className="mt-s6 text-center text-xs text-content-subtle">{fill(S.home.body, { brand: brand.name })}</p>
    </div>
  )
}
