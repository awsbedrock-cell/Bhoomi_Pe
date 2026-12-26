import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { S } from '@shared/strings/en'
import { useRows } from '@shared/store/store'
import { useSession } from '@shared/store/session'
import { PageHeader } from '../../components/ui/PageHeader'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { TextArea } from '../../components/ui/Field'
import { EntityForm } from '../../components/entity/EntityForm'

/**
 * Check a buyer lead: details prepared from a pasted call/WhatsApp message are shown to confirm or fix
 * (Support Portal Direction FR-002). The preparation is plain pattern matching — a person always confirms.
 */
export default function FindLead() {
  const { actor } = useSession()
  const navigate = useNavigate()
  const listings = useRows('listing').filter((l) => l.status === 'VERIFIED')
  const [text, setText] = useState('')
  const [prepared, setPrepared] = useState<Record<string, unknown> | null>(null)
  const prepare = () => {
    const mobile = text.replace(/\D/g, ' ').split(/\s+/).find((t) => /^[6-9]\d{9}$/.test(t.slice(-10))) ?? ''
    const listing = listings.find((l) => text.toLowerCase().includes(String(l.listingId).toLowerCase()) || text.toLowerCase().includes(String(l.title).toLowerCase().split(',')[0]))
    const name = (text.match(/(?:name|naam|i am|main)\s*[:-]?\s*([A-Za-z]+(?:\s[A-Za-z]+)?)/i)?.[1] ?? '').trim()
    const actionType = /visit|dekh/i.test(text) ? 'SITE_VISIT' : /document|paper|kagaz/i.test(text) ? 'DOCUMENT_ACCESS' : /loan|financ/i.test(text) ? 'FINANCING' : 'CALLBACK'
    setPrepared({ name, mobile: mobile.slice(-10), listingId: listing?.id ?? '', actionType, source: 'WHATSAPP_OFFLINE', question: text.slice(0, 500) })
  }
  return (
    <div className="max-w-3xl space-y-s6">
      <PageHeader backTo="/admin/find" backLabel={S.common.back} title={S.ops.findLeadTitle} subtitle={S.ops.findLeadBody} />
      <Card>
        <TextArea id="fl-text" label={S.ops.findLeadPaste} value={text} onChange={setText} rows={5} />
        <Button className="mt-s3" variant="secondary" onClick={prepare} disabled={text.trim().length < 5}>{S.ops.findLeadPrepare}</Button>
      </Card>
      {prepared ? (
        <Card>
          <EntityForm key={JSON.stringify(prepared)} entity="buyerLead" actor={actor} staffView defaults={prepared} only={['name', 'mobile', 'listingId', 'actionType', 'source', 'question']} fixed={{ buyerAccountId: '', status: 'ROUTING_FAILED', intentLevel: 'INTERESTED', consent: true }} submitLabel={S.common.create} onDone={(r) => navigate(`/admin/buyer-requests/${r.id}`)} />
        </Card>
      ) : null}
    </div>
  )
}
