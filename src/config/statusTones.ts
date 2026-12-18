/** config/statusTones.ts — which badge tone a lifecycle value gets. Display config, not domain logic. */
export type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

const RULES: { tone: Tone; match: RegExp }[] = [
  { tone: 'danger', match: /(REJECT|FAIL|SUSPEND|DROP|NO_SHOW|CANCEL|BLOCK|SPAM|REMOVED|DENIED|REFUSED|NOT_SERVICEABLE|DELETED|DEACTIVATED|NOT_AVAILABLE|CRITICAL|ARCHIVED|SUPPRESSED|EXPIRED|BREACH)/ },
  { tone: 'warning', match: /(HOLD|PENDING|MORE_INFO|DISPUT|ESCALAT|REVIEW|DUPLICATE|EDIT_REQUIRED|REOPENED|AWAITING|CONFLICT|APPROXIMATE|HIGH|STALE|WARN|OPEN|REQUESTED|NEEDS|INVITATION|DELAY|OVERDUE|AT RISK)/ },
  { tone: 'success', match: /(APPROVED|VERIFIED|COMPLETED|PAID|ACTIVE|PUBLISHED|VALID|RESOLVED|DELIVERED|REFUNDED|APPLIED|CLOSED|REGISTERED|ROUTED|PASS|READY|DONE|CONFIRMED|DOCUMENT_MATCHED|FIELD_CHECKED|REVIEWED|IN_PROGRESS|SCHEDULED|HANDED_OFF|ALLOWED|OK)$/ },
  { tone: 'neutral', match: /(DRAFT|NOT_YET|NONE|NORMAL|UNKNOWN|PAUSED|NOT_REQUESTED|NOT_CHECKED|RETIRED|MERGED|SUPERSEDED|DISCARDED)/ },
]

export function toneFor(value: unknown): Tone {
  const v = String(value ?? '').toUpperCase()
  for (const r of RULES) if (r.match.test(v)) return r.tone
  return 'info'
}
