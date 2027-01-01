/** Visits to the land, complaints, and help from a partner. Words are the words on the screen. */
const LAND = '8,199 sq ft commercial frontage, Satyabadi'
const VISITS = '/admin/site-visits'
/** The button that does it, at the end of an open sheet (on the web the sheet also has a "Cancel" that closes it). */
const last = async (w, name) => w.tap(name, { nth: (await (await w.where()).getByRole('button', { name, exact: true }).count()) - 1 })

// ── Buyer
const openPlot = async (w) => { await w.as('per-buyer', '/search'); await w.tap(LAND); await w.see('open-plot'); await w.text('Visit this land') }
const book = async (w) => {
  await w.when('Which day and time suits you?')
  await w.tick('I consent')
  await w.tap('Visit this land')
}
const ask = async (w) => {
  await openPlot(w)
  await w.tap('Visit this land')
  await w.see('pick-slot')
  await book(w)
  await w.see('sent')
  await w.text('You asked for 22 Dec')
  await w.tap('See my visits')
  await w.see('waiting')
  await w.text(LAND)
  await w.text('Status Requested')
}
const back = async (w) => { await w.as('per-buyer', '/notifications'); await w.tap('Your site visit is planned') }
const change = async (w, kind) => {
  await w.tap(new RegExp(`^${kind} · .*Satyabadi`))
  await w.see('ask-change')
  if (kind === 'Change the time') await w.when('New day and time', 4, 2)
  await w.type('Reason', 'My father can only come later')
  await w.tap(new RegExp(`^${kind} · .*Satyabadi`))
  await w.see('change-open')
  await w.text('My father can only come later')
}

// ── Support
const ready = async (w, ticks) => {
  await w.tap('What is ready?')
  for (const x of ticks) await w.tick(x)
  if (ticks.includes('Host agreed')) await w.pick('Host party', 'Owner')
  await w.tap('What is ready?')
}
const ALL = ['Location clear', 'Host agreed', 'Coordinator available', 'Buyer confirmed', 'Host confirmed']
const plan = async (w, day = 1, anyway = false) => {
  await w.when('Scheduled at', day)
  await w.type('Meeting point', 'Satyabadi bus stand')
  await w.pick('Coordinator type', 'Field team')
  await w.pick('Coordinator user', 'Bikash Rout')
  if (anyway) await w.tick('Plan it anyway')
  await w.tap('Schedule visit')
}
const supportPlans = async (w, land = LAND) => {
  await w.as('per-support', VISITS)
  await w.tap(land)
  await w.tap('Start readiness check')
  await ready(w, ALL)
  await w.tap('Schedule visit')
  await plan(w)
  await w.text('Satyabadi bus stand')
}
const supportCancels = async (w, land = LAND) => {
  await w.as('per-support', VISITS)
  await w.tap(land)
  await w.tap(/^Cancel the visit|^Write the result/)
  await w.tap('Cancel', { role: 'button' })
  await w.type('Outcome reason', 'The buyer said no on the phone')
  await w.type('Next action', 'Nothing more to do')
  await last(w, 'Cancel')
  await w.text('Cancel: done')
}

const handled = async (w, land = LAND) => {
  await w.as('per-support', VISITS)
  await w.tap(land)
  await w.tap('Reschedule', { role: 'link' })
  await w.tap('Mark handled')
  await w.text('Handled')
}
const moves = async (w, land = LAND) => {
  await w.as('per-support', VISITS)
  await w.tap(land)
  await w.tap('Reschedule', { role: 'button' })
  await w.when('New day and time', 5, 2)
  await w.type('Outcome reason', 'The father of the buyer comes later')
  await w.type('Next action', 'Confirm the new slot with both')
  await w.tap('Reschedule')
}
const done = async (w, land = LAND) => {
  await w.tap('Record: completed')
  await w.tick('Buyer attended')
  await w.type('Buyer feedback', 'Road is narrow for a truck')
  await w.type('Next action', 'Call the buyer on Monday')
  await w.tap('Record: completed')
  await w.text('Record: completed: done')
}

// ── A visit Support works on: "Commercial frontage…", asked for by Priya, nobody has it yet
const ROAD = 'Commercial frontage on Cuttack'
const openVisit = async (w) => {
  await w.as('per-support', '/staff')
  await w.tap('Site visits')
  await w.see('queue')
  await w.tap('No coordinator')
  await w.text(ROAD)
  await w.noText('Residential plot in Patia')
  await w.tap('No coordinator')
  await w.tap(ROAD)
  await w.see('readiness')
  await w.text('Priya Mohanty')
  await w.tap('Start readiness check')
}
const cancels = async (w) => {
  await w.tap('Cancel')
  await w.see('cancel')
  await w.tap('Cancel')
  await w.type('Outcome reason', 'The owner sold the land')
  await w.type('Next action', 'Show the buyer other land')
  await last(w, 'Cancel')
  await w.text('Cancel: done')
  await w.text('The owner sold the land')
}

// ── Field agent: a request of Priya that Support planned with Bikash
const plannedForAgent = async (w, hours = 72) => {
  await w.as('per-buyer', '/search')
  await w.tap(LAND)
  await w.tap('Visit this land')
  await book(w)
  await w.text('Visit asked for')
  await supportPlans(w)
  if (hours) await w.later(hours)
}
const agentOpens = async (w) => {
  await w.as('per-field', '/staff')
  await w.tap('Site visits')
  await w.see('mine')
  await w.text('Priya Mohanty')
  await w.noText('mango orchard')
  await w.tap(LAND)
  await w.see('open')
  await w.text('3456')
  await w.noText('9861023456')
}
const flags = async (w) => {
  await w.tap('Flag a problem')
  await w.see('issue')
  await w.pick('What kind of problem', 'Property mismatch')
  await w.type('What happened', 'The corner stone is ten metres inside the road')
  await w.tap('Flag a problem')
  await w.text('The corner stone is ten metres inside the road')
}
const adminReads = async (w) => {
  await plannedForAgent(w)
  await agentOpens(w)
  await flags(w)
  await w.as('per-admin', '/notifications')
  await w.tap('A problem was flagged on a site visit')
  await w.see('admin-review')
  await w.text('The corner stone is ten metres inside the road')
}
const decides = async (w, what) => {
  await w.tap(what)
  await w.type('Hold decision reason', 'The stones and the land record do not agree')
  await w.tap(what)
}

// ── Reporting a land
const SHARED = '/s/shr-003'
const reports = async (w, words = 'The price on the board at the land is lower') => {
  await w.pick('What is wrong?', 'Wrong details or price')
  await w.type('Tell us more', words)
  await w.tap('Report a problem')
  await w.text('Ticket C-')
}

// ── Complaints
const TELLS = 'Listed size is 2 acre but the owner says 1.6 acre'
/** Somebody calls; Support writes it down and opens the new ticket. */
const logs = async (w, who = 'Ananya Iyer') => {
  await w.tap('Write down a complaint')
  await w.pick('Type', 'Wrong details')
  await w.pick('Priority', 'Normal')
  await w.pick('Listing', '16 guntha farmland, Hullahalli')
  await w.pick('Complainant account', who)
  await w.type('Description', TELLS)
  await w.tap('Write down a complaint')
  await w.text('Saved.')
  w.ticket = (await w.rows('complaint'))[0].ticketNo
}
const takes = async (w, who) => {
  await w.as('per-support', '/staff')
  await w.tap('Complaints')
  await w.see('queue')
  await logs(w, who)
  await w.tap(w.ticket)
  await w.see('take')
  await w.text(TELLS)
  await w.tap('Assign')
  await w.pick('Owner', 'Rohit Swain')
  await w.tap('Assign')
  await w.text('Rohit Swain')
}
const reads = async (w) => {
  await w.tap('Link an article')
  await w.pick('Which article?', 'Refund policy for paid services')
  await w.tap('Link an article')
  await w.text('Article linked')
  await w.see('investigate')
}
const settles = async (w) => {
  await w.tap('Record a decision')
  await w.see('decide')
  await w.pick('Decision action', 'Resolve')
  await w.type('Decision reason', 'The owner corrected the size on the listing')
  await w.tap('Record a decision')
  await w.text('The owner corrected the size on the listing')
}
const tells = async (w) => {
  await w.tap('Send the outcome message')
  await w.pick('Which approved message?', 'Resolved')
  await w.tap('Send the outcome message')
  await w.text('We have looked into your complaint')
}
const closes = async (w) => {
  await w.tap('Close ticket')
  await w.see('close')
  await w.pick('Closure outcome', 'Resolved')
  await w.type('Closure reason', 'The caller is happy with the answer')
  await w.tap('Close ticket')
  await w.text('The caller is happy with the answer')
}
const closedOne = async (w) => {
  await takes(w)
  await reads(w)
  await settles(w)
  await tells(w)
  await w.see('tell')
  await closes(w)
}

// ── Partners
const PARTNER = 'Mohanty & Associates'
const NEED = 'The buyer wants a lawyer to read the old deeds'
const panel = async (w) => { await w.as('per-admin', '/staff'); await w.tap('Partners'); await w.see('list') }
const newNeed = async (w, type = 'Legal', land = '2.5 acre farmland near Jatni highway', customer = 'Ananya Iyer') => {
  await w.tap('New referral')
  await w.see('new')
  await w.pick('Customer', customer)
  w.customer = { signedInAccountId: 'acc-018' }
  await w.pick('Which help?', type)
  await w.pick('Where does it come from?', 'Support raised')
  await w.pick('Listing', land)
  await w.type('What does the customer need?', NEED)
  await w.tap('Open the referral')
}
const choose = async (w) => {
  await w.tap('Choose a partner')
  await w.pick('Which partner?', PARTNER)
  await w.tap('Choose a partner')
  await w.text('Partner chosen')
}
const asked = async (w) => {
  await panel(w)
  await newNeed(w)
  await w.see('select')
  await w.text(NEED)
  await choose(w)
  await w.see('ask')
  await w.text('What may be shared')
  await w.tap('Request customer consent')
  await w.see('wait')
  await w.text('Request customer consent: done')
}
const says = async (w, answer) => {
  await w.as('per-buyer', '/notifications', w.customer ?? {})
  await w.tap('A partner can help you')
  await w.tap(answer)
  await w.text(/^Yes/.test(answer) ? 'You said yes' : 'Nothing is asked from you here now')
}
const agreed = async (w) => {
  await asked(w)
  await says(w, 'Yes, share these details')
  await w.as('per-admin', '/notifications')
  await w.tap('A customer agreed to a partner referral')
  await w.see('handoff')
}
const handsOver = async (w, how = 'A link with a code') => {
  await w.tap('Hand over')
  await w.pick('How?', how)
  await w.tap('Hand over')
  await w.text(how === 'By phone' ? 'Say only this on the phone' : 'Handed over')
}
const stops = async (w) => {
  await w.tap('Stop the hand-off')
  await w.type('Why it was stopped', 'The partner asked for the full land record')
  await w.tap('Stop the hand-off')
  await w.text('The partner asked for the full land record')
  await w.as('per-admin', '/admin/partners')
  await w.tap('Incidents')
  await w.tap('Over sharing')
  await w.see('stop')
  await w.text('The partner asked for the full land record')
  await w.tap('Contain (suspend partner)')
  await w.tap('Contain (suspend partner)')
  await w.text('Contain (suspend partner): done')
  await w.see('stopped')
  await w.tap(PARTNER)
  await w.text('Suspended')
}
/** The need of Priya that is open already: Admin picks the partner and asks her. */
const ASKS = async (w) => {
  w.customer = {}
  await w.as('per-admin', '/admin/partners')
  await w.tap('R-000002')
  await choose(w)
  await w.tap('Request customer consent')
  await w.text('Request customer consent: done')
}
const handed = async (w, how) => { await w.as('per-admin', '/admin/partners'); await w.tap('R-000002'); await handsOver(w, how) }
const message = async (w) => { await w.as('per-buyer', '/'); await w.tap('Messages', { page: true }); await w.see('told'); await w.tap('A partner can help you'); await w.see('see') }
/** The link and the code the partner gets. */
const packet = async (w) => { await ASKS(w); await says(w, 'Yes, share these details'); await handed(w); const p = (await w.rows('handoffPacket'))[0]; return { link: `/partner/handoff/${p.id}`, code: p.accessCode } }
/** A link that the partner has from before, and its code. */
const LINK = '/partner/handoff/hpa-001'
const KEY = '482913'
const tries = async (w, code) => { await w.type('6-digit code', code); await w.tap('Check the code') }

export default {
  'buyer-site-visit': [
    // Asked, changed while waiting, moved by Support, cancelled by Support
    async (w) => {
      await ask(w)
      await change(w, 'Change the time')
      await supportPlans(w)
      await moves(w)
      await w.as('per-buyer', '/notifications')
      await w.tap('Your site visit moves to another day')
      await w.see('waiting')
      await w.text('Moved to a new time')
      await supportCancels(w)
      await w.as('per-buyer', '/buyer/activity')
      await w.tap('Visits', { role: 'link' })
      await w.see('cancelled')
      await w.text('Status Cancelled')
      await w.noText('The buyer said no on the phone')
    },
    // Planned, a change that stays at the same time, then the visit and its result
    async (w) => {
      await ask(w)
      await supportPlans(w)
      await back(w)
      await w.see('scheduled')
      await w.text('Status Scheduled')
      await change(w, 'Change the time')
      await handled(w)
      await w.as('per-buyer', '/buyer/activity')
      await w.tap('Visits', { role: 'link' })
      await w.see('scheduled')
      await w.text('Handled')
      await w.later(72)
      await w.as('per-field', VISITS)
      await w.tap(LAND)
      await w.tap('Write the result')
      await done(w)
      await w.as('per-buyer', '/buyer/activity')
      await w.tap('Visits', { role: 'link' })
      await w.see('result')
      await w.text('Visit done')
      await w.noText('Road is narrow for a truck')
      await w.noText('Call the buyer on Monday')
    },
    // The buyer asks to cancel; Support does it
    async (w) => {
      await ask(w)
      await supportPlans(w)
      await back(w)
      await w.see('scheduled')
      await change(w, 'Cancel')
      await supportCancels(w)
      await w.as('per-buyer', '/buyer/activity')
      await w.tap('Visits', { role: 'link' })
      await w.see('cancelled')
      await w.text('Status Cancelled')
    },
    // Support cancels a planned visit
    async (w) => {
      await ask(w)
      await supportPlans(w)
      await back(w)
      await w.see('scheduled')
      await supportCancels(w)
      await w.as('per-buyer', '/buyer/activity')
      await w.tap('Visits', { role: 'link' })
      await w.see('cancelled')
      await w.text('Status Cancelled')
    },
    // A guest signs in first and comes back to the same land
    async (w) => {
      await w.as('per-guest', '/search')
      await w.tap(LAND)
      await w.see('open-plot')
      await w.tap('Visit this land')
      await w.tap('English')
      await w.see('sign-in')
      await w.type('Mobile number', '9040081798')
      await w.tap('Send the code')
      await w.type('6-digit code', '123456')
      await w.tap('Check the code')
      await w.text(LAND)
      await w.tap('Visit this land')
      await w.see('pick-slot')
      await book(w)
      await w.see('sent')
    },
    async (w) => {
      await w.as('per-guest', '/search')
      await w.tap(LAND)
      await w.see('open-plot')
      await w.tap('Visit this land')
      await w.tap('English')
      await w.see('sign-in')
      await w.tap('Back')
      await w.tap('Back')
      await w.see('not-now')
      await w.text(LAND)
    },
    // The owner pauses the land while the buyer looks at it
    async (w) => {
      await w.as('per-buyer', '/listings/lst-001')
      await w.see('open-plot')
      await w.as('per-seller', '/seller/listings')
      await w.tap('2.5 acre farmland near Jatni highway')
      await w.tap('Pause')
      await w.as('per-buyer', '/listings/lst-001')
      await w.see('not-live')
      await w.text('is not on offer now')
    },
    // What the buyer must read about a planned visit: when, where and who
    async (w) => {
      await ask(w)
      await supportPlans(w)
      await back(w)
      await w.see('scheduled')
      await w.text('Satyabadi bus stand')
      await w.text('Bikash Rout')
    },
  ],
  'support-coordinates-visit': [
    async (w) => {
      // Another visit of Bikash on the same day, so that the times clash
      await w.as('per-support', VISITS)
      await w.tap('1 acre mango orchard, Pipili')
      await ready(w, ALL)
      await w.tap('Schedule visit')
      await plan(w)
      await openVisit(w)
      await ready(w, ['Location clear'])
      await w.text('Not ready')
      await w.see('pending')
      await ready(w, ALL.slice(0, 3))
      await w.see('readiness')
      await w.tap('Schedule visit')
      await w.see('schedule')
      await plan(w, 3)
      await w.see('blocked')
      await w.text('The buyer must confirm the slot')
      await w.tap('Close')
      await ready(w, ALL)
      await w.see('readiness')
      await w.tap('Schedule visit')
      await w.see('schedule')
      await plan(w)
      await w.see('blocked')
      await w.text('This person has another visit within two hours')
      await w.tap('Close')
      await w.tap('Schedule visit')
      await w.see('schedule')
      await plan(w, 1, true)
      await w.text('Schedule visit: done')
      await w.see('scheduled')
      await w.text('Satyabadi bus stand')
      await w.text('Bikash Rout')
      await w.tap('Reschedule', { role: 'link' })
      await w.tap('Mark handled')
      await w.text('Handled')
      await w.later(72)
      await w.as('per-support', VISITS)
      await w.tap(ROAD)
      await w.tap('Write the result')
      await w.see('outcome')
    },
    async (w) => {
      await openVisit(w)
      await ready(w, ALL)
      await w.tap('Schedule visit')
      await w.see('schedule')
      await plan(w)
      await w.see('scheduled')
      await w.later(72)
      await w.as('per-support', VISITS)
      await w.tap(ROAD)
      await w.tap('Write the result')
      await w.see('outcome')
      await done(w)
      await w.tap('Back')
      await w.see('closed')
      await w.text('Road is narrow for a truck')
    },
    // Moved to another day: the old visit ends, a linked new one begins
    async (w) => {
      await openVisit(w)
      await ready(w, ALL)
      await w.tap('Schedule visit')
      await w.see('schedule')
      await plan(w)
      await w.see('scheduled')
      await w.tap('Write the result')
      await w.see('outcome')
      await w.tap('Reschedule')
      await w.when('New day and time', 5, 2)
      await w.type('Outcome reason', 'The owner is away that day')
      await w.type('Next action', 'Confirm the new slot with both')
      await w.tap('Reschedule')
      await w.text('Reschedule: done')
      await w.tap('Back')
      await w.tap('Back')
      await w.tap(ROAD)
      await w.see('new-visit')
      await w.text('Requested')
      await w.tap('Start readiness check')
      await w.see('readiness')
    },
    async (w) => {
      await openVisit(w)
      await ready(w, ALL)
      await w.tap('Schedule visit')
      await w.see('schedule')
      await plan(w)
      await w.see('scheduled')
      await w.tap('Write the result')
      await w.see('cancel')
      await w.tap('Cancel')
      await w.type('Outcome reason', 'The owner sold the land')
      await w.type('Next action', 'Show the buyer other land')
      await last(w, 'Cancel')
      await w.text('Cancel: done')
      await w.text('The owner sold the land')
    },
    // Cancelled before it is planned
    async (w) => { await openVisit(w); await cancels(w) },
    async (w) => { await openVisit(w); await ready(w, ['Location clear']); await w.see('pending'); await cancels(w) },
    async (w) => {
      await openVisit(w)
      await w.tap('Schedule visit')
      await w.see('schedule')
      await plan(w)
      await w.see('blocked')
      await w.text('Readiness: the location must be clear')
      await w.tap('Close')
      await cancels(w)
    },
    async (w) => {
      await openVisit(w)
      await ready(w, ALL)
      await w.tap('Schedule visit')
      await w.see('schedule')
      await plan(w)
      await w.see('scheduled')
      await w.tap('Write the result')
      await w.see('outcome')
      await w.tap('Reschedule')
      await w.when('New day and time', 5, 2)
      await w.type('Outcome reason', 'The owner is away that day')
      await w.type('Next action', 'Confirm the new slot with both')
      await w.tap('Reschedule')
      await w.tap('Back')
      await w.tap('Back')
      await w.tap(ROAD)
      await w.see('new-visit')
      await cancels(w)
    },
  ],
  'field-agent-visit-and-admin-hold': [
    async (w) => {
      await plannedForAgent(w, 0)
      await agentOpens(w)
      await w.tap('Write the result')
      await w.see('outcome')
      await w.tap('Record: completed')
      await w.type('Next action', 'Call the buyer on Monday')
      await w.tap('Record: completed')
      await w.text('The visit time has not come yet')
      await w.tap('Close')
      await w.later(72)
      await w.as('per-field', '/staff')
      await w.tap('Site visits')
      await w.tap(LAND)
      await w.tap('Write the result')
      await done(w)
      await w.tap('Back')
      await w.see('done')
      await w.text('Road is narrow for a truck')
    },
    async (w) => {
      await plannedForAgent(w)
      await agentOpens(w)
      await w.tap('Write the result')
      await w.see('outcome')
      await w.tap('Record: no-show')
      await w.pick('No show party', 'Buyer')
      await w.type('Next action', 'Ask the buyer for a new day')
      await w.tap('Record: no-show')
      await w.text('Record: no-show: done')
      await w.tap('Back')
      await flags(w)
      await w.see('done')
    },
    async (w) => {
      await adminReads(w)
      await decides(w, 'Hold the listing')
      await w.text('Hold the listing: done')
      await w.see('held')
      await w.as('per-buyer', '/search')
      await w.type('Village, block or district', 'Satyabadi')
      await w.tap('Search', { role: 'button' })
      await w.noText(LAND)
    },
    async (w) => {
      await adminReads(w)
      await decides(w, 'No hold needed')
      await w.text('No hold needed: done')
      await w.see('no-hold')
      await w.text('The stones and the land record do not agree')
      await w.as('per-buyer', '/search')
      await w.text(LAND)
    },
    async (w) => {
      await adminReads(w)
      // The verification team closed this land in the meantime, so a hold cannot be put on it
      await w.outside('listing', 'lst-022', { status: 'ARCHIVED' })
      await decides(w, 'Hold the listing')
      await w.text(/could not|cannot/i)
      await w.see('retry')
      await w.outside('listing', 'lst-022', { status: 'VERIFIED' })
      await w.tap('Hold the listing')
      await w.see('admin-review')
    },
  ],
  'report-a-listing': [
    async (w) => {
      await w.as('per-buyer', SHARED)
      await w.see('see')
      await w.tap('Open the full page')
      await w.tap('Report a problem')
      await w.see('form')
      await reports(w)
      await w.see('sent')
      const ticket = (await w.rows('complaint'))[0].ticketNo
      await w.as('per-support', '/admin/complaints')
      await w.tap(ticket)
      await w.text('The price on the board at the land is lower')
      await w.tap('Assign')
      await w.pick('Owner', 'Rohit Swain')
      await w.tap('Assign')
      await tells(w)
      await w.as('per-buyer', '/')
      await w.tap('Messages', { page: true })
      await w.see('told')
      await w.text(`About your report ${ticket}`)
      await w.text('We have looked into your complaint')
    },
    // Five reports today, then no more until tomorrow
    async (w) => {
      await w.as('per-buyer', '/search')
      for (const land of ['37 cent farmhouse land, Kaza', '37 guntha residential plot, Nittur', '4.3 acre farmland, Bilikere', '31 guntha farmland, Hullahalli', '5.7 acre farmland, Athagarh']) {
        await w.tap(land)
        await w.tap('Report a problem')
        await reports(w)
        await w.tap('Back')
      }
      await w.as('per-buyer', SHARED)
      await w.see('see')
      await w.tap('Open the full page')
      await w.tap('Report a problem')
      await w.see('form')
      await w.pick('What is wrong?', 'Land dispute')
      await w.tap('Report a problem')
      await w.text('You can send up to 5 reports a day')
      await w.see('limit')
    },
    async (w) => {
      await w.as('per-buyer', SHARED)
      await w.see('see')
      await w.tap('Open the full page')
      await w.tap('Report a problem')
      await w.see('form')
      await w.pick('What is wrong?', 'Other')
      await w.tap('Close')
      await w.see('leave')
      await w.noText('Ticket C-')
    },
    async (w) => {
      await w.as('per-buyer', SHARED)
      await w.see('see')
      await w.tap('Open the full page')
      await w.see('leave')
      await w.text('2.3 acre farmland, Kolakaluru')
    },
    // A guest signs in first and then goes on with the report
    async (w) => {
      await w.as('per-guest', SHARED)
      await w.see('see')
      await w.tap('Open the full page')
      await w.tap('Report a problem')
      await w.tap('English')
      await w.see('login')
      await w.type('Mobile number', '9040081798')
      await w.tap('Send the code')
      await tries(w, '123456')
      await w.text('2.3 acre farmland, Kolakaluru')
      await w.tap('Report a problem')
      await w.see('form')
      await reports(w)
      await w.see('sent')
    },
    async (w) => {
      await w.as('per-guest', SHARED)
      await w.see('see')
      await w.tap('Open the full page')
      await w.tap('Report a problem')
      await w.tap('English')
      await w.see('login')
      await w.tap('Back')
      await w.tap('Back')
      await w.see('leave')
    },
  ],
  'handle-a-complaint': [
    // The tickets that came in before are in the queue
    async (w) => {
      await w.as('per-support', '/staff')
      await w.tap('Complaints')
      await w.see('queue')
      await w.tap('Nobody has it')
      await w.tap('C-000004')
      await w.see('take')
      await w.text(TELLS)
    },
    // Amit Agarwal is the customer account of Rohit himself
    async (w) => {
      await w.as('per-support', '/admin/complaints')
      await w.tap('Write down a complaint')
      await w.pick('Type', 'Wrong details')
      await w.pick('Priority', 'Normal')
      await w.pick('Complainant account', 'Amit Agarwal')
      await w.type('Description', TELLS)
      await w.tap('Write down a complaint')
      await w.text('Saved.')
      await w.tap((await w.rows('complaint'))[0].ticketNo)
      await w.tap('Assign')
      await w.pick('Owner', 'Rohit Swain')
      await w.tap('Assign')
      await w.text('This record belongs to your own customer account')
    },
    async (w) => {
      await takes(w)
      await reads(w)
      await settles(w)
      await w.tap('Close ticket')
      await w.pick('Closure outcome', 'Resolved')
      await w.type('Closure reason', 'The caller is happy with the answer')
      await w.tap('Close ticket')
      await w.text('Send the outcome, or log the call, before closing')
      await w.tap('Close', { role: 'button' })
      await w.tap('Log a call or message')
      await w.pick('What happened', 'Attempt failed')
      await w.pick('How', 'Phone')
      await w.type('Note', 'Nobody picked up at noon')
      await w.tap('Log a call or message')
      await w.text('Nobody picked up at noon')
      await w.see('tell')
      await tells(w)
      await w.see('tell')
      await closes(w)
      await w.tap('Back')
      await w.see('closed')
      await w.text(w.ticket)
    },
    async (w) => {
      await closedOne(w)
      await w.tap('Reopen')
      await w.type('Why does it open again', 'The caller says the size is still wrong')
      await w.tap('Reopen')
      await w.see('reopen')
      await w.text('Reopen: done')
      await reads(w)
    },
    async (w) => {
      await closedOne(w)
      await w.tap('Back')
      await w.tap('Articles')
      await w.see('run-book')
      await w.tap('Write a run book')
      await w.type('Title', 'Size differs from the record')
      await w.type('Situation', 'A buyer says the land is smaller than listed')
      await w.type('Steps', 'Compare with the land record, then call the owner')
      await w.tap('Write a run book')
      await w.text('Size differs from the record')
      await w.as('per-admin', '/admin/complaints/knowledge')
      await w.tap('Approve')
      await w.text('Approve: done')
      await w.as('per-support', '/admin/complaints/knowledge')
      await w.tap('Complaints')
      await w.see('closed')
    },
    // Money back: the ticket waits for the refund case
    async (w) => {
      await takes(w, 'Ramesh Sahoo')
      await reads(w)
      await w.tap('Open a refund case')
      await w.see('decide')
      await w.pick('Linked order', 'Standard field monitoring')
      await w.type('Decision reason', 'The paper could not be shared after payment')
      await w.tap('Open a refund case')
      await w.text('The paper could not be shared after payment')
      await w.see('follow-up')
      await tells(w)
      await w.see('tell')
      await w.tap('Close ticket')
      await w.pick('Closure outcome', 'Resolved')
      await w.type('Closure reason', 'The caller is happy with the answer')
      await w.tap('Close ticket')
      await w.text('The refund case of this ticket is still open')
      await w.as('per-finance', '/admin/payments/refunds')
      await w.tap('Standard field monitoring')
      await w.tap('Start review')
      await w.as('per-admin', '/admin/payments/refunds')
      await w.tap('Standard field monitoring')
      await w.tap('Approve refund')
      await w.type('Decision reason', 'The visits never took place, so all goes back')
      await w.tap('Approve refund')
      await w.as('per-finance', '/admin/payments/refunds')
      await w.tap('Standard field monitoring')
      await w.tap('Execute refund')
      await w.tap('Gateway confirmed')
      await w.text('Gateway confirmed: done')
      await w.as('per-support', '/admin/complaints')
      await w.tap(w.ticket)
      await closes(w)
    },
    async (w) => {
      await takes(w)
      await reads(w)
      await w.tap('Escalate to Leadership')
      await w.see('escalate')
      await w.as('per-leadership', '/notifications')
      await w.tap('Complaint escalated')
      await w.tap(w.ticket)
      await settles(w)
    },
    async (w) => {
      await takes(w)
      await reads(w)
      await w.tap('Escalate to Leadership')
      await w.see('escalate')
      await w.as('per-leadership', '/notifications')
      await w.tap('Complaint escalated')
      await w.tap(w.ticket)
      await w.tap('Add a note')
      await w.type('Note for the team', 'Ask the owner for a new photo first')
      await w.tap('Add a note')
      await w.text('Ask the owner for a new photo first')
      await w.see('investigate')
    },
    async (w) => {
      await w.as('per-support', '/admin/complaints')
      await logs(w)
      const first = w.ticket
      await takes(w, 'Pooja Hegde')
      await w.tap('Merge as duplicate')
      await w.see('merge')
      await w.pick('Merged into ticket', first)
      await w.tap('Merge as duplicate')
      await w.text('Merge as duplicate: done')
      await w.tap('Back')
      await w.tap(first)
      // The person of the other ticket is kept on the one that goes on
      await w.text('Pooja Hegde')
    },
    // A ticket is opened again only with a reason, and gets new days to answer
    async (w) => {
      await closedOne(w)
      await w.tap('Reopen')
      await w.type('Why does it open again', 'The caller says the size is still wrong')
      await w.tap('Reopen')
      await w.see('reopen')
      await w.text('The caller says the size is still wrong')
    },
  ],
  'admin-refers-to-partner': [
    async (w) => {
      await agreed(w)
      await handsOver(w)
      await w.tap('Partner acknowledged')
      await w.text('Partner acknowledged: done')
      await w.see('progress')
      await w.tap('Close with outcome')
      await w.pick('Closure outcome', 'Completed')
      await w.type('Closure note', 'The lawyer read the deeds')
      await w.tap('Close with outcome')
      await w.text('The lawyer read the deeds')
      await w.see('done')
    },
    async (w) => {
      await asked(w)
      await says(w, 'No, do not share')
      await w.as('per-admin', '/notifications')
      await w.tap('A customer said no to a partner referral')
      await w.see('declined')
      await w.text('Declined by customer')
    },
    async (w) => { await agreed(w); await handsOver(w, 'By phone'); await stops(w) },
    async (w) => {
      await agreed(w)
      await handsOver(w)
      await w.tap('Partner acknowledged')
      await w.text('Partner acknowledged: done')
      await w.see('progress')
      await stops(w)
    },
    // The yes of the customer is too old at the hand-over: she is asked again
    async (w) => {
      await agreed(w)
      const ticket = (await w.rows('partnerReferral'))[0].referralNo
      await w.later(24 * 31)
      // The staff session has ended by then; Admin signs in again on that day
      await w.as('per-admin', '/admin/partners', { signedInAt: '2027-01-20T05:00:00.000Z' })
      await w.tap(ticket)
      await w.tap('Hand over')
      await w.pick('How?', 'A link with a code')
      await w.tap('Hand over')
      await w.text('The customer has not agreed, or took it back')
      await w.tap('Close', { role: 'button' })
      await w.tap('Request customer consent')
      await w.see('ask')
    },
    async (w) => {
      await panel(w)
      await newNeed(w, 'Finance')
      await w.see('refused')
      await w.text('Finance referrals are switched off in this phase')
    },
    // The same help for the same customer is open already (R-000002)
    async (w) => {
      await panel(w)
      await newNeed(w, 'Legal', undefined, 'Priya Mohanty')
      await w.see('refused')
      await w.text('already')
    },
    async (w) => {
      await panel(w)
      await newNeed(w, 'Document help', '5.7 acre farmland, Athagarh')
      await w.see('select')
      await w.as('per-admin', '/admin/partners')
      await w.tap(PARTNER)
      await w.tap('Suspend')
      await w.type('Suspension reason', 'The partner did not renew the data agreement')
      await w.tap('Suspend')
      await w.as('per-admin', '/admin/partners')
      await w.tap('R-000003')
      await w.tap('Choose a partner')
      await w.noText(PARTNER)
      await w.see('no-partner')
      await w.tap('Close', { role: 'button' })
      await w.text('Need open')
    },
    async (w) => {
      await panel(w)
      await w.tap('Partners', { role: 'link' })
      await w.tap('Add a partner')
      await w.type('Legal name', 'Puri Deed Helpers')
      await w.pick('Categories', 'Document help')
      await w.pick('Districts', 'Puri')
      await w.type('Data agreement ref', 'DA-2026-099')
      await w.date('Agreement valid until', '2027-12-31')
      await w.type('Contact name', 'Mina Das')
      await w.type('Contact mobile', '9437011223')
      await w.tap('Add a partner')
      await w.tap('Puri Deed Helpers')
      await w.see('add-partner')
      await w.tap('Record a review')
      await w.pick('Result', 'Approved')
      await w.type('What you checked', 'Office visited, papers and agreement seen')
      await w.tap('Record a review')
      await w.tap('Approve as second Admin')
      await w.text('Another Admin must first record a review that passed')
      await w.see('waiting-review')
      await w.text('Pending review')
    },
    async (w) => {
      await panel(w)
      await w.tap('Partners', { role: 'link' })
      await w.tap('Add a partner')
      await w.type('Legal name', 'Puri Deed Helpers')
      await w.pick('Categories', 'Document help')
      await w.pick('Districts', 'Puri')
      await w.type('Data agreement ref', 'DA-2026-099')
      await w.date('Agreement valid until', '2027-12-31')
      await w.type('Contact name', 'Mina Das')
      await w.type('Contact mobile', '9437011223')
      await w.tap('Add a partner')
      await w.tap('Puri Deed Helpers')
      await w.see('add-partner')
      await w.tap('Record a review')
      await w.pick('Result', 'Approved')
      await w.type('What you checked', 'Office visited, papers and agreement seen')
      await w.tap('Record a review')
      // Ananya Rath, the second Admin
      await w.as('per-admin', '/admin/partners/all', { signedInEmployeeId: 'emp-002' })
      await w.tap('Puri Deed Helpers')
      await w.tap('Approve as second Admin')
      await w.text('Approve as second Admin: done')
      await w.as('per-admin', '/admin/partners')
      await newNeed(w, 'Document help', '1 acre mango orchard, Pipili')
      await w.tap('Choose a partner')
      await w.pick('Which partner?', 'Puri Deed Helpers')
      await w.tap('Choose a partner')
      await w.text('Partner chosen')
    },
  ],
  'customer-consent': [
    async (w) => {
      await ASKS(w)
      await message(w)
      await w.text(PARTNER)
      await w.text('9861023456')
      await w.text('Khordha')
      await w.text('We share no papers')
      await w.tap('Yes, share these details')
      await w.text('You said yes')
      await w.see('agree')
      await handed(w)
      await w.as('per-buyer', '/notifications')
      await w.tap('A partner can help you')
      await w.see('shared')
      await w.text('You said yes')
      const p = (await w.rows('handoffPacket'))[0]
      await w.as('per-guest', `/partner/handoff/${p.id}`)
      await tries(w, p.accessCode)
      await w.tap('I have the details')
      await w.as('per-buyer', '/notifications')
      await w.tap('A partner can help you')
      await w.see('fine')
    },
    async (w) => {
      await ASKS(w)
      await message(w)
      await w.tap('Yes, share these details')
      await w.text('You said yes')
      await w.see('agree')
      await handed(w)
      await w.as('per-buyer', '/notifications')
      await w.tap('A partner can help you')
      await w.see('shared')
      await w.tap('Take my yes back')
      await w.tap('Take my yes back')
      await w.text('Withdrawn. Nothing more is shared')
      await w.see('withdraw')
      await w.as('per-guest', `/partner/handoff/${(await w.rows('handoffPacket'))[0].id}`)
      await w.text('This link has ended')
    },
    async (w) => {
      await ASKS(w)
      await message(w)
      await w.tap('Yes, share these details')
      await w.text('You said yes')
      await w.see('agree')
      await w.tap('Take my yes back')
      await w.tap('Take my yes back')
      await w.text('Withdrawn. Nothing more is shared')
      await w.see('withdraw')
    },
    async (w) => {
      await ASKS(w)
      await message(w)
      await w.tap('Back')
      await w.see('later')
      await w.tap('A partner can help you')
      await w.see('see')
      await w.tap('No, do not share')
      await w.text('Nothing is asked from you here now')
      await w.see('decline')
    },
    // Nobody answers for more than a month
    async (w) => {
      await ASKS(w)
      await message(w)
      await w.tap('Back')
      await w.see('later')
      await w.later(24 * 35)
      await w.as('per-buyer', '/notifications')
      await w.tap('A partner can help you')
      await w.text('May we share your details?')
      await w.noText('Yes, share these details')
      await w.see('expired')
    },
    // The customer changes the name while the question is open: the page says so and asks again
    async (w) => {
      await ASKS(w)
      await message(w)
      await w.as('per-buyer', '/account')
      await w.type('Name', 'Priya Mohanty Das')
      await w.tap('Save')
      await w.as('per-buyer', '/notifications')
      await w.tap('A partner can help you')
      await w.text('Priya Mohanty Das')
      await w.text('changed')
      await w.see('changed')
      await w.tap('Back')
      await w.tap('A partner can help you')
      await w.see('see')
    },
  ],
  'partner-opens-details': [
    async (w) => {
      await w.as('per-guest', LINK)
      await w.see('link')
      await w.noText('Amit Agarwal')
      await tries(w, '000000')
      await w.text('That code is not right')
      await w.see('code')
      await tries(w, KEY)
      await w.text('Amit Agarwal')
      await w.text('9938056789')
      await w.see('view')
      await w.noText('XXXX')
      await w.tap('I have the details')
      await w.see('ack')
      await w.text('You have confirmed this')
      await w.text('Thank you')
    },
    async (w) => {
      await w.as('per-guest', LINK)
      await w.see('link')
      await tries(w, '000000')
      await w.text('That code is not right')
      await w.see('code')
      for (let i = 0; i < 4; i++) { await tries(w, '00000' + i); await w.page.waitForTimeout(200) }
      await tries(w, KEY)
      await w.text('Too many wrong codes')
      await w.see('locked')
      await w.noText('9938056789')
    },
    // The customer takes the yes back
    async (w) => {
      await w.as('per-guest', LINK)
      await w.see('link')
      await w.as('per-buyer', '/consent/prf-001', { signedInAccountId: 'acc-005' })
      await w.tap('Take my yes back')
      await w.tap('Take my yes back')
      await w.text('Withdrawn. Nothing more is shared')
      await w.as('per-guest', LINK)
      await w.see('dead')
      await w.text('This link has ended')
      await w.noText('Check the code')
    },
    // The day on the link has passed
    async (w) => {
      await w.as('per-guest', LINK)
      await w.see('link')
      await tries(w, '000000')
      await w.text('That code is not right')
      await w.see('code')
      await w.later(24 * 120)
      await tries(w, KEY)
      await w.text('This link has ended')
      await w.see('dead')
      await w.noText('9938056789')
    },
    // Opened three times already
    async (w) => {
      await w.as('per-guest', LINK)
      await w.see('link')
      await tries(w, '000000')
      await w.text('That code is not right')
      await w.see('code')
      for (let i = 0; i < 3; i++) { await tries(w, KEY); await w.text('9938056789'); await w.as('per-guest', LINK) }
      await tries(w, KEY)
      await w.text('This link has ended')
      await w.see('dead')
      await w.noText('9938056789')
    },
    // A link that Admin sends today works in the same way
    async (w) => {
      const p = await packet(w)
      await w.as('per-guest', p.link)
      await w.see('link')
      await tries(w, p.code)
      await w.text('Priya Mohanty')
      await w.text('9861023456')
    },
  ],
}
