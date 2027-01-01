/** Deals, loans, refunds, checking land, AI hints and access. Words are the words on the screen. */
const KAZA = '59 cent farmhouse land, Kaza'
const KONARK = 'Farmhouse land near Konark'
const KINA = '71 cent farmland, Kinathukadavu'
const MUDIMYAL = '1.6 acre farmland, Mudimyal'
/** Opens a button's questions, answers them and sends. */
const step = async (w, name, fill = async () => {}) => { await w.tap(name, { role: 'button' }); await fill(); await w.tap(name, { role: 'button' }) }
/** The menu button stands on top of every page of the phone and of a narrow browser; a wide window shows the menu all the time. */
const menu = async (w, name) => { if (await w.page.getByRole('button', { name: 'Menu', exact: true }).locator('visible=true').count()) await w.tap('Menu', { role: 'button', page: true }); await w.tap(name, { role: 'link' }) }
const reason = (w, label, words) => () => w.type(label, words)
/** The owner of the land in Kaza, and the second Admin: people of the sample data without an own demo sign-in. */
const kazaOwner = (w, at) => w.as('per-seller', at, { signedInAccountId: 'acc-011' })
const secondAdmin = (w, at) => w.as('per-admin', at, { signedInEmployeeId: 'emp-002' })

// ── Deals
const buyerDeal = async (w) => { await w.as('per-buyer', '/'); await menu(w, 'My deals'); await w.see('deals'); await w.tap(KAZA); await w.see('status') }
const note = (w, what, next) => async () => { await w.type('Note', what); await w.type('Next action', next); await w.type('Next action owner', 'Rohit (Support)') }
const staffDeal = async (w, who = 'per-support') => { await w.as(who, '/admin/deals'); await w.tap(KAZA) }
const ownerRecords = async (w) => { await kazaOwner(w, '/seller/listings'); await w.tap(KAZA); await step(w, 'Record the price', async () => { await w.type('Agreed price', '2450000'); await w.date('Agreed on', '2026-12-19') }); await w.text('24,50,000') }

// ── Loans
const askLoan = async (w) => { await w.as('per-buyer', '/listings/lst-003'); await w.see('ask'); await step(w, 'Help with a loan', async () => { await w.type('Your budget', '3000000'); await w.tick('I consent') }); await w.see('sent'); await w.text('gives no loans') }
const loanDetails = async (w) => { await w.pick('Do you need a loan', 'Yes'); await w.type('Your budget', '3100000'); await w.type('Your own money', '1100000'); await w.pick('Salary slips', 'I have it'); await w.pick('Papers of the land', 'Need help'); await w.tap('Save', { role: 'button' }); await w.text('11,00,000') }
const openNeed = async (w) => { await w.as('per-support', '/staff'); await w.tap('Deals'); await w.tap('Money help') }

/** What stands in a field of a form now: typed words, or the choice of a drop-down. */
const filled = async (w, label, words) => {
  const box = w.page.getByLabel(label).locator('visible=true').first()
  const now = await box.evaluate((e) => (e.tagName === 'SELECT' ? e.selectedOptions[0]?.label : e.value ?? e.innerText) ?? '')
  if (!now.includes(words)) throw new Error(`the field ${label} should say ${words}, but it says ${now}`)
}

// ── Money
const payments = async (w, who = 'per-finance') => { await w.as(who, '/staff'); await w.tap('Payments'); await w.see('list') }
/** Finds the order in the list: by the buyer and the land. */
const order = async (w, words) => { await w.type('Search this list', words); await w.tap('Document access package', { role: 'link' }) }
/** The refund case on the order, in the list of refunds, and the order on the case: each carries the name of the package. */
const openCase = (w) => w.tap(/^Document access package/, { role: 'link' })
/** A button that only asks “are you sure?”. */
const confirmIt = (w, name) => w.tap(name, { role: 'button' })

// ── Checking land
const shut = (w) => w.tap('Close', { role: 'button' })
const review = async (w, land) => { await w.as('per-vlead', '/staff'); await w.tap('Land to verify'); await w.see('queue'); await w.tap(land); await w.see('review'); await w.tap('Begin review'); await w.text('Under review') }
const moreInfo = async (w) => { await step(w, 'Request more info', async () => { await w.type('Decision reason', 'The ROR photo cannot be read at all.'); await w.pick('Status reason category', 'Document unclear'); await w.type('What the seller must send', 'A clear photo of the ROR') }); await w.text('A clear photo of the ROR') }
const hold = async (w) => { await step(w, 'Place on hold', reason(w, 'Decision reason', 'A neighbour says that the land is his. Legal looks at it.')); await w.text('A neighbour says that the land is his') }
const refuse = async (w, final) => { await step(w, 'Reject', async () => { await w.pick('Status reason category', 'Ownership question'); await w.type('Decision reason', 'The seller is not the owner in the ROR.'); if (final) await w.tick('Final') }); await w.text('The seller is not the owner in the ROR.') }
/** A final refusal cannot be appealed. */
const noAppeal = async (w) => { await w.text('this is final'); await w.noText('Appeal rejection') }
const blocked = async (w) => { await w.as('per-vlead', '/staff'); await w.tap('Land to verify'); await w.see('queue'); await w.tap(KONARK); await w.see('review'); await step(w, 'Approve & verify', reason(w, 'Decision reason', 'Everything looks right to me here.')); await w.text('A major boundary mismatch blocks Verified'); await shut(w); await w.see('blocked') }
const appeal = async (w, who) => { await w.as(who, '/staff'); await w.tap('Appeals'); await w.see('appeals'); await w.tap(MUDIMYAL); await w.text('wrong orientation'); await w.tap('Open the full check'); await w.see('decide') }
/** The list shows twenty lines first; a person searches it for the land. */
const findLine = async (w) => { await w.type('Search this list', KINA); await w.tap(KINA, { role: 'link' }) }
const boundary = async (w) => { await w.as('per-verifier', '/staff'); await w.tap('Boundaries'); await w.see('list'); await findLine(w); await w.see('open') }
const askField = (w) => step(w, 'Ask the field team to look', async () => { await w.pick('Why?', 'The map in the paper is not clear'); await w.type('What should they look at', 'Look at the north side') })
const hints = async (w, who = 'per-vlead') => { await w.as(who, '/admin/verification'); await w.tap(KONARK); await w.see('task'); await w.tap('AI hints'); await w.see('see') }
const decideKonark = async (w) => { await w.tap('Back'); await w.tap('Back'); await moreInfo(w); await w.see('decide') }

const openRor = (w) => w.tap(/^ROR/, { role: 'link' })
/** The button, and then the same button under “are you sure?”. */
const refuseRor = (w) => step(w, 'Reject document')

// ── Access
const askAccess = async (w, name, team) => { await w.as('per-admin', '/staff'); await w.tap('Access'); await w.tap('Ask for a change'); await w.see('ask'); await w.pick('For whom', name); await w.pick('Which team', team); await w.type('Why', 'Needed for the work of next month.'); await w.tap('Send', { role: 'button' }) }
const pending = async (w) => { await askAccess(w, 'Rohit Swain', 'Admin'); await w.see('pending'); await w.text('Pending') }
const ownDeal = async (w) => { await w.as('per-support', '/admin/deals'); await w.tap('Residential plot in Patia', { role: 'link' }); await step(w, 'Drop deal', async () => { await w.pick('Drop reason', 'Other'); await note(w, 'I do not want it any more.', 'Nothing more')() }); await w.text(/own/i); await shut(w) }
const openLog = async (w) => { await w.as('per-admin', '/staff'); await w.tap('Audit log'); await w.tap('Search the log'); await w.see('search') }

export default {
  'deal-booking-to-registration': [
    // The owner opens the page for the price from the land.
    async (w) => {
      await buyerDeal(w)
      await w.text('Do not transfer money now')
      await kazaOwner(w, '/seller/listings')
      await w.tap(KAZA)
      await w.tap('The agreed price')
      await w.see('price')
      await step(w, 'Record the price', async () => { await w.type('Agreed price', '2450000'); await w.date('Agreed on', '2026-12-19') })
      await w.text('24,50,000')
      await w.as('per-buyer', '/buyer/deals')
      await w.tap(KAZA)
      await w.see('buyer-check')
    },
    // The price is right; then the deal goes to the end.
    async (w) => {
      await ownerRecords(w)
      await w.as('per-buyer', '/buyer/deals')
      await w.tap(KAZA)
      await w.see('buyer-check')
      await w.text('24,50,000')
      await staffDeal(w)
      await w.see('support')
      await step(w, 'Initiate booking', note(w, 'Both sides agree on the price.', 'Take the identity of the owner'))
      await w.text('Take the identity of the owner')
      await w.see('progress')
      await staffDeal(w, 'per-admin')
      await step(w, 'Record owner KYC for this deal', reason(w, 'Owner KYC reference', 'XXXX-XXXX-1180'))
      await staffDeal(w)
      await step(w, 'Sale agreement signed', note(w, 'Agreement signed at the lawyer.', 'Book the registration'))
      await w.text('Book the registration')
      await step(w, 'Registration done', note(w, 'Registered at the office today.', 'Send the deed'))
      await w.text('Send the deed')
      await step(w, 'Close deal', note(w, 'The buyer has the deed now.', 'Nothing more'))
      await w.text('Closed')
      await w.as('per-buyer', '/buyer/deals')
      await w.tap(KAZA)
      await w.text('The purchase is complete')
    },
    // The buyer says the price is wrong; support clears it; a failed check is overruled by an Admin.
    async (w) => {
      await ownerRecords(w)
      await w.as('per-buyer', '/buyer/deals')
      await w.tap(KAZA)
      await w.see('buyer-check')
      await step(w, 'This price is not right', reason(w, 'What was agreed', 'We agreed on 24 lakh, not more.'))
      await w.text('The buyer does not agree with this price')
      await w.see('dispute')
      await staffDeal(w)
      await w.see('support')
      await w.text('We agreed on 24 lakh, not more.')
      await step(w, 'Initiate booking', note(w, 'Trying to go on with it.', 'Call the owner'))
      await w.text('The buyer disputed the recorded price')
      await w.tap('Close', { role: 'button' })
      await step(w, 'Price checked', reason(w, 'Note', 'Owner and buyer both confirm the price.'))
      await w.noText('We agreed on 24 lakh, not more. Yes')
      // The verification team refused the ROR of this land meanwhile.
      for (const d of (await w.rows('listingDocument')).filter((x) => x.listingId === 'lst-014' && x.documentType === 'ROR')) await w.outside('listingDocument', d.id, { reviewStatus: 'REJECTED' })
      await step(w, 'Initiate booking', note(w, 'Price is clear, we can book.', 'Call the owner'))
      await w.text('The document check failed')
      await staffDeal(w, 'per-admin')
      await step(w, 'Go on in spite of a failed check', reason(w, 'Why it is safe', 'A new ROR is ordered and the lawyer has seen the old one.'))
      await w.text('A new ROR is ordered')
      await w.see('override')
      await step(w, 'Initiate booking', note(w, 'An Admin has overruled the check.', 'Identity of the owner'))
      await w.text('Identity of the owner')
      await w.see('progress')
    },
    // A payment outside the app is written down; then the deal is dropped.
    async (w) => {
      await buyerDeal(w)
      await staffDeal(w)
      await step(w, 'Record payment made outside the platform', reason(w, 'Note', 'Buyer paid 50,000 in cash to the owner on 18 December.'))
      await w.text('Buyer paid 50,000 in cash')
      await w.see('paid-outside')
      await w.as('per-support', '/admin/complaints')
      await w.text('Payment issue')
      await staffDeal(w)
      await w.see('support')
      await step(w, 'Drop deal', async () => { await w.pick('Drop reason', 'Seller withdrew'); await note(w, 'The owner does not sell any more.', 'Offer other land')() })
      await w.text('Dropped')
      await w.see('drop')
      await w.as('per-buyer', '/buyer/deals')
      await w.tap(KAZA)
      await w.text('This purchase has stopped')
    },
    // No change yet.
    async (w) => {
      await buyerDeal(w)
      await w.later(24)
      await menu(w, 'My deals')
      await w.tap(KAZA)
      await w.see('wait')
      await w.text('We call you again')
    },
  ],
  'financing-need-capture': [
    // A buyer who asked before says which land the details are for: only own requests, named by the land.
    async (w) => {
      await askLoan(w)
      await w.tap('Add details')
      await w.see('details')
      await w.pick('Which request is it about', /Pipili/)
      await loanDetails(w)
      await openNeed(w)
      await w.tap('Priya Mohanty', { role: 'link' })
      await w.text('1 acre mango orchard')
      await w.text('11,00,000')
    },
    // Support calls, and the need goes on to a partner and into the report.
    async (w) => {
      await askLoan(w)
      await w.tap('Add details')
      await w.see('details')
      await loanDetails(w)
      await openNeed(w)
      await w.see('queue')
      await w.tap('Priya Mohanty', { role: 'link' })
      await step(w, 'Support call completed', reason(w, 'Support note', 'Told her that we give no loans. She wants a bank to call.'))
      await w.text('She wants a bank to call')
      await w.see('call')
      await w.tap('Mark as partner hand-off candidate')
      await w.text('Handoff candidate')
      await w.see('handoff')
      await w.as('per-admin', '/staff')
      await w.tap('Deals')
      await w.tap('Report')
      await w.see('report')
      await w.text('Middle budget')
      await w.text('Middle own money')
    },
    // No details, no interest: support closes it.
    async (w) => {
      await askLoan(w)
      await w.tap('Not now')
      await w.tap('Back')
      await w.see('later')
      await openNeed(w)
      await w.tap('Priya Mohanty', { role: 'link' })
      await w.text('1 acre mango orchard')
      await step(w, 'Support call completed', reason(w, 'Support note', 'He pays with his own money. No interest in a loan.'))
      await w.see('call')
      await w.tap('Close', { role: 'button' })
      await w.text('Closed')
      await w.see('close')
    },
  ],
  'finance-refunds-and-packages': [
    // A refund case is opened from the order, approved by an Admin and paid out by Finance.
    async (w) => {
      await payments(w)
      await order(w, '28 decimal')
      await w.see('order')
      await step(w, 'Open refund review', async () => { await w.type('Amount', '999'); await w.type('Reason', 'The owner does not share the paper') })
      await w.see('decide')
    },
    // The bank fails first, then it works.
    async (w) => {
      await payments(w)
      await order(w, 'Priya Mohanty 2.5 acre')
      await w.see('order')
      await openCase(w)
      await w.see('decide')
      await w.tap('Start review')
      await w.text('Under review')
      await w.as('per-admin', '/admin/payments/refunds')
      await openCase(w)
      await step(w, 'Approve refund', reason(w, 'Decision reason', 'The paper cannot be given, so the fee goes back.'))
      await w.text('the fee goes back')
      await w.as('per-finance', '/admin/payments/refunds')
      await openCase(w)
      await w.tap('Execute refund')
      await w.text('Processing')
      await w.see('execute')
      await w.tap('Gateway failed', { role: 'button' })
      await confirmIt(w, 'Gateway failed')
      await w.text('Failed')
      await w.tap('Execute refund')
      await w.tap('Gateway confirmed')
      await w.text('Refunded')
    },
    // Whoever approved it cannot pay it out.
    async (w) => {
      await payments(w)
      await order(w, 'Priya Mohanty 2.5 acre')
      await w.see('order')
      await openCase(w)
      await w.see('decide')
      await w.tap('Start review')
      await step(w, 'Approve refund', reason(w, 'Decision reason', 'The paper cannot be given, so the fee goes back.'))
      await w.tap('Execute refund')
      await w.text('must be different from the person who decided')
    },
    async (w) => {
      await payments(w)
      await order(w, 'Priya Mohanty 2.5 acre')
      await w.see('order')
      await openCase(w)
      await w.see('decide')
      await w.tap('Start review')
      await step(w, 'Deny refund', reason(w, 'Decision reason', 'Too short'))
      await w.text('at least 20 characters')
      await w.type('Decision reason', 'The paper was ready in time, the buyer can read it.')
      await w.tap('Deny refund', { role: 'button' })
      await w.text('Denied')
      await w.see('denied')
      await openCase(w)
      await w.text('Pending permission')
    },
    async (w) => {
      await payments(w, 'per-admin')
      await order(w, 'Amit Agarwal 2.5 acre')
      await w.see('order')
      await step(w, 'Waive payment', reason(w, 'Waiver reason', 'The buyer paid already for the same paper last week.'))
      await w.text('paid already for the same paper')
      await w.text('Pending permission')
      await w.see('waived')
    },
    async (w) => {
      await payments(w)
      await order(w, '28 decimal')
      await w.see('order')
      await w.tap('Back')
      await order(w, '28 decimal')
      await w.see('none')
    },
    // Finance writes a new price; only another person may put it on sale.
    async (w) => {
      await payments(w)
      await w.tap('Packages')
      await w.see('package')
      await step(w, 'Add a package', async () => { await w.type('Name', 'Document access package 2027'); await w.pick('Service', 'Document package'); await w.type('Price (INR)', '1199'); await w.type('What is included', 'All papers of one land for 30 days.'); await w.type('Days to read', '30') })
      await w.text('1,199')
      await w.text('Draft')
      await w.tap('Document access package 2027')
      await w.noText('Activate')
      await secondAdmin(w, '/admin/payments/packages')
      await w.tap('Document access package 2027')
      await w.tap('Activate', { role: 'button' })
      await w.text('Activate: done')
    },
  ],
  'verifier-decides-listing': [
    async (w) => {
      await review(w, KINA)
      await step(w, 'Approve & verify', async () => { await w.type('Decision reason', 'too short') })
      await w.text('at least 20 characters')
      await w.type('Decision reason', 'ROR, seller and boundary agree. Nothing is open.')
      await w.tap('Approve & verify', { role: 'button' })
      await w.text('ROR, seller and boundary agree')
      await w.see('approve')
      await w.as('per-buyer', '/listings/lst-030')
      await w.text(KINA)
    },
    async (w) => {
      await review(w, KINA)
      await moreInfo(w)
      await w.see('more-info')
      await w.as('per-seller', '/seller/listings', { signedInAccountId: 'acc-013' })
      await w.tap(KINA)
      await w.text('A clear photo of the ROR')
    },
    async (w) => {
      await review(w, KINA)
      await hold(w)
      await w.see('hold')
      await w.as('per-buyer', '/listings/lst-030')
      await w.text('is not on offer now')
    },
    async (w) => {
      await review(w, KINA)
      await refuse(w, true)
      await w.see('reject')
      await w.as('per-seller', '/seller/listings', { signedInAccountId: 'acc-013' })
      await w.tap(KINA)
      await w.text('Not approved')
      await noAppeal(w)
    },
    async (w) => {
      await review(w, KINA)
      await step(w, 'Approve for internal use only', reason(w, 'Decision reason', 'Good for our own list, not for buyers yet.'))
      await w.text('Good for our own list')
      await w.see('internal')
      await w.as('per-buyer', '/listings/lst-030')
      await w.text('We cannot find this')
    },
    // A big difference between line and paper blocks it; the line is checked again.
    async (w) => {
      await blocked(w)
      await w.tap('Does not match the paper')
      await w.see('fix-boundary')
      await w.pick('Mismatch severity', 'None')
      await w.type('Verifier note', 'Measured again: the line follows the survey sketch.')
      await w.tap('Save', { role: 'button' })
      await w.text('Saved with your name')
      await w.tap('Check the land')
      await w.see('review')
      await w.noText('Does not match the paper')
    },
    async (w) => { await blocked(w); await moreInfo(w); await w.see('more-info') },
    async (w) => { await blocked(w); await hold(w); await w.see('hold') },
    // High risk: a second person must agree.
    async (w) => {
      await review(w, KINA)
      await w.tap('Mark as high risk')
      await w.text('A second person must agree')
      await step(w, 'Approve & verify', reason(w, 'Decision reason', 'ROR, seller and boundary agree. Nothing is open.'))
      await w.text(/second reviewer/i)
      await w.pick('Second reviewer', 'Ananya Rath')
      await w.tap('Approve & verify', { role: 'button' })
      await w.text('Approve & verify (go live): done')
      await w.see('approve')
    },
  ],
  'appeal-decided': [
    // The person who refused it cannot decide.
    async (w) => {
      await appeal(w, 'per-vlead')
      await step(w, 'Approve & verify', reason(w, 'Decision reason', 'The new scan is clear and matches the land.'))
      await w.text('cannot decide its appeal')
      await shut(w)
      await w.see('self')
    },
    async (w) => {
      await appeal(w, 'per-admin')
      await step(w, 'Approve & verify', reason(w, 'Decision reason', 'The new scan is clear and matches the land.'))
      await w.text('Approve & verify (go live): done')
      await w.see('approve')
      await w.as('per-buyer', '/listings/lst-029')
      await w.text(MUDIMYAL)
    },
    async (w) => {
      await appeal(w, 'per-admin')
      await refuse(w, true)
      await w.see('reject-again')
      await w.as('per-seller', '/seller/listings', { signedInAccountId: 'acc-012' })
      await w.tap(MUDIMYAL)
      await w.text('Not approved')
      await noAppeal(w)
    },
  ],
  'boundary-and-media-review': [
    async (w) => {
      await boundary(w)
      await w.pick('Confidence level', 'Document matched')
      await w.pick('Source', 'Govt survey document')
      await w.tick('Display approved')
      await w.type('Verifier note', 'The line follows the survey sketch.')
      await w.tap('Save', { role: 'button' })
      await w.text('Saved with your name')
      await w.see('approve')
      await filled(w, 'Confidence level', 'Document matched')
      await w.tap('Back')
      await w.text('Document matched')
    },
    async (w) => {
      await boundary(w)
      await w.tick('Document map unclear')
      await w.pick('Confidence level', 'Approximate')
      await w.tap('Save', { role: 'button' })
      await w.text('Saved with your name')
      await askField(w)
      await w.see('weak')
      await w.as('per-field', '/staff')
      await w.tap('Field checks')
      await w.tap(KINA, { role: 'link' })
      await w.see('field')
      await w.pick('Result', 'Matches')
      await w.pick('How sure is the line', 'Approximate')
      await w.type('Notes', 'Two stones are there, two are missing.')
      await w.tap('Send it', { role: 'button' })
      await w.as('per-verifier', '/admin/boundary')
      await findLine(w)
      await w.see('open')
      await filled(w, 'Verifier note', 'Two stones are there')
      await filled(w, 'Confidence level', 'Approximate')
    },
    async (w) => {
      await boundary(w)
      await askField(w)
      await w.see('weak')
      await w.as('per-field', '/field/checks')
      await w.tap(KINA, { role: 'link' })
      await w.see('field')
      await w.as('per-verifier', '/admin/boundary')
      await findLine(w)
      await w.see('wait')
      await w.noText('DOCUMENT_MAP_UNCLEAR')
    },
    async (w) => {
      await boundary(w)
      await w.pick('Mismatch severity', 'Major')
      await w.type('Verifier note', 'Short')
      await w.tap('Save', { role: 'button' })
      await w.text('Say in at least 10 letters')
      await w.type('Verifier note', 'The line is 20 metres too far north.')
      await w.tap('Save', { role: 'button' })
      await w.text('Saved with your name')
      await w.see('mismatch')
      await w.tap('Check the land')
      await w.text('It cannot go live yet')
    },
    async (w) => {
      await boundary(w)
      await w.tap('Back')
      await w.tap('Aerial view of the land', { role: 'link' })
      await w.see('photos')
      await step(w, 'Reject', reason(w, 'Reject reason', 'The photo shows another field.'))
      await w.text('The photo shows another field.')
      await w.tap('Approve', { role: 'button' })
      await w.text('Approve: done')
    },
  ],
  'ai-assisted-review': [
    async (w) => {
      await hints(w)
      await w.tap(KONARK, { role: 'link' })
      await w.tap('Confirm suggestion')
      await w.text('Confirmed')
      await w.see('respond')
      await decideKonark(w)
      // The decision keeps what the AI had said. New records stand first in the saved data.
      const decision = (await w.rows('verificationDecision')).find((d) => d.listingId === 'lst-005')
      if (!(await w.rows('aiDecisionLink')).some((l) => l.decisionId === decision?.id && l.suggestionId === 'ai-001')) throw new Error('the decision does not keep the hint that was read')
    },
    // Wrong output is reported and hidden.
    async (w) => {
      await hints(w, 'per-admin')
      await step(w, 'Report unsafe output', reason(w, 'Reviewer note', 'The name of the owner is not in this paper at all.'))
      await w.text('No hints for this land')
      await menu(w, 'AI settings')
      await w.tap('Problems')
      await w.see('report')
      await w.text('The name of the owner is not in this paper')
    },
    // A suspect paper: the AI service sends a flag about the ROR of this land. The ROR cannot be refused before somebody answers it.
    async (w) => {
      await hints(w)
      await w.tap('Dismiss')
      await w.outside('aiSuggestion', 'ai-001', { surface: 'DOCUMENT_REVIEW', subjectType: 'DOCUMENT', subjectId: 'doc-009', suggestionType: 'DOCUMENT_FLAG', content: 'The scan shows signs of editing around the plot number.', reviewerAction: '' })
      await w.tap('Back')
      await openRor(w)
      await refuseRor(w)
      await w.text('Answer the AI flag on this document')
      await shut(w)
      await w.tap('Back')
      await w.tap('AI hints')
      await w.text('signs of editing')
      await w.tap(KONARK, { role: 'link' })
      await w.tap('Confirm suggestion')
      await w.text('Confirmed')
      await w.see('flag')
      await w.tap('Back')
      await w.tap('Back')
      await openRor(w)
      await refuseRor(w)
      await w.text('Reject document: done')
      await w.tap('Back')
      await moreInfo(w)
      await w.see('decide')
    },
    // Uncertain: by hand.
    async (w) => {
      await hints(w)
      await w.tap('Back')
      await w.see('manual')
      await moreInfo(w)
      await w.see('decide')
    },
    // No hint at all: by hand.
    async (w) => {
      await w.as('per-vlead', '/admin/verification')
      await w.tap(KINA)
      await w.see('task')
      await w.text('No hints for this land')
      await w.tap('Begin review')
      await w.see('manual')
      await hold(w)
      await w.see('decide')
    },
  ],
  'access-change': [
    async (w) => {
      await askAccess(w, 'Vineet Kumar', 'Support')
      await w.text('You cannot ask for a change of your own access')
      await w.see('own')
    },
    async (w) => {
      await askAccess(w, 'Kavya Pradhan', 'Support')
      await w.see('applied')
      await w.text('Applied')
      await w.tap('Back')
      await w.as('per-admin', '/admin/employees')
      await w.tap('Kavya Pradhan')
      await w.text('Support')
    },
    async (w) => {
      await pending(w)
      // The one who asked cannot agree.
      await w.tap('Approve & apply')
      await w.text('Another Admin must approve')
      await secondAdmin(w, '/admin/access')
      await w.tap('Rohit Swain', { role: 'link' })
      await w.tap('Approve & apply')
      await w.text('Applied')
      await w.see('approve')
      await w.as('per-admin', '/admin/employees')
      await w.tap('Rohit Swain')
      await w.text('Admin')
    },
    async (w) => {
      await pending(w)
      await secondAdmin(w, '/admin/access')
      await w.tap('Rohit Swain', { role: 'link' })
      await step(w, 'Reject', reason(w, 'Decision reason', 'Support work does not need this.'))
      await w.text('Support work does not need this.')
      await w.see('reject')
    },
    async (w) => {
      await pending(w)
      await w.tap('Cancel', { role: 'button' })
      await w.text('Cancelled')
      await w.see('cancel')
    },
    async (w) => {
      await pending(w)
      await w.later(7 * 24 + 1)
      await w.as('per-admin', '/admin/access')
      await w.tap('Rohit Swain', { role: 'link' })
      await w.text('Expired')
      await w.see('expire')
    },
  ],
  'blocked-staff-asks': [
    // Rohit is the buyer of this deal himself, so he may not move it on. He asks for help.
    async (w) => {
      await ownDeal(w)
      await menu(w, 'Work queue')
      await w.see('blocked')
      await w.tap('Ask for access', { role: 'button' })
      await w.see('request')
      await w.pick('Which team can do it', 'Verifier')
      await w.type('What do you want to do', 'Check the papers while Kavya is away.')
      await w.tap('Ask for it', { role: 'button' })
      await w.text('Sent to the Admins')
      await w.as('per-admin', '/staff')
      await w.tap('Access')
      await w.tap('Rohit Swain', { role: 'link' })
      await w.text('Check the papers while Kavya is away.')
      await w.tap('Approve & apply')
      await w.text('Applied')
      await w.see('decide')
    },
    // Somebody opens a page of another team: refused, and written down.
    async (w) => {
      await w.as('per-finance', '/admin/verification')
      await w.text('This page is not for your account')
      await w.tap('Go back')
      await w.tap('Queue')
      await w.noText('Nothing was stopped')
      await w.see('blocked')
    },
    async (w) => {
      await ownDeal(w)
      await w.tap('Queue')
      await w.see('blocked')
      await w.tap('Desks')
      await w.tap('My work')
      await w.see('stop')
    },
    // The person sees what was stopped, in the queue and where access is asked for.
    async (w) => {
      await ownDeal(w)
      await w.tap('Queue')
      await w.text('Staff cannot act on their own records')
      await w.see('blocked')
      await w.tap('Ask for access', { role: 'button' })
      await w.see('request')
      await w.text('You were stopped here')
    },
    // The menu was opened on the first page; coming back there it is closed.
    async (w) => {
      await w.as('per-support', '/staff')
      await menu(w, 'Work queue')
      await w.tap('Desks')
      await w.tap('My work')
      await w.see('stop')
    },
  ],
  'admin-investigates': [
    async (w) => {
      await openLog(w)
      await w.type('Who', 'Rohit')
      await w.type('Why do you need it', 'short')
      await w.tap('Save the file', { role: 'button' })
      await w.text('at least 20 letters')
      await w.type('Why do you need it', 'Monthly look at what was stopped.')
      await w.tap('Save the file', { role: 'button' })
      await w.text('Export recorded (2 rows)')
      await w.text('Monthly look at what was stopped.')
      await w.see('done')
    },
    async (w) => {
      await openLog(w)
      await menu(w, 'Access')
      await w.tap('Incidents', { role: 'link' })
      await w.pick('What kind', 'Unauthorised success')
      await w.type('What happened', 'Somebody opened papers of a land without a reason.')
      await w.tap('Open the incident', { role: 'button' })
      await w.text('Somebody opened papers')
      await w.tap(/^(Open|Unauthorised success)/, { role: 'link' })
      await w.see('incident')
      await w.text('Somebody opened papers')
      await step(w, 'Mark as contained', reason(w, 'Actions taken', 'Access taken away for now.'))
      await w.text('Access taken away for now.')
      await step(w, 'Resolve', reason(w, 'Actions taken', 'Talked to the person, access given back.'))
      await w.text('Resolved')
      await w.text('access given back')
    },
  ],
}
