/** Watching land: the owner, support, the admin and the field agent. Words are the words on the screen. */
const PATIA = 'Residential plot in Patia', BANKI = 'Commercial frontage', JATNI = '2.5 acre farmland', RING = 'Investment land'
const PLAN = 'Quarterly field monitoring'
const SUMMARY = 'We walked along every side. The stones are in place and the land is empty.'
/** A step that asks something: opens it, fills it, sends it with the same button. */
const step = async (w, name, fill) => { await w.tap(name, { role: 'button' }); await fill?.(); await w.tap(name, { role: 'button' }) }
/** On a wide screen the menu is always open. */
const monitoring = async (w) => { if (!(await w.list()).includes('Land monitoring')) await w.tap('Menu', { role: 'button', page: true }); await w.tap('Land monitoring', { role: 'link' }) }
const message = async (w, persona, title, extra) => { await w.as(persona, '/notifications', extra); await w.tap(title) }

// ── The owner
const choose = async (w, land) => { await w.pick('Which land?', land); await w.tap(PLAN, { role: 'radio' }) }
const ask = async (w, land) => { await choose(w, land); await w.tick('I understand'); await w.tap('Ask for it') }
const payNow = async (w, answer, button = /^pay/i) => { await w.tap(button, { role: 'button' }); await w.tick('I accept the terms'); await w.pick('how does the bank answer', answer); await w.tap(button, { role: 'button' }) }

// ── The office
const openPlan = async (w, land) => { await w.as('per-admin', '/admin/monitoring'); await w.tap(land) }
const owned = (w) => step(w, 'Ownership checked', () => w.type('Ownership reason', 'Name on the ROR is the same as the owner.'))
const limited = (w) => step(w, 'Accept with limits', async () => { await w.type('Ownership reason', 'Only an old tax receipt was shown.'); await w.type('Limitation note', 'The north side is not marked, so we cannot judge it.') })
const capacity = (w) => step(w, 'Confirm a team is free', async () => { await w.pick('Ops owner', 'Bikash Rout'); await w.type('Capacity note', 'Bikash goes there every month.') })
const toPayment = (w) => w.tap('Ownership OK', { role: 'button' })
const activate = (w) => w.tap('Activate monitoring', { role: 'button' })
const assign = async (w, agent, nth = 0) => { await w.tap('Assign field agent', { role: 'button', nth }); await w.pick('Assigned to', agent); await w.tap('Assign field agent', { role: 'button' }); await w.text('Assign field agent: done') }
const approve = async (w) => { await step(w, 'Approve for owner', () => w.type('Owner summary', SUMMARY)); await w.text('Approve for owner: done') }
/** Asked for, owned and waiting for the money; then paid by the owner. */
const asked = async (w, land = PATIA) => { await w.as('per-seller', '/buyer/monitoring'); await ask(w, land); await w.text('Request received') }
const readyToPay = async (w, land = PATIA) => { await openPlan(w, land); await owned(w); await w.text('Ownership checked: done'); await toPayment(w); await w.text('Payment pending') }
const paid = async (w) => { await w.as('per-seller', '/buyer/monitoring'); await w.tap('Pay', { role: 'button' }); await payNow(w, 'Paid'); await w.text('Our team checks the request') }
const started = async (w, land = PATIA) => { await openPlan(w, land); await capacity(w); await w.text('Confirm a team is free: done'); await activate(w); await w.text('Activate monitoring: done') }

// ── The field agent. Prakash is the second agent; the admin lets him in first.
const PRAKASH = { signedInEmployeeId: 'emp-013' }
const letPrakashIn = async (w) => { await w.as('per-admin', '/admin/field-agents'); await w.tap('Approve', { role: 'button' }) }
/** A day as the app writes it, counted from its own today: the app opens on 20 December 2026. */
const TODAY = Date.parse('2026-12-20T04:30:00.000Z')
const day = (n = 0) => new Date(TODAY + n * 86_400_000).toLocaleDateString('en-IN', { dateStyle: 'medium' })
const isoDay = (n) => new Date(TODAY + n * 86_400_000).toISOString().slice(0, 10)
const report = async (w, { flag = 'All is fine', crosses, note = 'I walked along all four sides of the land.', photo = true } = {}) => {
  if (photo) await w.photo('A corner or boundary stone')
  await w.tap(flag, { role: 'checkbox' })
  if (crosses) await w.pick('Does something cross the line?', crosses)
  await w.type('What you saw', note)
}
const suspect = (w) => step(w, 'Keep as suspected and send a site check', () => w.type('Review note', 'Fresh poles near the west side.'))
const dismiss = (w) => step(w, 'Dismiss', () => w.type('Review note', 'The poles belong to the electricity company.'))
/** The one open site check: a different agent goes there, and the admin reviews the report. */
const assignCheck = (w) => assign(w, 'Prakash Barik')
/** A site check is due in three days. */
const openCheck = async (w, due = 3) => { await w.as('per-field', '/field/tasks', PRAKASH); await w.tap(day(due), { role: 'link' }) }
const sendCheck = async (w, crosses) => { await report(w, { flag: 'Something needs attention', crosses, note: 'I measured from the two stones on the west side.' }); await w.tap('Send the report'); await w.text('My field visits') }
const reviewCheck = async (w) => { await w.as('per-admin', '/admin/field-reports'); await w.tap(day()); await approve(w) }
const confirm = (w) => step(w, 'Confirm the crossing', async () => { await w.pick('Site check report', /2026-12-20|20 Dec 2026/); await w.type('Review note', 'The site check shows poles two metres inside the west side.') })
const toAssign = async (w) => {
  await w.as('per-admin', '/admin/monitoring/alerts'); await w.see('list'); await w.tap('ean-001'); await w.see('look')
  await suspect(w); await w.text('Suspected'); await w.tap('Back', { role: 'button' }); await w.tap('Visits'); await w.text('Site check'); await w.see('assign')
}
// ── Support
const supportAdds = async (w) => {
  await w.as('per-support', '/admin/monitoring')
  await step(w, 'Add for an owner who called', async () => { await w.pick('Owner user', 'Priya Mohanty'); await w.pick('Land on BhoomiPe', RING); await w.pick('Plan', PLAN); await w.pick('Visit frequency', 'Quarterly') })
  await w.text('Check who owns the land next')
}
const openAsStaff = async (w) => { await w.as('per-admin', '/admin/monitoring'); await w.see('list') }
/** The newest ticket stands on top of the list. */
const openTicket = async (w) => { await w.as('per-support', '/admin/complaints'); const made = (await w.rows('complaint'))[0]; await w.tap(made.ticketNo, { role: 'link' }) }
const logCall = async (w, what, note) => { await step(w, 'Log a call or message', async () => { await w.pick('What happened', what); await w.pick('How', 'Phone'); await w.type('Note', note) }); await w.text(note) }
/** Lakshmi asked for it too; her papers are not checked yet, so there is no report. */
const LAKSHMI = { signedInAccountId: 'acc-004' }
const CONFIRMED = 'We confirmed a problem on your land'

export default {
  'owner-monitoring': [
    async (w) => {
      await w.as('per-seller'); await monitoring(w); await w.see('home')
      await w.text('We do not guard the land')
      await choose(w, PATIA); await w.see('request')
      await w.tick('I understand'); await w.tap('Ask for it'); await w.text('Request received')
      await readyToPay(w)
      await w.as('per-seller', '/buyer/monitoring'); await w.text('Pay the fee to start the visits'); await w.tap('Pay', { role: 'button' }); await w.see('pay')
      await payNow(w, 'Paid'); await w.text('Our team checks the request')
      await started(w)
      await message(w, 'per-seller', 'Monitoring of your land has started'); await w.see('pending')
      await w.text('The next visit report comes here')
    },
    async (w) => {
      await asked(w); await readyToPay(w); await paid(w)
      await monitoring(w); await w.see('home'); await w.text('Payment pending')
      await started(w)
      await message(w, 'per-seller', 'Monitoring of your land has started'); await w.see('pending'); await w.text('The next visit report comes here')
    },
    async (w) => {
      await w.as('per-seller'); await monitoring(w); await w.see('home')
      await choose(w, BANKI); await w.see('request'); await w.tick('I understand'); await w.tap('Ask for it')
      await w.text('We do not serve this area yet'); await w.see('refused')
      await choose(w, JATNI); await w.see('request'); await w.tap('Ask for it')
      await w.text('already set up or requested'); await w.see('refused')
    },
    async (w) => {
      await w.as('per-seller'); await monitoring(w); await w.see('home')
      await w.tap(/16 Nov 2026/); await w.see('reports'); await w.text('All four boundary stones are in place'); await w.text('Within tolerance')
      await w.tap('Back', { role: 'button' }); await w.tap(/16 Nov 2026/); await w.see('done')
    },
    async (w) => {
      await w.as('per-seller'); await monitoring(w); await w.see('home')
      await w.tap(/16 Nov 2026/); await w.see('reports')
      await w.type('What should we look at again?', 'Please look at the west corner'); await w.tap('Ask for a new check')
      await w.text('Please look at the west corner'); await w.text('A new check is in progress'); await w.noText('Ask for a new check'); await w.see('recheck')
    },
    async (w) => {
      // The visit of 10 December was not done.
      await w.as('per-seller'); await monitoring(w); await w.see('home')
      await w.tap('Back', { role: 'button' }); await monitoring(w); await w.text('Delayed'); await w.see('delayed')
    },
    async (w) => {
      await w.as('per-seller'); await monitoring(w); await w.noText(CONFIRMED); await w.see('home')
      await letPrakashIn(w)
      await w.as('per-admin', '/admin/monitoring/alerts'); await w.tap('ean-001'); await suspect(w)
      await w.as('per-admin', '/admin/monitoring/tasks'); await assignCheck(w)
      await openCheck(w); await sendCheck(w, 'Yes'); await reviewCheck(w)
      await w.as('per-admin', '/admin/monitoring/alerts'); await w.tap('ean-001'); await confirm(w)
      await message(w, 'per-seller', 'Something on your land needs your attention'); await w.text(CONFIRMED); await w.see('alert')
    },
  ],

  'staff-review-monitoring': [
    async (w) => {
      await w.as('per-admin', '/admin/field-reports'); await w.see('queue')
      await w.tap('ean-002'); await w.see('alert'); await dismiss(w); await w.text('The poles belong to the electricity company'); await w.see('dismissed')
      await w.as('per-admin', '/admin/field-reports'); await w.noText('ean-002'); await w.see('queue')
      await w.tap('15 Dec 2026'); await w.see('report'); await approve(w); await w.text('The stones are in place'); await w.see('shown')
      await message(w, 'per-seller', 'A new report on your land is ready'); await w.text('The stones are in place'); await w.text('Visit on 15 Dec 2026')
    },
    async (w) => {
      await w.as('per-admin', '/admin/field-reports'); await w.see('queue')
      await w.tap('15 Dec 2026'); await w.see('report')
      await step(w, 'Reject', () => w.type('Reject reason', 'The photos do not show the west side.')); await w.text('The photos do not show the west side'); await w.see('hidden')
      await w.as('per-seller', '/buyer/monitoring'); await w.text('16 Nov 2026')
      await w.go('/buyer/monitoring/reports/frp-002'); await w.noText('Visit on')
    },
    async (w) => {
      await letPrakashIn(w)
      await w.as('per-admin', '/admin/monitoring/alerts'); await w.tap('ean-001'); await suspect(w)
      await w.as('per-admin', '/admin/monitoring/tasks'); await assignCheck(w)
      await openCheck(w); await sendCheck(w, 'Yes'); await reviewCheck(w)
      await w.as('per-admin', '/admin/field-reports'); await w.see('queue'); await w.tap('ean-001'); await w.see('alert')
      await confirm(w); await w.text('Confirm the crossing: done'); await w.see('confirmed')
      await message(w, 'per-seller', 'Something on your land needs your attention'); await w.text(CONFIRMED)
    },
  ],
  'owner-requests-monitoring': [
    async (w) => {
      await w.as('per-seller'); await monitoring(w); await w.text('We do not guard the land'); await w.see('open')
      await choose(w, PATIA); await w.see('later')
      await w.tap('Back', { role: 'button' }); await monitoring(w); await w.text('Watch another land')
      if ((await w.rows('monitoringSubscription')).some((m) => m.listingId === 'lst-002')) throw new Error('a request was made without accepting')
    },
    async (w) => {
      await w.as('per-seller'); await monitoring(w); await w.see('open')
      await choose(w, JATNI); await w.tap('Ask for it'); await w.text('Please tick this to go on')
      await w.tick('I understand'); await w.see('accept')
      await w.tap('Ask for it'); await w.text('already set up or requested'); await w.text('Active'); await w.see('exists')
    },
    async (w) => {
      await w.as('per-seller'); await monitoring(w); await w.see('open')
      await choose(w, BANKI); await w.tick('I understand'); await w.see('accept')
      await w.tap('Ask for it'); await w.text('We saved your interest'); await w.see('area')
      await w.tap('Ask for it'); await w.text('We do not serve this area yet'); await w.see('unserved')
    },
    async (w) => {
      await w.as('per-seller'); await monitoring(w); await w.see('open')
      await choose(w, PATIA); await w.tick('I understand'); await w.see('accept')
      await w.tap('Ask for it'); await w.text('Request received'); await w.see('area')
      await w.tap('Back', { role: 'button' }); await monitoring(w); await w.text('We check the area, the ownership'); await w.see('waiting')
      await openPlan(w, PATIA); await step(w, 'Ask for ownership proof', () => w.type('Ownership reason', 'The name on the ROR is another one.'))
      await message(w, 'per-seller', 'We need proof that the land is yours'); await w.text('Please add a paper'); await w.see('proof')
      await w.tap('Add a paper that shows it is yours'); await w.pick('Which paper?', 'Sale deed'); await w.photo(/Add a photo/); await w.tap('Add a paper that shows it is yours'); await w.text('Our team checks it'); await w.see('waiting')
      await openPlan(w, PATIA); await w.text('Sale deed'); await limited(w); await w.text('Accept with limits: done'); await toPayment(w); await w.text('Payment pending')
      await w.as('per-seller', '/buyer/monitoring'); await w.tap('Pay', { role: 'button' }); await w.see('pay')
      await payNow(w, 'Refused'); await w.text('No money was taken'); await w.text('did not go through')
      await payNow(w, 'Paid', 'Try again'); await w.text('Our team checks the request')
      await monitoring(w); await w.text('Payment pending'); await w.see('waiting')
      await started(w)
      await message(w, 'per-seller', 'Monitoring of your land has started'); await w.text('The next visit report comes here')
      // What the owner must see of a limited plan: the limitation, and when somebody comes.
      await w.text('The north side is not marked'); await w.text(day(7)); await w.see('active')
    },
  ],
  'landowner-without-listing': [
    async (w) => {
      await w.as('per-buyer'); await monitoring(w); await w.text('No land is watched yet'); await w.see('open')
      // The page says: not in the list? Use “Talk to us”.
      await w.tap(/^talk to us/i); await w.text('Contact')
    },
    async (w) => {
      await w.as('per-buyer'); await monitoring(w); await w.see('open')
      // The land was never on BhoomiPe: support writes it down as a private record.
      await w.as('per-support', '/admin/monitoring'); await w.tap('Add for an owner who called'); await w.see('create')
      await w.pick('Owner user', 'Priya Mohanty'); await w.type('Village', 'Balianta'); await w.pick('District', 'Khordha'); await w.type('Size in acres', '1.5'); await w.pick('Plan', PLAN); await w.pick('Visit frequency', 'Quarterly'); await w.tap('Add for an owner who called'); await w.text('Added')
    },
    async (w) => {
      await w.as('per-buyer'); await monitoring(w); await w.see('open')
      await supportAdds(w); await w.see('create')
      await openPlan(w, RING); await w.see('decide')
      await step(w, 'Ask for ownership proof', () => w.type('Ownership reason', 'We have no paper with her name.')); await w.text('Authority pending')
      await message(w, 'per-buyer', 'We need proof that the land is yours'); await w.see('proof')
      await w.tap('Add a paper that shows it is yours'); await w.pick('Which paper?', 'Sale deed'); await w.photo(/Add a photo/); await w.tap('Add a paper that shows it is yours'); await w.text('Our team checks it')
      await openPlan(w, RING); await w.text('Papers that show who owns it'); await w.text('Sale deed'); await w.see('decide')
      await owned(w); await w.text('Ownership checked: done'); await toPayment(w)
      await w.as('per-buyer', '/buyer/monitoring'); await step(w, 'I accept what monitoring covers'); await w.text('Thank you. We go on with it'); await w.text('Payment pending'); await w.see('set')
    },
    async (w) => {
      await w.as('per-buyer'); await monitoring(w); await w.see('open')
      await supportAdds(w); await w.see('create')
      await openPlan(w, RING); await w.see('decide'); await limited(w); await w.text('Accept with limits: done')
      await w.as('per-buyer', '/buyer/monitoring'); await w.text('Asked for'); await w.text('The north side is not marked'); await w.see('set')
    },
    async (w) => {
      await w.as('per-buyer'); await monitoring(w); await w.see('open')
      await supportAdds(w); await w.see('create')
      await openPlan(w, RING); await w.see('decide')
      await step(w, 'Ask for ownership proof', () => w.type('Ownership reason', 'We have no paper with her name.')); await w.text('Authority pending'); await w.noText('Activate monitoring'); await w.see('stop')
    },
    async (w) => {
      // The other two papers the page offers must be taken as well.
      for (const paper of ['ROR', 'Tax receipt']) {
        await w.as('per-seller', '/buyer/monitoring', LAKSHMI)
        await w.tap('Add a paper that shows it is yours'); await w.pick('Which paper?', paper); await w.photo(/Add a photo/); await w.tap('Add a paper that shows it is yours'); await w.text('Our team checks it')
      }
    },
  ],
  'staff-activate-plan': [
    async (w) => {
      await asked(w)
      await openAsStaff(w); await w.tap(PATIA); await w.see('detail')
      await owned(w); await w.text('Ownership checked: done'); await toPayment(w); await w.text('Payment pending'); await w.see('activate')
      await activate(w); await w.text('Confirm a team is free first'); await w.see('blocked')
      await capacity(w); await w.text('Confirm a team is free: done'); await w.text('Bikash Rout'); await w.see('detail')
      await activate(w); await w.text('not paid or waived yet')
      await paid(w)
      await openPlan(w, PATIA); await w.see('activate')
      await activate(w); await w.text('Activate monitoring: done')
      await w.tap('Back', { role: 'button' }); await w.tap('Visits'); await w.text(day(90)); await w.text(day(180)); await assign(w, 'Bikash Rout'); await w.see('running')
    },
    async (w) => {
      await asked(w)
      await openAsStaff(w); await w.tap(PATIA); await w.see('detail')
      await owned(w); await w.text('Ownership checked: done'); await toPayment(w); await w.see('activate')
      await activate(w); await w.text('Confirm a team is free first'); await w.see('blocked')
      await w.tap('Back', { role: 'button' }); await w.text('Payment pending'); await w.see('wait')
    },
    async (w) => {
      await asked(w); await readyToPay(w); await paid(w)
      await openAsStaff(w); await w.tap(PATIA); await w.see('detail')
      await capacity(w); await w.text('Confirm a team is free: done'); await w.see('activate')
      await activate(w); await w.text('Activate monitoring: done')
      await w.tap('Back', { role: 'button' }); await w.tap('Visits'); await w.text('Setup walk'); await w.see('walk')
      await w.tap(day(7), { role: 'link' }); await assign(w, 'Bikash Rout'); await w.tap('Residential plot in Patia', { role: 'link', nth: 1 }); await w.text('Setup walk'); await w.see('detail')
    },
  ],
  'field-agent-visit': [
    async (w) => {
      await w.as('per-field', '/field/tasks'); await w.text('Delayed'); await w.see('tasks')
      await w.tap('10 Dec 2026'); await w.see('task')
      await report(w); await w.see('send'); await w.tap('Send the report')
      await w.text('My field visits'); await w.see('done')
      // Sent once: there is nothing more to send.
      await w.tap('10 Dec 2026'); await w.text('Submitted'); await w.noText('Send the report')
    },
    async (w) => {
      await w.as('per-field', '/field/tasks'); await w.see('tasks'); await w.tap('10 Dec 2026'); await w.see('task')
      await w.tap('I did not go', { role: 'checkbox' }); await w.see('novisit')
      await w.tap('Send the report'); await w.text('at least 10 letters')
      await w.type('What you saw', 'The road was under water the whole day.'); await w.see('send')
      await w.tap('Send the report'); await w.text('My field visits'); await w.see('done')
      await w.as('per-admin', '/admin/field-reports'); await w.tap(day()); await w.text('The road was under water'); await w.text('Not visited')
    },
    async (w) => {
      await w.as('per-field', '/field/tasks'); await w.see('tasks'); await w.tap('10 Dec 2026'); await w.see('task')
      await w.tap('I did not go', { role: 'checkbox' }); await w.type('What you saw', 'The road was under water the whole day.'); await w.see('send')
      await w.tap('Send the report'); await w.text('My field visits')
      await w.as('per-admin', '/admin/field-reports'); await w.tap(day()); await step(w, 'Reject', () => w.type('Reject reason', 'Please go again this week.')); await w.text('Reject: done')
      await w.as('per-field', '/field/tasks'); await w.text('Assigned'); await w.see('rework')
      await w.tap('10 Dec 2026'); await w.text('The last report came back'); await w.text('Please go again this week'); await w.see('task')
    },
    async (w) => {
      await w.as('per-field', '/field/tasks'); await w.see('tasks'); await w.tap('10 Dec 2026'); await w.see('task')
      await report(w, { flag: 'Something needs attention', note: 'New poles near the west side.' })
      // No signal, so the agent closes the visit and comes back: everything must still be here.
      await w.tap('Back', { role: 'button' }); await w.tap('10 Dec 2026'); await w.text('Add another photo')
      const note = await w.page.getByLabel('What you saw').locator('visible=true').first().inputValue()
      if (!note.includes('New poles')) throw new Error('the note of the draft is gone')
      await w.see('draft')
      await w.tap('Something needs attention', { role: 'checkbox' }); await w.see('task')
    },
  ],
  'admin-review-report': [
    async (w) => {
      await w.as('per-admin', '/admin/field-reports'); await w.see('queue'); await w.tap('15 Dec 2026'); await w.text('Fresh cattle shed poles'); await w.see('review')
      await step(w, 'Approve for owner', () => w.type('Owner summary', SUMMARY)); await w.text('Decide the open alert of this report first'); await w.see('held')
      await w.tap('Close', { role: 'button' }); await w.tap('Back', { role: 'button' }); await w.tap('Alerts'); await w.tap('ean-002'); await w.see('alert')
      await dismiss(w); await w.text('Dismiss: done')
      await w.tap(/2026-12-15|15 Dec 2026/, { role: 'link' }); await w.see('review')
      await step(w, 'Approve for owner', () => w.type('Owner summary', 'Your land is protected and nothing can happen.')); await w.text('Take out words')
      await w.type('Owner summary', SUMMARY); await w.tap('Approve for owner', { role: 'button' }); await w.text('Approve for owner: done'); await w.text('The stones are in place'); await w.see('approve')
      await message(w, 'per-seller', 'A new report on your land is ready'); await w.text('The stones are in place')
    },
    async (w) => {
      await w.as('per-admin', '/admin/field-reports'); await w.see('queue'); await w.tap('15 Dec 2026'); await w.see('review')
      await step(w, 'Approve for owner', () => w.type('Owner summary', SUMMARY)); await w.text('Decide the open alert of this report first'); await w.see('held')
      await w.tap('Close', { role: 'button' }); await w.tap('Back', { role: 'button' }); await w.tap('Alerts'); await w.tap('ean-002'); await w.text('Suspected'); await w.see('alert')
      await w.tap('Back', { role: 'button' }); await w.tap('To review'); await w.text('15 Dec 2026'); await w.see('pending')
    },
    async (w) => {
      await w.as('per-admin', '/admin/field-reports'); await w.see('queue'); await w.tap('15 Dec 2026'); await w.see('review')
      await step(w, 'Reject', () => w.type('Reject reason', 'The photos do not show the west side.')); await w.text('The photos do not show the west side'); await w.see('reject')
      await w.as('per-field', '/field/tasks'); await w.tap('15 Dec 2026'); await w.text('The last report came back'); await w.text('The photos do not show the west side')
      await w.as('per-seller', '/buyer/monitoring'); await w.noText(/Visit on 15 Dec|Monthly visit.*15 Dec/); await w.go('/buyer/monitoring/reports/frp-002'); await w.noText('Visit on')
    },
    async (w) => {
      await w.as('per-admin', '/admin/field-reports'); await w.see('queue'); await w.tap('15 Dec 2026'); await w.see('review')
      await step(w, 'Hand to Support as a complaint', () => w.type('What should Support do?', 'The gate is locked. Please call the owner for the key.')); await w.text('Hand to Support as a complaint: done'); await w.see('access')
      await openTicket(w); await w.text('The gate is locked'); await w.see('ticket')
      await step(w, 'Assign', () => w.pick('Owner', 'Rohit Swain')); await w.text('Assign: done')
      await logCall(w, 'Update', 'He gives the key to the neighbour.')
    },
  ],
  'encroachment-alert': [
    async (w) => {
      // The agent reports it on the delayed visit, so the alert is new and urgent.
      await w.as('per-field', '/field/tasks'); await w.tap('10 Dec 2026'); await report(w, { flag: 'Somebody may use the land', note: 'A new wall stands on the west side.' }); await w.tap('Send the report'); await w.text('My field visits')
      await message(w, 'per-admin', 'Possible encroachment reported'); await w.text('Review an encroachment alert')
      await w.as('per-admin', '/admin/monitoring/alerts'); await w.see('list')
      await w.tap(/^ean-(?!00)/, { role: 'link' }); await w.text('Yes'); await w.see('look')
      await dismiss(w); await w.text('The poles belong to the electricity company'); await w.see('dismiss')
      await w.as('per-seller', '/buyer/monitoring'); await w.noText(CONFIRMED)
    },
    async (w) => {
      await letPrakashIn(w)
      await toAssign(w); await assignCheck(w)
      await openCheck(w); await w.see('check'); await sendCheck(w, 'I cannot say'); await reviewCheck(w)
      await w.as('per-admin', '/admin/monitoring/alerts'); await w.tap('ean-001'); await w.text(day()); await w.see('decide')
      // Nobody could say, so the admin plans one more check.
      await w.tap('Back', { role: 'button' }); await w.tap('Visits'); await w.see('assign')
      await step(w, 'Plan a visit', async () => { await w.pick('Subscription', JATNI); await w.pick('Property', JATNI); await w.pick('Visit type', 'Site check'); await w.date('Due date', isoDay(9)) })
      await w.text('Saved'); await assignCheck(w)
      await openCheck(w, 9); await w.see('check'); await sendCheck(w, 'Yes'); await reviewCheck(w)
      await w.as('per-admin', '/admin/monitoring/alerts'); await w.tap('ean-001'); await w.see('decide')
      await confirm(w); await w.text('Confirm the crossing: done'); await w.see('confirm')
      await openTicket(w); await w.text('Critical'); await w.text('The site check shows poles'); await w.see('ticket')
      await logCall(w, 'Attempt failed', 'He did not pick up. We try again in the evening.')
      await message(w, 'per-seller', 'Something on your land needs your attention'); await w.text(CONFIRMED); await w.see('owner')
    },
    async (w) => {
      await letPrakashIn(w)
      await toAssign(w); await assignCheck(w)
      await openCheck(w); await w.see('check'); await sendCheck(w, 'No'); await reviewCheck(w)
      await w.as('per-admin', '/admin/monitoring/alerts'); await w.tap('ean-001'); await w.see('decide')
      // A check without a crossing cannot be confirmed.
      await confirm(w); await w.text('that shows a crossing is needed first'); await w.tap('Close', { role: 'button' })
      await dismiss(w); await w.text('Dismiss: done'); await w.see('dismiss')
    },
  ],
  'owner-reads-and-rechecks': [
    async (w) => {
      await w.as('per-seller'); await monitoring(w); await w.text('Active'); await w.see('open')
      await w.tap('16 Nov 2026'); await w.text('It is not a survey'); await w.text('All four boundary stones are in place'); await w.see('report')
      await w.tap('Back', { role: 'button' }); await w.tap('16 Nov 2026'); await w.see('done')
    },
    async (w) => {
      await w.as('per-seller'); await monitoring(w); await w.see('open')
      await w.tap('16 Nov 2026'); await w.see('report')
      await w.type('What should we look at again?', 'Please look at the west corner'); await w.tap('Ask for a new check')
      await w.text('Please look at the west corner'); await w.noText('Ask for a new check'); await w.see('recheck')
      await w.as('per-admin', '/admin/monitoring/tasks'); await w.text('Recheck')
    },
    async (w) => {
      await w.as('per-seller'); await monitoring(w); await w.see('open')
      await step(w, 'Ask for a new check', () => w.type('What should we look at?', 'Is the east wall still there?')); await w.text('Recheck asked for'); await w.text('Is the east wall still there?')
      // A second one is refused: the button is gone while the first is open.
      await w.noText('Ask for a new check'); await w.see('recheck')
    },
    async (w) => {
      await w.as('per-seller', '/', LAKSHMI); await monitoring(w); await w.see('open')
      await w.tap('Back', { role: 'button' }); await monitoring(w); await w.text('No report yet'); await w.see('none')
    },
    async (w) => {
      // The visit of 10 December is late and the owner must see that.
      await w.as('per-seller'); await monitoring(w); await w.text('Delayed'); await w.see('open')
    },
  ],
}
