/** Buying: finding land, its boundary, saving and sharing, asking, papers and payments, and the clips buyers trust. */
const CODE = '123456'
const PRIYA = '9861023456'
const LAND = { 'lst-001': ['Bentapur', '2.5 acre farmland'], 'lst-002': ['Patia', 'Residential plot in Patia'], 'lst-003': ['Pipili', '1 acre mango orchard'], 'lst-004': ['Banki', 'Commercial frontage on Cuttack'], 'lst-020': ['Jatni', '28 decimal farmhouse land'] }
const must = (ok, what) => { if (!ok) throw new Error(what) }
/** Looks for the place, as everybody does, and opens the land from the results. */
const lookFor = async (w, place) => { await w.tap('Buy', { page: true }); await w.type('Village, block or district', place); await w.tap('Search', { role: 'button' }); await w.text('verified listings') }
const openLand = async (w, id) => { await lookFor(w, LAND[id][0]); await w.tap(LAND[id][1], { role: 'link' }); await w.text('What we checked') }
/** Price: on the phone it is in a sheet with its own button to close it; on the web it opens under the search. */
const setBudget = async (w, from, to) => {
  if (!(await w.page.getByLabel('Price from').locator('visible=true').count())) await w.tap('Type, size and price', { role: 'button' })
  await w.type('Price from', from); await w.type('Price up to', to)
}
const showResults = async (w) => { const sheet = w.page.getByRole('button', { name: /^Show \d+ listings/ }); await w.tap((await sheet.count()) ? /^Show \d+ listings/ : 'Search', { role: 'button' }) }
/** A pin is a link on the web and a shape on the phone. */
const tapPin = async (w, id) => { await w.page.locator(`[data-testid="pin-${id}"] circle, svg a[href*="${id}"] circle`).locator('visible=true').last().click({ force: true }); w.moved = true; await w.still() }
/** The code from the SMS, and the new terms for somebody who was away. */
const signIn = async (w, mobile = PRIYA) => {
  await w.type('Mobile number', mobile); await w.tap('Send the code'); await w.text('Sent to +91')
  await w.type('6-digit code', CODE); await w.tap('Check the code')
  if ((await w.here()) === 'updated-terms') { await w.tick('I accept the new Terms'); await w.tap('Accept and go on') }
}
const menu = async (w, name) => { await w.tap('Menu', { role: 'button', page: true }); await w.tap(name, { role: 'link' }) }
const savedBy = async (w, id, buyerId) => (await w.rows('savedListing')).filter((x) => x.listingId === id && !x.deletedAt && x.buyerId === buyerId)
const leads = async (w) => (await w.rows('buyerLead')).length

// ── Papers and payments
/** Priya asks for the papers of a land and stands at the unpaid order. */
const orderPapers = async (w, id = 'lst-002') => {
  await w.as('per-buyer', '/')
  await openLand(w, id)
  await w.tap('See the papers'); await w.tick('I consent'); await w.tap('See the papers')
  await w.text('My paper requests')
  await w.tap('ROR', { role: 'link' })
  await w.text('Waiting for your payment')
  await w.tap('Go to the payment')
  await w.text('Not paid yet')
}
const pay = async (w, button, answer) => { await w.tap(button); await w.tick('I accept the terms'); await w.pick('how does the bank answer', answer); await w.tap(button) }
/** The reviewer keeps only the requests that wait, and opens the one with this paper. */
const openWaiting = async (w, paper, who = 'per-support') => {
  await w.as(who, '/admin/document-requests')
  if (w.journey.id === 'document-request-review-and-return') await w.see('queue')
  const sheet = (await w.page.getByRole('button', { name: 'Filter' }).locator('visible=true').count()) > 0
  if (sheet) await w.tap('Filter')
  await w.pick('Status', 'Under review')
  if (sheet) await w.tap('Show the list')
  await w.type('Search this list', paper === 'ROR' ? 'Patia' : 'Jatni highway')
  await w.tap(paper, { role: 'link' })
}
const approveRequest = async (w, paper = 'ROR') => { await openWaiting(w, paper); await w.text('Priya Mohanty'); await w.tap(/^Approve/, { role: 'button' }); await w.text('Approved') }
const myRequest = async (w, name = 'ROR') => { await w.as('per-buyer', '/buyer/document-requests'); await w.tap(name, { role: 'link' }) }
const myPayment = async (w) => { await w.as('per-buyer', '/buyer/payments'); await w.tap('Document access package', { role: 'link' }) }
const openRefund = async (w) => {
  await w.as('per-finance', '/admin/payments/refunds')
  const order = (await w.rows('paidServiceOrder')).find((o) => o.listingId === 'lst-002' && o.buyerId === 'acc-002')
  must(order?.status === 'PENDING_PERMISSION', `the order is ${order?.status}`)
  await w.tap('Open a refund')
  await w.pick('Order'); await w.pick('Reason', 'Service not deliverable'); await w.type('Amount', 999); await w.pick('Access status', 'Not accessed')
  await w.tap('Open a refund')
  await w.text('Refund case opened')
}

const reviewRefund = async (w, step) => { await w.as('per-finance', '/admin/payments/refunds'); await w.tap('Document access package', { role: 'link' }); await w.tap(step); await w.text(`${step}: done`) }

/** A paid request that the reviewer turns down; the buyer stands at the answer. */
const refused = async (w) => {
  await orderPapers(w)
  await pay(w, /^Pay/, 'Paid')
  await menu(w, 'My activity')
  await w.see('list')
  await w.tap('ROR', { role: 'link' })
  await w.see('waiting')
  await openWaiting(w, 'ROR', 'per-verifier')
  await w.see('decide')
  await w.tap('Reject', { role: 'button' }); await w.type('Admin reason', 'The owner has taken back the permission'); await w.tap('Reject', { role: 'button' })
  await w.as('per-buyer', '/buyer/document-requests')
  await w.tap('ROR', { role: 'link' })
  await w.see('rejected')
  await w.text('Not approved')
}

// ── Visits
/** A guest asks for a visit, signs in, and picks the third day offered, 10 o'clock. */
const askVisit = async (w) => {
  await w.tap('Visit this land'); await w.tap('English')
  await w.see('signin')
  await signIn(w)
  await w.tap('Visit this land')
  await w.see('visit')
  await w.when('Which day and time suits you?', 2, 1); await w.tick('I consent'); await w.tap('Visit this land')
  await w.text('Visit asked for')
  await w.tap('See my visits'); await w.tap('All', { role: 'link' })
}
/** Support calls both sides and plans the visit. */
const planVisit = async (w, day = 2) => {
  await w.as('per-support', '/admin/site-visits')
  await w.tap(LAND['lst-020'][1], { role: 'link' })
  await w.tap('Start readiness check')
  await w.tap('What is ready?')
  for (const x of ['Location clear', 'Host agreed', 'Coordinator available', 'Buyer confirmed', 'Host confirmed']) await w.tick(x)
  await w.pick('Host party', 'Owner'); await w.tap('What is ready?')
  await w.tap('Schedule visit')
  await w.when('Scheduled at', day, 1); await w.type('Meeting point', 'Jatni bus stand'); await w.pick('Coordinator type', 'Field team'); await w.pick('Coordinator user', 'Bikash Rout')
  await w.tap('Schedule visit')
  await w.text('Schedule visit: done')
}

// ── Clips
const newClip = async (w, land, title) => {
  await w.as('per-content', '/admin/trust-content')
  await w.tap('Add a clip')
  await w.see('new')
  await w.type('Title', title); await w.pick('Land (or leave empty)', LAND[land][1]); await w.pick('Language', 'Odia')
  await w.type('Length in seconds', 75); await w.date('Made on', '2026-12-10'); await w.type('Who made it?', 'Field team, Banki')
  await w.tap('Save as a draft')
  await w.text('Field team, Banki')
  await w.tap('Submit for review')
  await w.text('Submit for review: done')
}

export default {
  'guest-finds-land': [
    async (w) => {
      await w.see('open')
      await w.type('Village, block or district', 'Khordha')
      await w.tap('Search', { role: 'button' })
      await w.see('search')
      await setBudget(w, -5, 9000000)
      await w.text('Enter a number that is zero or more')
      await showResults(w)
      await w.see('bad')
      await setBudget(w, 9000000, 5000000)
      await w.text('The highest price is below the lowest one')
      await w.type('Price from', 1000000)
      await showResults(w)
      await w.see('search')
      // Land without a price stays in; land above the budget is gone.
      await w.text('Price on Request')
      await w.noText('28 decimal farmhouse land')
      await w.tap(LAND['lst-001'][1], { role: 'link' })
      await w.see('card')
      await w.text('₹42,00,000'); await w.text('Verified boundary'); await w.text('Encumbrance certificate')
      await w.tap('Walk around the Bentapur farmland')
      await w.see('read')
      await w.text('Recorded by the BhoomiPe field team on site')
    },
    // A place we do not serve; the guest leaves a number.
    async (w) => {
      await w.see('open')
      await w.type('Village, block or district', 'Timbuktu')
      await w.tap('Search', { role: 'button' })
      await w.see('search')
      await w.tap('Search', { role: 'button' })
      await w.see('none')
      await w.text('We do not work in “Timbuktu” yet')
      await w.type('Place', 'Timbuktu'); await w.type('Your mobile number', '9876500031')
      await w.tap('Tell me')
      await w.see('leave')
      await w.text('we will contact you when matching land is verified')
      must((await w.rows('interestLead')).some((x) => x.mobile === '9876500031' && x.locationQuery === 'Timbuktu'), 'the place was not kept with the number')
    },
    // No land of this kind in a place we serve; the guest leaves no number.
    async (w) => {
      await w.see('open')
      await w.type('Village, block or district', 'Banki')
      await w.tap('Search', { role: 'button' })
      await w.see('search')
      await setBudget(w, '', 1000)
      await showResults(w)
      await w.see('none')
      await w.text('No verified land matches yet')
      const before = (await w.rows('interestLead')).length
      await w.tap('Clear all')
      await w.see('notnow')
      must((await w.rows('interestLead')).length === before, 'a number was kept')
      must((await w.rows('searchEvent')).some((x) => x.locationQuery === 'Banki' && x.isGuest), 'the search was not recorded')
    },
    // By the map. The land is paused while it is saved: the guest sees it greyed and a plain page.
    async (w) => {
      await w.see('open')
      await w.type('Village, block or district', 'Pipili')
      await w.tap('Search', { role: 'button' })
      await w.see('search')
      await w.tap('Save this land', { role: 'button' })
      await w.tap('See on the map')
      await w.see('map')
      await tapPin(w, 'lst-003')
      await w.see('card')
      await w.text('₹18,50,000')
      // The owner pauses the land.
      await w.outside('listing', 'lst-003', { status: 'PAUSED' })
      await w.tap('Saved', { page: true })
      await w.text('No longer available')
      await w.tap(LAND['lst-003'][1], { role: 'link' })
      await w.see('stale')
      await w.text('is not on offer now'); await w.text('Land nearby')
      await w.tap('See other land')
      await w.see('search')
    },
    // The same, seen on the page of the land itself when it is opened again.
    async (w) => {
      await openLand(w, 'lst-003')
      const at = await w.address()
      await w.outside('listing', 'lst-003', { status: 'PAUSED' }) // the owner pauses the land
      await w.go(at)
      await w.text('not on offer now')
    },
  ],

  'check-the-boundary': [
    async (w) => {
      await openLand(w, 'lst-001')
      await w.see('page')
      await w.text('Verified boundary')
      await w.tap('Open the big map')
      await w.see('plot')
      await w.noText('The dashed line is approximate')
      await w.tap('Back')
      await w.see('done')
    },
    async (w) => {
      await openLand(w, 'lst-003')
      await w.see('page')
      await w.tap('Open the big map')
      await w.see('plot')
      await w.text('The dashed line is approximate')
      await w.tap('Back')
      await w.see('done')
    },
    async (w) => {
      await openLand(w, 'lst-004')
      await w.see('page')
      await w.text('Boundary Pending')
      await w.tap('Open the big map')
      await w.see('plot')
      await w.text('The pin is approximate')
      await w.tap('Back')
      await w.see('done')
    },
    // The map service does not answer.
    async (w) => {
      await openLand(w, 'lst-001')
      await w.see('page')
      await w.tap('Open the big map')
      await w.see('plot')
      await w.page.route(/map-base/, (r) => r.abort())
      await w.go(await w.address())
      await w.see('fail')
      await w.text('Bentapur'); await w.text('Jatni'); await w.text('Khordha'); await w.text(/km from/)
      await w.tap('Back')
      await w.see('done')
      await w.tap('Open the big map')
      await w.text('The map picture could not load')
    },
  ],

  'save-and-share-with-family': [
    // Save on the page of the land itself.
    async (w) => {
      await openLand(w, 'lst-001')
      await w.see('page')
      await w.tap('Save this land', { role: 'button' })
      must((await w.rows('savedListing')).some((x) => x.listingId === 'lst-001' && x.sessionId === 'gs-walk'), 'the heart on this page saved another land, not the one that is open')
      await w.tap('Saved', { page: true })
      await w.see('prompt')
      await w.text(LAND['lst-001'][1])
    },
    // Save from the list, sign in, and come back.
    async (w) => {
      await openLand(w, 'lst-002')
      await w.see('page')
      await w.tap('Back')
      await w.tap('Save this land', { role: 'button' })
      await w.tap('Saved', { page: true })
      await w.see('prompt')
      await w.text('Saved on this phone only'); await w.text(LAND['lst-002'][1])
      await w.tap('Sign in', { role: 'button' })
      await w.tap('English')
      await w.see('signin')
      await signIn(w)
      await w.see('back')
      must((await savedBy(w, 'lst-002', 'acc-002')).length === 1, 'the saved land did not move to the account')
      await w.text(LAND['lst-002'][1])
      await w.outside('listing', 'lst-002', { status: 'PAUSED' }) // the broker pauses the land
      await w.text('No longer available')
      await w.tap('Remove from saved', { role: 'button' })
      must(!(await savedBy(w, 'lst-002', 'acc-002')).length, 'the land is still saved')
    },
    async (w) => {
      await openLand(w, 'lst-002')
      await w.see('page')
      await w.tap('Back')
      await w.tap('Save this land', { role: 'button' })
      await w.tap('Saved', { page: true })
      await w.see('prompt')
      await w.tap('Buy', { page: true })
      await w.tap('Saved', { page: true })
      await w.see('later')
      await w.text(LAND['lst-002'][1])
    },
    // The phone cannot keep the save: its storage is full.
    async (w) => {
      await openLand(w, 'lst-001')
      await w.see('page')
      await w.page.evaluate(() => { const put = Storage.prototype.setItem; window.restore = () => { Storage.prototype.setItem = put }; Storage.prototype.setItem = function (k, v) { if (/db:v4/.test(k)) throw new DOMException('full', 'QuotaExceededError'); return put.call(this, k, v) } })
      await w.tap('Save this land', { role: 'button' })
      await w.text('It could not be saved')
      await w.page.evaluate(() => window.restore())
      await w.see('failed')
      await w.tap(/try again|save this land/i)
      await w.see('page')
    },
    // Share, and the family member opens the very link that was sent.
    async (w) => {
      await openLand(w, 'lst-001')
      await w.see('page')
      // WhatsApp itself is not opened; only what would be sent is kept.
      const sentTo = []
      await w.page.context().route(/wa\.me|whatsapp\.com/, (r) => { sentTo.push(r.request().url()); return r.fulfill({ status: 204 }) })
      await w.tap('WhatsApp', { role: 'button' })
      await w.page.waitForTimeout(500)
      await w.see('share')
      const sent = new URL(sentTo[0] ?? 'https://wa.me/').searchParams.get('text') ?? ''
      must(/2\.5 acre farmland/.test(sent), `WhatsApp did not open with the card: ${sentTo}`)
      must(/https?:\/\/\S+\/s\/bse-/.test(sent), `the message has no full link: ${sent}`)
      await w.as('per-guest', sent.match(/https?:\/\/[^/]+(?:\/#)?(\/\S+)/)[1], { guestSessionId: 'gs-family' })
      await w.see('open')
      await w.tap('Open the full page')
      await w.see('view')
    },
    // A link of the kind that opens the shared page (a broker sent it to the family).
    async (w) => {
      await w.go('/s/shr-002')
      await w.see('open')
      await w.noText('Ramesh Sahoo')
      await w.tap('Open the full page')
      await w.see('view')
      await w.text('What we checked')
      await w.go('/s/shr-002')
      await w.text('₹42,00,000'); await w.text('2.5 acre')
    },
    async (w) => {
      await lookFor(w, 'Jatni')
      await w.outside('listing', 'lst-001', { status: 'PAUSED' }) // the owner pauses the land after it was shared
      await w.go('/s/shr-002')
      await w.see('open')
      await w.tap(/Open the full page|See if it is still for sale/)
      await w.see('gone')
      await w.text('is not on offer now')
    },
  ],

  'ask-for-help-on-a-plot': [
    // A guest asks for a call: first without the tick, then properly, and proves the number.
    async (w) => {
      await openLand(w, 'lst-002')
      await w.see('hub')
      const before = await leads(w)
      await w.tap('Call me back')
      await w.type('Your name', 'Asha Mohanty'); await w.type('Your mobile number', '9876500041')
      await w.tap('Call me back')
      await w.text('Please tick this to go on')
      await w.see('noconsent')
      must((await leads(w)) === before, 'a request was sent without consent')
      await w.tap('Close', { role: 'button' })
      await w.see('hub')
      await w.tap('Call me back')
      await w.type('Your question', 'Is there water in summer?')
      await w.type('Your name', 'Asha Mohanty'); await w.type('Your mobile number', '9876500041'); await w.tick('I consent')
      await w.tap('Call me back')
      await w.see('guest')
      await w.text('Our team will call you')
      must((await w.rows('buyerLead')).some((l) => l.mobile === '9876500041' && l.question === 'Is there water in summer?' && !l.mobileConfirmed), 'the question was not kept')
      await w.tap('Confirm my number with the code')
      await w.see('confirm')
      await w.type('6-digit code', '000000'); await w.tap('Check the code'); await w.text('That code is not right')
      await w.type('6-digit code', CODE); await w.tap('Check the code')
      await w.text('Your number is confirmed')
      must((await w.rows('buyerLead')).some((l) => l.mobile === '9876500041' && l.mobileConfirmed), 'the number is not marked as confirmed')
    },
    // Help with a loan, and the code is skipped.
    async (w) => {
      await openLand(w, 'lst-002')
      await w.see('hub')
      await w.tap('Help with a loan')
      await w.type('Your budget', 3000000); await w.type('Your name', 'Asha Mohanty'); await w.type('Your mobile number', '9876500042'); await w.tick('I consent')
      await w.tap('Help with a loan')
      await w.see('guest')
      await w.text('Our team will call you')
      await w.tap('Confirm my number with the code')
      await w.tap('Back', { role: 'button' })
      await w.see('skip')
      must((await w.rows('buyerLead')).some((l) => l.mobile === '9876500042' && !l.mobileConfirmed), 'the request did not reach support')
      must((await w.rows('financingNeed')).some((l) => l.budget === 3000000), 'the budget was not kept')
    },
    // A visit: sign in first, pick the day, follow it until support has planned it and the visit is over.
    async (w) => {
      await openLand(w, 'lst-020')
      await w.see('hub')
      await askVisit(w)
      await w.see('wait')
      await w.text(LAND['lst-020'][1]); await w.text('Requested')
      await planVisit(w)
      await w.as('per-buyer', '/buyer/visits')
      await w.see('sched')
      await w.text('Status Scheduled')
      await w.later(24 * 5)
      await w.as('per-support', '/admin/site-visits')
      await w.tap(LAND['lst-020'][1], { role: 'link' })
      await w.tap('Write the result')
      await w.tap('Record: completed')
      await w.tick('Buyer attended'); await w.tick('Coordinator attended'); await w.type('Next action', 'Call the buyer on Monday')
      await w.tap('Record: completed')
      await w.text(/completed/i)
      await w.as('per-buyer', '/buyer/visits')
      await w.text('28 decimal farmhouse land, Jatni Status Visit done')
    },
    // The buyer must know where to go and whom to meet.
    async (w) => {
      await openLand(w, 'lst-020')
      await w.see('hub')
      await askVisit(w)
      await w.see('wait')
      await planVisit(w)
      await w.as('per-buyer', '/buyer/visits')
      await w.see('sched')
      await w.text('Status Scheduled'); await w.text('Jatni bus stand'); await w.text('Bikash Rout')
    },
    // The buyer asks for another day; support calls and plans it.
    async (w) => {
      await openLand(w, 'lst-020')
      await w.see('hub')
      await askVisit(w)
      await w.see('wait')
      await w.tap('Visits', { role: 'link' })
      await w.tap(/Change the time · 28 decimal/)
      await w.when('New day and time', 4, 3); await w.type('Reason', 'My brother comes along that day')
      await w.tap(/Change the time · 28 decimal/)
      await w.see('change')
      await w.text('Request sent. Support will call you'); await w.text('My brother comes along that day')
      await w.as('per-support', '/admin/site-visits/changes')
      await w.tap('Reschedule', { role: 'link' })
      await w.text('My brother comes along that day')
      await w.tap('Mark handled')
      await planVisit(w, 4)
      await w.as('per-buyer', '/buyer/visits')
      await w.see('sched')
      await w.text('Status Scheduled'); await w.text('Handled')
      await w.tap(/^Cancel · 28 decimal/)
      await w.type('Reason', 'We found other land'); await w.tap(/^Cancel · 28 decimal/)
      await w.text('We found other land')
    },
    // Papers: sign in first, pick one, pay.
    async (w) => {
      await openLand(w, 'lst-002')
      await w.see('hub')
      await w.tap('See the papers'); await w.tap('English')
      await w.see('signin')
      await signIn(w)
      await w.text('What we checked')
      await w.tap('Ask for a full paper')
      await w.see('docs')
      await w.tap('Choose'); await w.tap('Ask for this paper')
      await w.text('Not paid yet')
      await pay(w, /^Pay/, 'Paid')
      await w.text(/Paid|You asked for it: Under review/)
      await menu(w, 'My activity')
      await w.see('wait')
      await w.text('ROR'); await w.text('Under review')
      await w.tap('Visits', { role: 'link' })
      await w.see('change')
    },
    // The guest does not want to sign in after all.
    async (w) => {
      await openLand(w, 'lst-002')
      const before = await leads(w)
      await w.see('hub')
      await w.tap('I want to buy it'); await w.tap('English')
      await w.see('signin')
      await w.tap(/^(back|not now)$/i, { role: 'button' })
      if ((await w.here()) === 'choose-language') await w.tap(/^(back|not now)$/i, { role: 'button' })
      await w.see('later')
      must((await leads(w)) === before, 'a request was made')
    },
  ],

  'publish-trust-content': [
    async (w) => {
      await newClip(w, 'lst-004', 'Walk from the road to the plot')
      await w.as('per-admin', '/admin/trust-content')
      await w.tap('Walk from the road to the plot', { role: 'link' })
      await w.see('review')
      await w.text('The land: compare with the clip')
      await w.tap('Request edit'); await w.type('Review note', 'Say who filmed it'); await w.tap('Request edit')
      await w.see('edit')
      await w.text('Say who filmed it')
      await w.as('per-content', '/admin/trust-content')
      await w.tap('Walk from the road to the plot', { role: 'link' })
      await w.text('Say who filmed it')
      await w.tap('Change details'); await w.type('Source description', 'Filmed by Bikash of the field team'); await w.tap('Change details')
      await w.tap('Submit for review')
      await w.as('per-admin', '/admin/trust-content')
      await w.tap('Walk from the road to the plot', { role: 'link' })
      await w.see('review')
      await w.text('Filmed by Bikash of the field team')
      await w.tap('Approve', { role: 'button' }); await w.tap('Publish to listing')
      await w.text('Published')
      await w.as('per-guest', '/')
      await openLand(w, 'lst-004')
      await w.see('pub')
      await w.text('Walk from the road to the plot'); await w.text('From Filmed by Bikash of the field team'); await w.text('Odia')
      await w.tap('Walk from the road to the plot')
      await w.see('live')
      await w.text('Playing a sample')
    },
    // Rejected: buyers see only the neutral words.
    async (w) => {
      await newClip(w, 'lst-004', 'Price will double in a year')
      await w.as('per-admin', '/admin/trust-content')
      await w.tap('Price will double in a year', { role: 'link' })
      await w.see('review')
      await w.tap('Reject', { role: 'button' }); await w.type('Review note', 'It promises a profit'); await w.tap('Reject', { role: 'button' })
      await w.see('reject')
      await w.text('It promises a profit')
      await w.as('per-guest', '/')
      await openLand(w, 'lst-004')
      await w.noText('Price will double in a year'); await w.text('No walkthroughs published yet')
    },
    // Published, then found to be wrong and taken away at once.
    async (w) => {
      await newClip(w, 'lst-004', 'Corner stones of the plot')
      await w.as('per-admin', '/admin/trust-content')
      await w.tap('Corner stones of the plot', { role: 'link' })
      await w.see('review')
      await w.tap('Approve', { role: 'button' }); await w.tap('Publish to listing')
      await w.as('per-guest', '/')
      await openLand(w, 'lst-004')
      await w.see('pub')
      await w.text('Corner stones of the plot')
      await w.as('per-admin', '/admin/trust-content')
      await w.tap('Corner stones of the plot', { role: 'link' })
      await w.tap('Remove from listing'); await w.type('Review note', 'These are stones of other land'); await w.tap('Remove from listing')
      await w.see('bad')
      await w.text('These are stones of other land'); await w.text(/Source flagged\s*Yes/)
      await w.as('per-guest', '/')
      await openLand(w, 'lst-004')
      await w.noText('Corner stones of the plot')
    },
  ],

  'guest-buys-document-pack': [
    async (w) => {
      await openLand(w, 'lst-002')
      await w.see('summary')
      await w.text('Title deed'); await w.text('Restricted'); await w.text('not legal advice')
      await w.tap('Ask for a full paper')
      await w.see('open-bundle')
      await w.text('₹999'); await w.text('Watermarked access')
      must((await w.page.getByRole('radio', { name: /Choose/ }).locator('visible=true').count()) === 1, 'the restricted paper can be chosen')
      await w.tap('Sign in to ask for papers'); await w.tap('English')
      await w.see('sign-in')
      await signIn(w)
      await w.tap('Ask for this paper')
      await w.see('request')
    },
    // Somebody who is signed in already; asking twice shows the open request.
    async (w) => {
      await w.as('per-buyer', '/')
      await openLand(w, 'lst-002')
      await w.see('summary')
      await w.tap('Ask for a full paper')
      await w.see('open-bundle')
      await w.tap('Choose'); await w.tap('Ask for this paper')
      await w.see('request')
      await w.text('You asked for it: Pending payment'); await w.text('Not paid yet')
      must(!(await w.page.getByRole('button', { name: 'Ask for this paper' }).locator('visible=true').count()), 'the same paper can be asked for twice')
      await menu(w, 'My payments')
      await w.tap('Document access package', { role: 'link' })
      await w.text('₹999'); await w.text('Watermarked access'); await w.text('your money comes back in full')
      await w.tap(/^Pay/, { role: 'button' }); await w.pick('how does the bank answer', 'Paid'); await w.tap(/^Pay/, { role: 'button' })
      await w.text('Please tick this to go on')
      await w.tick('I accept the terms'); await w.tap(/^Pay/, { role: 'button' })
      await w.text('Paid. Our team checks the request')
      await w.see('pay')
    },
    // A paper is still being checked: tell me when it is ready.
    async (w) => {
      await openLand(w, 'lst-001')
      await w.see('summary')
      const before = await leads(w)
      await w.tap('Tell me when it is ready')
      await w.see('notify')
      await w.text('We will tell you when it is available')
      must((await w.rows('notifySubscription')).some((x) => x.docId === 'doc-003' && x.sessionId === 'gs-walk'), 'the wish was not kept')
      must((await leads(w)) === before, 'a request was made')
    },
    async (w) => {
      await openLand(w, 'lst-001')
      await w.see('summary')
      const before = [await leads(w), (await w.rows('documentAccessRequest')).length]
      await w.tap('Ask for a full paper')
      await w.tap('Back')
      await w.see('not-now')
      must(String([await leads(w), (await w.rows('documentAccessRequest')).length]) === String(before), 'a request was made')
    },
  ],

  'paying-for-a-service': [
    // Refused by the bank, tried again and paid, approved and read.
    async (w) => {
      await orderPapers(w)
      await w.see('open')
      await w.text('₹999'); await w.text('Watermarked access')
      await pay(w, /^Pay/, 'Refused')
      await w.text('No money was taken')
      await w.see('failed')
      await w.tap('Try again'); await w.tap('Close', { role: 'button' })
      await w.see('open')
      await pay(w, 'Try again', 'Paid')
      await w.text('Paid. Our team checks the request')
      await w.see('success')
      await approveRequest(w)
      await myRequest(w)
      await w.see('ready')
      await w.text('You can read it until')
      await w.tap('Read the paper')
      await w.see('view')
      await w.text('Priya Mohanty · 3456'); await w.text('View only: no download')
    },
    // The bank does not answer; the buyer leaves and comes back; then it is paid.
    async (w) => {
      await orderPapers(w)
      await w.see('open')
      await pay(w, /^Pay/, 'No answer yet')
      await w.text('Do not pay again')
      await w.see('pending')
      must(!(await w.page.getByRole('button', { name: /^Pay|Try again/ }).locator('visible=true').count()), 'a second payment is possible')
      await menu(w, 'My activity')
      await w.see('not-now')
      await w.tap('Payments', { role: 'link' })
      await w.tap('Document access package', { role: 'link' })
      await w.see('open')
      await w.text('Do not pay again')
      await w.tap('Check again')
      await w.text('how does the bank answer')
    },
    async (w) => {
      await orderPapers(w)
      await w.see('open')
      await pay(w, /^Pay/, 'No answer yet')
      await w.text('Do not pay again')
      await w.see('pending')
      await pay(w, 'Check again', 'Paid')
      await w.text('Paid. Our team checks the request')
      await w.see('success')
    },
    async (w) => {
      await orderPapers(w)
      await w.see('open')
      await pay(w, /^Pay/, 'No answer yet')
      await w.text('Do not pay again')
      await w.see('pending')
      await pay(w, 'Check again', 'Refused')
      await w.text('No money was taken')
      await w.see('failed')
    },
    async (w) => {
      await orderPapers(w)
      await w.see('open')
      await w.tap(/cancel/i, { role: 'button' })
      await w.tap(/cancel/i, { role: 'button' })
      await w.text('This order was cancelled')
      await w.see('cancel')
    },
    // A refund: finance opens it, an Admin decides, finance sends the money.
    async (w) => {
      await orderPapers(w)
      await w.see('open')
      await pay(w, /^Pay/, 'Paid')
      await w.text('Paid. Our team checks the request')
      await w.see('success')
      await openRefund(w)
      await reviewRefund(w, 'Start review')
      await myPayment(w)
      await w.text('We are checking your refund')
      await w.see('refund-review')
      await w.as('per-admin', '/admin/payments/refunds')
      await w.tap('Document access package', { role: 'link' })
      await w.tap('Approve refund'); await w.type('Decision reason', 'The paper cannot be shared after all'); await w.tap('Approve refund')
      await reviewRefund(w, 'Execute refund')
      await w.tap('Gateway confirmed')
      await w.text('Refunded')
      await myPayment(w)
      await w.text('Your money was returned')
      await w.see('refunded')
      await menu(w, 'My document requests')
      await w.tap('ROR', { role: 'link' })
      await w.noText('A person checks it')
    },
    // While a refund is checked the paper stays closed; the refund is denied and the paper comes.
    async (w) => {
      await orderPapers(w)
      await w.see('open')
      await pay(w, /^Pay/, 'Paid')
      await w.text('Paid. Our team checks the request')
      await w.see('success')
      await openRefund(w)
      await reviewRefund(w, 'Start review')
      await myPayment(w)
      await w.text('We are checking your refund')
      await w.see('refund-review')
      await w.as('per-admin', '/admin/payments/refunds')
      await w.tap('Document access package', { role: 'link' })
      await w.tap('Deny refund'); await w.type('Decision reason', 'The paper is ready and can be read'); await w.tap('Deny refund')
      await myPayment(w)
      await w.text('Paid. Our team checks the request')
      await w.see('denied')
      await approveRequest(w)
      await myRequest(w)
      await w.see('ready')
      await w.text('You can read it until')
    },
    // A reviewer says yes while the refund is being checked: no new access.
    async (w) => {
      await orderPapers(w)
      await pay(w, /^Pay/, 'Paid')
      await openRefund(w)
      await reviewRefund(w, 'Start review')
      await openWaiting(w, 'ROR')
      await w.tap(/^Approve/, { role: 'button' })
      await myRequest(w)
      await w.noText('You can read it until')
    },
  ],

  'document-request-review-and-return': [
    async (w) => {
      await w.as('per-buyer', '/buyer/activity')
      await w.see('list')
      await w.tap('Encumbrance certificate', { role: 'link' })
      await w.see('waiting')
      await w.text('A person checks it')
      await openWaiting(w, 'Encumbrance certificate', 'per-verifier')
      await w.see('decide')
      await w.text('Priya Mohanty')
      await w.tap(/^Approve/, { role: 'button' })
      await w.text('Approved')
      await w.as('per-buyer', '/buyer/document-requests')
      await w.tap('Encumbrance certificate', { role: 'link' })
      await w.tap('Read the paper')
      await w.see('approved')
      await w.text('View only: no download'); await w.text('Priya Mohanty · 3456')
    },
    async (w) => {
      await w.as('per-buyer', '/buyer/activity')
      await w.see('list')
      await w.tap('Encumbrance certificate', { role: 'link' })
      await w.see('waiting')
      await openWaiting(w, 'Encumbrance certificate', 'per-verifier')
      await w.see('decide')
      await w.tap('Reject', { role: 'button' }); await w.type('Admin reason', 'Too short'); await w.tap('Reject', { role: 'button' })
      await w.text('at least 20 characters')
      await w.type('Admin reason', 'The owner has taken back the permission'); await w.tap('Reject', { role: 'button' })
      await w.text('Rejected')
      await w.as('per-buyer', '/buyer/document-requests')
      await w.tap('Encumbrance certificate', { role: 'link' })
      await w.see('rejected')
      await w.text('Not approved')
      await w.text('The owner has taken back the permission')
    },
    // Refused after paying: the money comes back, and the buyer may ask again the same day.
    async (w) => { await refused(w); await w.tap('See the payment'); await w.text(/checking your refund|money was returned/) },
    async (w) => {
      await refused(w)
      await w.tap('Ask again'); await w.tap(/^Choose/); await w.tap(/^Ask for/, { role: 'button' })
      await w.text('Not paid yet')
    },
    async (w) => {
      await w.as('per-buyer', '/buyer/activity')
      await w.see('list')
      await w.tap('Encumbrance certificate', { role: 'link' })
      await w.see('waiting')
      await w.tap('See the payment'); await w.text('Paid. Our team checks the request')
      await w.tap('Back')
      await w.see('not-now')
      await w.text('Usually within 2 working days')
    },
    // The paper was open until 13 January; the page is opened once more after that day.
    async (w) => {
      await w.as('per-buyer', '/buyer/activity')
      await w.see('list')
      await w.tap('ROR', { role: 'link' })
      await w.tap('Read the paper')
      await w.text('days left to read it')
      await w.later(24 * 26)
      await w.see('expired-open')
      await w.text('Your time to read this paper has ended'); await w.noText('View only: no download')
      await w.tap('Back')
      if ((await w.here()) === 'buyer-document-requests') await w.tap('ROR', { role: 'link' })
      await w.text('Your reading time has ended')
      await w.tap('Ask again')
      await w.tap(/^Choose/, { nth: 0 }); await w.tap(/^Ask for/, { role: 'button' })
      await w.see('buy-again')
      await w.text('Not paid yet')
      must((await w.rows('documentAccessRequest')).some((r) => r.docId === 'doc-033' && r.status === 'PENDING_PAYMENT' && r.buyerId === 'acc-002'), 'no new request waits for payment')
    },
  ],
}
