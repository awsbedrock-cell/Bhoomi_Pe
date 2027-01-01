import type { BlockProps } from '@shared/view/types'
import { t } from '@shared/lib/i18n'
import { useClips } from '@shared/view/land'
import Button from './Button'
import EmptyState from './EmptyState'
import Icon from './Icon'

export default function VideoFeed(p: BlockProps) {
  const v = useClips({ ...p, feed: true })
  if (!v.clips.length) return <EmptyState title={v.empty} text="New clips appear after our team has checked them." label="Change what you look for" to="/reels/start" icon="play" />
  return (
    <ul className="mx-auto max-w-md snap-y space-y-s4">
      {v.clips.map((c) => (
        <li key={c.id} className="relative h-[72vh] min-h-[420px] snap-start overflow-hidden rounded-lg bg-ink text-on-ink shadow-pop">
          <img src={c.photo} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70" />
          {c.video ? <button type="button" aria-label={`${t('Play')}: ${c.title}`} onClick={() => v.play(c.id)} className="absolute left-1/2 top-1/3 flex h-16 w-16 -translate-x-1/2 items-center justify-center rounded-pill bg-on-ink/90 text-ink"><Icon name="play" filled className="h-8 w-8" /></button> : null}
          <div className="absolute inset-x-0 bottom-0 space-y-s2 bg-ink/80 p-s4">
            <p className="font-display text-xl font-bold">{c.title}</p>
            {v.open?.id === c.id ? <p role="status" className="text-sm">{t('Playing a sample. The real clip comes with the video service.')}</p> : <p className="text-sm">{c.text}</p>}
            <p className="text-xs">{[c.kind, c.place, c.language, c.length].filter(Boolean).join(' · ')}</p>
            <p className="text-xs">{t('From {source}, {date}', { source: c.source, date: c.date })}</p>
            {c.to ? <div className="flex gap-s2"><Button label={t('See this land')} onPress={() => v.go(c)} /><button type="button" aria-pressed={v.saved(c)} aria-label={t(v.saved(c) ? 'Remove from saved' : 'Save this land')} onClick={() => v.save(c)} className="flex h-11 w-11 items-center justify-center rounded-pill bg-on-ink/20"><Icon name="heart" filled={v.saved(c)} /></button></div> : null}
          </div>
        </li>
      ))}
    </ul>
  )
}
