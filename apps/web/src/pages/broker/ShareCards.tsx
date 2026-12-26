import { useState } from 'react'
import { SHARE_CHANNELS } from '@shared/data/brokerShareEvent'
import { brand } from '@shared/config/brand'
import { useSession } from '@shared/store/session'
import { derived, useRows } from '@shared/store/store'
import { messageClaims, recordBrokerShare, sharedBefore } from '@shared/store/workflows'
import { MESSAGE_MAX } from '@shared/data/brokerShareEvent'
import { copyText, currentOrigin, openExternal } from '../../lib/dom'
import { humanize } from '@shared/lib/format'
import { fill } from '@shared/lib/format'
import { S } from '@shared/strings/en'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card, CardHeader } from '../../components/ui/Card'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { SelectField, TextArea, TextField } from '../../components/ui/Field'
import { EntityScreen } from '../../components/entity/EntityScreen'

export default function ShareCards() {
  const { persona, actor } = useSession()
  const broker = useRows('broker').find((b) => b.accountId === persona.accountId)
  const live = useRows('listing').filter((l) => l.status === 'VERIFIED')
  const [lang, setLang] = useState('AUTO')
  const [copiedId, setCopiedId] = useState('')
  const [contactName, setContactName] = useState('')
  const [message, setMessage] = useState('')
  const [held, setHeld] = useState('')
  const [contactMobile, setContactMobile] = useState('')
  const boundaries = useRows('boundaryGeometry')
  useRows('brokerShareEvent') // re-render after a share so the reshare warning is current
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
      <div className="mb-s4 grid gap-s3 sm:grid-cols-3">
        <TextField id="share-contact-name" label={S.broker.contactName} value={contactName} onChange={setContactName} />
        <TextField id="share-contact-mobile" label={S.broker.contactMobile} value={contactMobile} onChange={setContactMobile} hint={S.broker.contactHint} />
        <SelectField id="card-lang" label={S.broker.cardLanguage} value={lang} onChange={setLang} options={['AUTO', ...brand.cardLanguages.map((l) => l.code)]} labels={{ AUTO: S.broker.cardLanguageAuto, ...Object.fromEntries(brand.cardLanguages.map((l) => [l.code, l.label])) }} allowEmpty={false} />
        <div className="sm:col-span-3">
          <TextArea id="share-message" label={S.broker.messageLabel} value={message} onChange={(v) => setMessage(v.slice(0, MESSAGE_MAX))} hint={fill(S.broker.messageHint, { left: MESSAGE_MAX - message.length })} />
          {messageClaims(message).length ? (
            <div className="mt-s2">
              <Alert tone="warning">{fill(S.broker.messageClaimWarn, { claims: messageClaims(message).join(', ') })}</Alert>
            </div>
          ) : null}
        </div>
      </div>
      {held ? (
        <div className="mb-s4">
          <Alert tone="info">{held}</Alert>
        </div>
      ) : null}
      <div className="mb-s8 grid gap-s4 md:grid-cols-2 xl:grid-cols-3">
        {live.map((l) => {
          const d = derived('listing', l)
          const hasBoundary = boundaries.some((b) => b.listingId === l.id && b.displayApproved)
          // Card uses the listing's language where available, English otherwise (Marketing Assets PD-009).
          const cardLang = lang !== 'AUTO' ? lang : brand.cardLanguages.some((c) => c.code === l.language) ? String(l.language) : 'EN'
          const verified = fill(S.broker.cardVerified[cardLang as keyof typeof S.broker.cardVerified] ?? S.broker.cardVerified.EN, { brand: brand.name })
          const text = `${message.trim() ? `${message.trim()}\n\n` : ''}${String(l.title)} · ${String(d.sizeDisplay)} · ${String(d.priceDisplay)} · ✓ ${verified}${hasBoundary ? ` · ${S.broker.boundaryIncluded}` : ''} — ${link(l.id)}`
          const again = sharedBefore(String(broker.id), l.id, contactMobile)
          return (
            <Card key={l.id}>
              <CardHeader title={String(l.title)} subtitle={String(l.locationText)} action={<Badge tone="success">{verified}</Badge>} />
              <p className="text-sm text-content">
                {humanize(l.propertyType)} · {String(d.sizeDisplay)} · {String(d.priceDisplay)}
              </p>
              <p className="mt-s2 text-xs text-content-subtle">{hasBoundary ? S.broker.boundaryIncluded : S.broker.boundaryNotIncluded}</p>
              {again ? (
                <div className="mt-s3">
                  <Alert tone="warning">{S.broker.reshareWarning}</Alert>
                </div>
              ) : null}
              <div className="mt-s4 flex flex-wrap gap-s2">
                {SHARE_CHANNELS.map((c) => (
                  <Button
                    key={c}
                    size="sm"
                    variant={c === 'WHATSAPP' ? 'primary' : 'secondary'}
                    onClick={() => {
                      const res = recordBrokerShare(broker, l.id, c, cardLang, actor, { name: contactName, mobile: contactMobile }, message)
                      if (res.ok && res.record.messageStatus === 'HELD_FOR_REVIEW') {
                        setHeld(S.broker.messageHeld)
                        return
                      }
                      setHeld('')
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
      <EntityScreen entity="brokerShareEvent" actor={actor} staffView={false} filter={(r) => r.brokerId === broker.id} columns={['listingId', 'contactName', 'channel', 'cardLanguage', 'messageStatus', 'includesBoundary', 'refAttached', 'clicks', 'createdAt']} />
    </div>
  )
}
