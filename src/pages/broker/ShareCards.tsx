import { useState } from 'react'
import { SHARE_CHANNELS } from '../../data/brokerShareEvent'
import { brand } from '../../config/brand'
import { useSession } from '../../store/session'
import { derived, useRows } from '../../store/store'
import { recordBrokerShare } from '../../store/workflows'
import { copyText, currentOrigin, openExternal } from '../../lib/dom'
import { humanize } from '../../lib/format'
import { S } from '../../strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card, CardHeader } from '../../components/ui/Card'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { SelectField } from '../../components/ui/Field'
import { EntityScreen } from '../../components/domain/EntityScreen'

export default function ShareCards() {
  const { persona, actor } = useSession()
  const broker = useRows('broker').find((b) => b.accountId === persona.accountId)
  const live = useRows('listing').filter((l) => l.status === 'VERIFIED')
  const [lang, setLang] = useState('EN')
  const [copiedId, setCopiedId] = useState('')
  if (!broker) return <Alert tone="warning">{S.broker.noProfile}</Alert>
  const verified = Boolean(broker.isVerified)
  const link = (id: string) => `${brand.publicBaseUrl || currentOrigin()}/#/listings/${id}${verified ? `?ref=${broker.id}` : ''}`

  return (
    <div>
      <PageHeader title={S.broker.shareTitle} subtitle={S.broker.shareSubtitle} />
      {!verified ? (
        <div className="mb-s4">
          <Alert tone="warning">{S.broker.shareUnverified}</Alert>
        </div>
      ) : null}
      <div className="mb-s4 w-48">
        <SelectField id="card-lang" label={S.broker.cardLanguage} value={lang} onChange={setLang} options={brand.languages.map((l) => l.code)} labels={Object.fromEntries(brand.languages.map((l) => [l.code, l.label]))} allowEmpty={false} />
      </div>
      <div className="mb-s8 grid gap-s4 md:grid-cols-2 xl:grid-cols-3">
        {live.map((l) => {
          const d = derived('listing', l)
          const text = `${String(l.title)} · ${String(d.sizeDisplay)} · ${String(d.priceDisplay)} — ${link(l.id)}`
          return (
            <Card key={l.id}>
              <CardHeader title={String(l.title)} subtitle={String(l.locationText)} action={<Badge tone="success">{S.search.verifiedBadge}</Badge>} />
              <p className="text-sm text-content">
                {humanize(l.propertyType)} · {String(d.sizeDisplay)} · {String(d.priceDisplay)}
              </p>
              <div className="mt-s4 flex flex-wrap gap-s2">
                {SHARE_CHANNELS.map((c) => (
                  <Button
                    key={c}
                    size="sm"
                    variant={c === 'WHATSAPP' ? 'primary' : 'secondary'}
                    onClick={() => {
                      recordBrokerShare(broker, l.id, c, lang, actor)
                      if (c === 'WHATSAPP') openExternal(`https://wa.me/?text=${encodeURIComponent(text)}`)
                      else copyText(link(l.id)).then((ok) => setCopiedId(ok ? l.id : ''))
                    }}
                  >
                    {c === 'WHATSAPP' ? S.pdp.shareWhatsApp : copiedId === l.id ? S.common.copied : S.pdp.shareCopy}
                  </Button>
                ))}
              </div>
            </Card>
          )
        })}
      </div>
      <h2 className="mb-s3 text-lg font-semibold text-content">{S.broker.shareHistory}</h2>
      <EntityScreen entity="brokerShareEvent" actor={actor} staffView={false} filter={(r) => r.brokerId === broker.id} columns={['listingId', 'channel', 'cardLanguage', 'refAttached', 'clicks', 'createdAt']} />
    </div>
  )
}
