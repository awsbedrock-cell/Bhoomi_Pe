import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useClips } from '@shared/view/land'
import Badge from './Badge'
import Card from './Card'
import Icon from './Icon'
import Modal from './Modal'

export default function TrustContentList(p: BlockProps) {
  const v = useClips(p)
  return (
    <Card title={v.title}>
      {v.clips.length ? (
        <ul className="divide-y divide-border">
          {v.clips.map((c) => (
            <li key={c.id}>
              <button type="button" onClick={() => v.play(c.id)} className="flex min-h-[64px] w-full items-center gap-s3 py-s3 text-left">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill bg-primary-soft text-primary-strong"><Icon name={c.video ? 'play' : 'doc'} /></span>
                <span className="min-w-0 flex-1"><span className="block font-bold text-content">{c.title}</span><span className="block text-sm text-content-subtle">{[c.kind, c.language, c.length].filter(Boolean).join(' · ')}</span><span className="block text-xs text-content-subtle">{t('From {source}, {date}', { source: c.source, date: c.date })}</span></span>
              </button>
            </li>
          ))}
        </ul>
      ) : <p className="text-sm text-content-subtle">{v.empty}</p>}
      <Modal open={Boolean(v.open)} title={v.open?.title} onClose={v.close}>
        {v.open ? <><img src={v.open.photo} alt="" className="h-48 w-full rounded-md object-cover" /><Badge text={v.open.kind} /><p className="text-sm text-content-subtle">{[v.open.language, t('From {source}, {date}', { source: v.open.source, date: v.open.date })].filter(Boolean).join(' · ')}</p><p className="text-content">{v.open.text}</p><p className="text-sm text-content-subtle">{t('Playing a sample. The real clip comes with the video service.')}</p></> : null}
      </Modal>
    </Card>
  )
}
