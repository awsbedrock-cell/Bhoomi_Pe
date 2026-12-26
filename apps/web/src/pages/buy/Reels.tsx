import { useState } from 'react'
import { persist } from '@shared/lib/persist'
import { S } from '@shared/strings/en'
import { db, useRows } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { PageHeader } from '../../components/ui/PageHeader'
import { EmptyState } from '../../components/ui/EmptyState'
import { Button, ButtonLink } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'
import { REEL_PREF_KEY, type ReelPref } from './ReelsStart'

/** A swipe-up feed of verified clips only: published trust content linked to live land, matching the person's place first. */
export default function Reels() {
  const { persona } = useSession()
  const pref = persist.get<ReelPref>(REEL_PREF_KEY, { text: '', district: '', budget: '' })
  const listings = useRows('listing')
  const clips = useRows('trustContent')
    .filter((c) => c.status === 'PUBLISHED')
    .filter((c) => !c.listingId || listings.find((l) => l.id === c.listingId)?.status === 'VERIFIED')
    .sort((a, b) => Number(listings.find((l) => l.id === b.listingId)?.district === pref.district) - Number(listings.find((l) => l.id === a.listingId)?.district === pref.district))
  const [i, setI] = useState(0)
  const clip = clips[i % Math.max(clips.length, 1)]
  return (
    <div className="mx-auto max-w-md">
      <PageHeader title={S.buy.reelsTitle} subtitle={S.buy.reelsBody} />
      {!clip ? <EmptyState title={S.buy.reelsEmpty} /> : (
        <div className="overflow-hidden rounded-lg bg-ink text-on-ink shadow-pop" data-testid="reel">
          <div className="flex aspect-[9/14] flex-col justify-end bg-gradient-to-t from-overlay/90 to-primary/40 p-s6">
            <Icon name="play" className="mb-auto h-12 w-12 self-center opacity-80" filled />
            <p className="text-xs font-bold uppercase tracking-wide opacity-80">{S.search.verifiedBadge}</p>
            <p className="text-xl font-extrabold">{String(clip.title)}</p>
            <p className="text-sm opacity-90">{String(clip.description ?? '')}</p>
          </div>
          <div className="flex gap-s2 p-s4">
            <Button className="flex-1" onClick={() => { db.track('reel_viewed', { entityId: clip.id }, persona.role); setI(i + 1) }}>{S.buy.reelsNext}</Button>
            {clip.listingId ? <ButtonLink to={`/listings/${String(clip.listingId)}`} variant="secondary" className="flex-1">{S.buy.reelsOpen}</ButtonLink> : null}
          </div>
        </div>
      )}
    </div>
  )
}
