/** Buying screens — Home (swipe + feed), Search, Map, Listing page, Saved. Data, rules and copy are the shared contract. */
import { useMemo, useState } from 'react'
import { Image, Pressable, Text, View } from 'react-native'
import { Redirect, router } from 'expo-router'
import type { EntityRecord } from '@shared/lib/entity'
import { humanize, fill } from '@shared/lib/format'
import { refTitle } from '@shared/lib/labels'
import { imagery } from '@shared/config/imagery'
import { PROPERTY_TYPES } from '@shared/data/listing'
import { S } from '@shared/strings/en'
import { derived, useRecord, useRows } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { toggleSave } from '@shared/store/workflows'
import { imageSource } from '../../lib/images'
import { Screen } from '../../components/ui/Screen'
import { Badge, Card, Empty, KeyValue } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { TextField } from '../../components/ui/Field'
import { Icon } from '../../components/ui/Icon'
import { Body, Eyebrow, H1, H2, Small } from '../../components/ui/Text'

const go = (p: string) => router.navigate(p as never)

function useCover() {
  const media = useRows('mediaAsset')
  return (id: string) => media.find((m) => m.listingId === id && m.reviewStatus === 'APPROVED')
}

function useSaved() {
  const saved = useRows('savedListing')
  const { persona, actor, guestSessionId } = useSession()
  const isSaved = (id: string) => saved.some((s) => s.listingId === id && !s.deletedAt && (persona.accountId ? s.buyerId === persona.accountId : s.sessionId === guestSessionId))
  const toggle = (id: string) => toggleSave(id, persona.accountId, guestSessionId, actor)
  return { isSaved, toggle, saved }
}

export function ListingCard({ listing, cover }: { listing: EntityRecord; cover?: EntityRecord }) {
  const d = derived('listing', listing)
  return (
    <Pressable testID={`listing-${listing.id}`} accessibilityRole="link" onPress={() => go(`/listings/${listing.id}`)} className="overflow-hidden rounded-lg border border-border bg-surface-raised">
      <View className="h-44 bg-muted">
        {cover ? <Image source={imageSource(cover.thumbSrc || cover.src)} accessibilityIgnoresInvertColors className="h-full w-full" resizeMode="cover" /> : null}
        <View className="absolute left-s3 top-s3 rounded-pill bg-surface-raised px-s3 py-1">
          <Text className="text-xs font-bold text-primary">{S.search.verifiedBadge}</Text>
        </View>
        <View className="absolute inset-x-0 bottom-0 flex-row items-end justify-between bg-overlay/60 px-s4 py-s2">
          <Text className="text-xl font-extrabold text-on-ink">{String(d.priceDisplay ?? '')}</Text>
          <Text className="text-sm text-on-ink">{String(d.sizeDisplay ?? '')}</Text>
        </View>
      </View>
      <View className="gap-1 p-s4">
        <Eyebrow>{humanize(listing.propertyType)}</Eyebrow>
        <Text numberOfLines={2} className="text-lg font-extrabold text-content">{String(listing.title)}</Text>
        <Small>{String(listing.locationText || refTitle('geography', listing.district))}</Small>
      </View>
    </Pressable>
  )
}

function useLive(district = '') {
  const listings = useRows('listing')
  return useMemo(
    () => listings.filter((l) => l.status === 'VERIFIED' && (!district || l.district === district)).sort((a, b) => String(b.verifiedAt).localeCompare(String(a.verifiedAt))),
    [listings, district],
  )
}

export function Home() {
  const districts = useRows('geography').filter((g) => g.type === 'DISTRICT')
  const [district, setDistrict] = useState('')
  const [picking, setPicking] = useState(false)
  const [view, setView] = useState<'swipe' | 'feed'>('swipe')
  const [i, setI] = useState(0)
  const live = useLive(district)
  const cover = useCover()
  const { isSaved, toggle } = useSaved()
  const place = districts.find((d) => d.id === district)
  const card = live[i]
  return (
    <Screen testID="home">
      <Card className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-s2">
          <Icon name="pin" color="primary" />
          <View>
            <Small>{S.home.showingNear}</Small>
            <Text className="font-bold text-content">{place ? String(place.name) : S.home.allPlaces}</Text>
          </View>
        </View>
        <Pressable testID="change-place" onPress={() => setPicking((v) => !v)}><Text className="font-bold text-primary">{S.home.change}</Text></Pressable>
      </Card>
      {picking ? (
        <View className="flex-row flex-wrap gap-s2">
          {[{ id: '', name: S.home.allPlaces }, ...districts].map((d) => (
            <Pressable key={String(d.id) || 'all'} onPress={() => { setDistrict(String(d.id)); setI(0); setPicking(false) }} className={`rounded-pill border px-s3 py-1 ${district === d.id ? 'border-primary bg-primary-soft' : 'border-border bg-surface-raised'}`}>
              <Text className="text-sm font-semibold text-content">{String(d.name)}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      <H1>{S.home.dreamPlot}</H1>
      <View className="flex-row gap-s2">
        {(['swipe', 'feed'] as const).map((v) => (
          <Pressable key={v} testID={`view-${v}`} onPress={() => setView(v)} className={`rounded-pill px-s4 py-s2 ${view === v ? 'bg-ink' : 'bg-surface-raised'}`}>
            <Text className={`font-bold ${view === v ? 'text-on-ink' : 'text-content'}`}>{v === 'swipe' ? S.home.viewSwipe : S.home.viewFeed}</Text>
          </Pressable>
        ))}
      </View>
      {live.length === 0 ? <Empty title={S.home.empty} /> : null}
      {view === 'swipe' && live.length ? (
        card ? (
          <View className="gap-s3">
            <ListingCard listing={card} cover={cover(card.id)} />
            <Small>{S.home.swipeHint}</Small>
            <View className="flex-row gap-s2">
              <Button variant="secondary" className="flex-1" testID="swipe-skip" onPress={() => setI(i + 1)}>{S.home.skip}</Button>
              <Button variant="secondary" className="flex-1" testID="swipe-open" onPress={() => go(`/listings/${card.id}`)}>{S.home.open}</Button>
              <Button className="flex-1" testID="swipe-save" onPress={() => { if (!isSaved(card.id)) toggle(card.id); setI(i + 1) }}>{isSaved(card.id) ? S.home.saved : S.home.save}</Button>
            </View>
          </View>
        ) : (
          <Card className="items-center gap-s3">
            <Body>{S.home.seenAll}</Body>
            <Button variant="secondary" onPress={() => setI(0)}>{S.home.startOver}</Button>
          </Card>
        )
      ) : null}
      {view === 'feed' ? live.map((l) => <ListingCard key={l.id} listing={l} cover={cover(l.id)} />) : null}
      <Small>{S.home.featuredHint}</Small>
    </Screen>
  )
}

export function Search() {
  const [q, setQ] = useState('')
  const [type, setType] = useState('')
  const live = useLive()
  const cover = useCover()
  const needle = q.trim().toLowerCase()
  const hits = live.filter((l) => (!type || l.propertyType === type) && (!needle || [l.title, l.locationText, l.village, refTitle('geography', l.district), refTitle('geography', l.taluka)].some((v) => String(v ?? '').toLowerCase().includes(needle))))
  return (
    <Screen title={S.search.title} testID="search">
      <Small>{S.search.subtitle}</Small>
      <TextField testID="search-q" label={S.search.locationLabel} placeholder={S.search.locationPlaceholder} value={q} onChange={setQ} />
      <View className="flex-row flex-wrap gap-s2">
        {['', ...PROPERTY_TYPES].map((t) => (
          <Pressable key={t || 'any'} onPress={() => setType(t)} className={`rounded-pill border px-s3 py-1 ${type === t ? 'border-primary bg-primary-soft' : 'border-border bg-surface-raised'}`}>
            <Text className="text-sm font-semibold text-content">{t ? humanize(t) : S.search.anyType}</Text>
          </Pressable>
        ))}
      </View>
      <Small testID="search-count">{fill(S.search.results, { count: hits.length })}</Small>
      {hits.length === 0 ? <Empty title={S.search.noResults} /> : hits.map((l) => <ListingCard key={l.id} listing={l} cover={cover(l.id)} />)}
    </Screen>
  )
}

/** Schematic map (same stand-in as web until a map provider is chosen): pins at each listing's map position. */
export function MapView() {
  const live = useLive()
  const [picked, setPicked] = useState<EntityRecord | undefined>()
  const cover = useCover()
  return (
    <Screen title={S.map.title} testID="map">
      <View className="aspect-square overflow-hidden rounded-lg bg-muted">
        <Image source={imageSource(imagery.mapBase)} className="h-full w-full" resizeMode="cover" accessibilityIgnoresInvertColors />
        {live.map((l) => (
          <Pressable key={l.id} testID={`pin-${l.id}`} accessibilityLabel={String(l.title)} onPress={() => setPicked(l)} className="absolute" style={{ left: `${Number(l.mapX ?? 50)}%`, top: `${Number(l.mapY ?? 50)}%` }}>
            <Icon name="pin" size={28} color={picked?.id === l.id ? 'accentStrong' : 'primary'} filled />
          </Pressable>
        ))}
      </View>
      <Small>{S.map.tileNote}</Small>
      {picked ? <ListingCard listing={picked} cover={cover(picked.id)} /> : null}
    </Screen>
  )
}

export function ListingDetail({ id }: { id: string }) {
  const listing = useRecord('listing', id)
  const media = useRows('mediaAsset').filter((m) => m.listingId === id && m.reviewStatus === 'APPROVED')
  const docs = useRows('listingDocument').filter((d) => d.listingId === id)
  const { isSaved, toggle } = useSaved()
  if (!listing) return <Redirect href={`/listings/${id}/unavailable` as never} />
  if (listing.status !== 'VERIFIED') return <Redirect href={`/listings/${id}/unavailable` as never} />
  const d = derived('listing', listing)
  return (
    <Screen title={S.pdp.facts} backTo="/" testID="pdp">
      {media[0] ? <Image source={imageSource(media[0].src)} className="h-56 w-full rounded-lg" resizeMode="cover" accessibilityIgnoresInvertColors /> : null}
      <Badge tone="primary">{S.search.verifiedBadge}</Badge>
      <H1 testID="pdp-title">{String(listing.title)}</H1>
      <Small>{String(listing.locationText || refTitle('geography', listing.district))}</Small>
      <Card>
        <KeyValue label={S.pdp.price} value={String(d.priceDisplay ?? '')} />
        <KeyValue label={S.mobile.size} value={String(d.sizeDisplay ?? '')} />
        <KeyValue label={S.search.propertyType} value={humanize(listing.propertyType)} />
        <KeyValue label={S.mobile.road} value={listing.roadAccess ? humanize(listing.roadType) : S.common.no} />
      </Card>
      {listing.description ? <Body>{String(listing.description)}</Body> : null}
      <Card>
        <H2>{S.mobile.documents}</H2>
        <Small>{fill(S.mobile.documentsCount, { count: docs.length })}</Small>
      </Card>
      <Button testID="pdp-save" variant={isSaved(id) ? 'secondary' : 'primary'} onPress={() => toggle(id)}>{isSaved(id) ? S.home.saved : S.home.save}</Button>
      <Button variant="secondary" onPress={() => go(`/listings/${id}/map`)}>{S.map.title}</Button>
      <Button variant="secondary" onPress={() => go(`/buyer/documents/${id}`)}>{S.mobile.documents}</Button>
    </Screen>
  )
}

export function Saved() {
  const { saved } = useSaved()
  const { persona, guestSessionId } = useSession()
  const listings = useRows('listing')
  const cover = useCover()
  const mine = saved.filter((s) => !s.deletedAt && (persona.accountId ? s.buyerId === persona.accountId : s.sessionId === guestSessionId))
  const rows = mine.map((s) => listings.find((l) => l.id === s.listingId)).filter((l): l is EntityRecord => Boolean(l && l.status === 'VERIFIED'))
  return (
    <Screen title={S.tabs.saved} testID="saved">
      {rows.length === 0 ? <Empty title={S.mobile.savedEmpty} body={S.mobile.savedEmptyHint} /> : rows.map((l) => <ListingCard key={l.id} listing={l} cover={cover(l.id)} />)}
    </Screen>
  )
}
