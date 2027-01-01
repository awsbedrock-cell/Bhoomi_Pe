import type { Tone } from '@shared/config/statusTones'

const TONES: Record<Tone, string> = { success: 'bg-success-soft text-success', warning: 'bg-warning-soft text-warning', danger: 'bg-danger-soft text-danger', info: 'bg-info-soft text-info', neutral: 'bg-neutral-soft text-content-subtle' }
/** A short status in its colour. The word always says the state too. */
export default function Badge({ text = '', tone = 'info' }: { text?: string; tone?: Tone }) {
  return <span className={`inline-flex max-w-full items-center rounded-pill px-s3 py-s1 text-xs font-bold ${TONES[tone]}`}>{text}</span>
}
