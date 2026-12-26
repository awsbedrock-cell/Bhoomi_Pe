import { useState } from 'react'
import { useSession } from '@shared/store/session'
import { derived, useRows } from '@shared/store/store'
import { disputeAgreedPrice, recordAgreedPrice } from '@shared/store/workflows'
import type { EntityRecord } from '@shared/lib/entity'
import { date, fill, inr } from '@shared/lib/format'
import { brand } from '@shared/config/brand'
import { S } from '@shared/strings/en'
import { Card, CardHeader } from '../ui/Card'
import { Alert, ErrorList } from '../ui/Alert'
import { Button } from '../ui/Button'
import { TextArea, TextField } from '../ui/Field'
import { StatusBadge } from '../ui/Badge'
import { refTitle } from '@shared/lib/labels'

/** Listing's broker or owner records the price agreed offline (Milestone PD-006). */
export function RecordPrice({ m }: { m: EntityRecord }) {
  const { actor, persona } = useSession()
  const [price, setPrice] = useState(m.agreedPriceInr ? String(m.agreedPriceInr) : '')
  const [on, setOn] = useState(String(m.agreedOn ?? '').slice(0, 10))
  const [errors, setErrors] = useState<string[]>([])
  const [done, setDone] = useState(false)
  return (
    <form
      className="mt-s3 grid gap-s3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        const res = recordAgreedPrice(m, Number(price), on, persona.label, actor)
        setDone(res.ok)
        setErrors(res.ok ? [] : res.errors)
      }}
    >
      <TextField id={`price-${m.id}`} label={S.deal.agreedPrice} type="number" inputMode="numeric" value={price} onChange={setPrice} />
      <TextField id={`on-${m.id}`} label={S.deal.agreedOn} type="date" value={on} onChange={setOn} />
      <Button type="submit" size="sm">
        {S.deal.recordPrice}
      </Button>
      <div className="sm:col-span-3">
        <ErrorList title={S.common.errorsTitle} errors={errors} />
        {done ? <Alert tone="success">{S.deal.priceSaved}</Alert> : null}
      </div>
    </form>
  )
}

/** Deals on listings I own or brought in, with the agreed-price entry (seller and broker side). */
export function DealPrices({ listingIds }: { listingIds: readonly string[] }) {
  const rows = useRows('transactionMilestone').filter((m) => listingIds.includes(String(m.listingId)) && !['CLOSED', 'DROPPED'].includes(String(m.stage)))
  if (!rows.length) return null
  return (
    <Card>
      <CardHeader title={S.deal.title} subtitle={S.deal.hint} />
      <ul className="divide-y divide-border">
        {rows.map((m) => (
          <li key={m.id} className="py-s3">
            <div className="flex flex-wrap items-center justify-between gap-s2 text-sm">
              <span className="font-medium text-content">{refTitle('listing', m.listingId)}</span>
              <StatusBadge value={String(derived('transactionMilestone', m).buyerStageLabel)} />
            </div>
            {m.agreedPriceInr ? <p className="mt-s1 text-sm text-content-subtle">{`${S.deal.recorded}: ${inr(Number(m.agreedPriceInr))} · ${date(m.agreedOn)}`}</p> : null}
            {m.priceDisputed ? <Alert tone="warning">{S.deal.disputed}</Alert> : null}
            {['NEGOTIATION', 'BOOKING_INITIATED'].includes(String(m.stage)) ? <RecordPrice m={m} /> : null}
          </li>
        ))}
      </ul>
    </Card>
  )
}

/** The buyer on the deal sees the recorded price and can dispute it (Milestone PD-006, PD-007). */
export function BuyerPrice({ m }: { m: EntityRecord }) {
  const { actor } = useSession()
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  if (!m.agreedPriceInr) return null
  return (
    <div className="mt-s4 rounded-md border border-border p-s4 text-sm">
      <p className="text-content">{`${S.deal.recorded}: ${inr(Number(m.agreedPriceInr))} · ${date(m.agreedOn)}`}</p>
      <p className="text-xs text-content-subtle">{fill(S.deal.privateNote, { brand: brand.name })}</p>
      {m.priceDisputed ? (
        <div className="mt-s2">
          <Alert tone="warning">{S.deal.disputedBuyer}</Alert>
        </div>
      ) : (
        <>
          <Button size="sm" variant="ghost" className="mt-s2" onClick={() => setOpen((v) => !v)}>
            {S.deal.wrongPrice}
          </Button>
          {open ? (
            <form
              className="mt-s2 space-y-s2"
              noValidate
              onSubmit={(e) => {
                e.preventDefault()
                const res = disputeAgreedPrice(m, note, actor)
                if (res.ok) setOpen(false)
                setErrors(res.ok ? [] : res.errors)
              }}
            >
              <TextArea id={`dispute-${m.id}`} label={S.deal.whatWrong} value={note} onChange={setNote} />
              <ErrorList title={S.common.errorsTitle} errors={errors} />
              <Button type="submit" size="sm">
                {S.deal.sendDispute}
              </Button>
            </form>
          ) : null}
        </>
      )}
    </div>
  )
}
