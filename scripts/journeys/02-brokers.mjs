/** Brokers and the support desk: joining, claims, leads, shares, deals, and a buyer request from call to visit. */
const CODE = '123456', WRONG = '000000'
/** A broker other than Sanjay opens the app: the same demo persona, signed in with their own account. */
const broker = (w, accountId, at = '/broker') => w.as('per-broker', at, accountId ? { signedInAccountId: accountId } : {})

/** A new person signs up, wants to sell and says they are a broker. */
const toWhoseLand = async (w, mobile, name) => {
  await w.go('/welcome')
  await w.tap('Start')
  await w.tap('English')
  await w.type('Mobile number', mobile)
  await w.tap('Send the code')
  await w.type('code', CODE)
  await w.tap('Check the code')
  await w.type('Your name', name)
  await w.tick(/terms/i)
  await w.tap('Create my account')
  await w.tap(/^sell/i)
}
const join = async (w, mobile, name, district) => {
  await toWhoseLand(w, mobile, name)
  await w.see('choose')
  await w.tap('I am a broker')
  await w.see('area')
  await w.type('Your name or the name of your office', name)
  await w.pick('Districts', district)
  await w.type('PIN codes', '752104')
  await w.tap('Continue')
  return (await w.rows('account')).find((a) => a.mobile === mobile).id
}

/** The identity check with the code; the person ends on their broker page again. */
const enterAadhaar = async (w, button) => {
  await w.tap(button)
  await w.type('12 digits', '2345 6789 0123')
  await w.tick(/I agree/)
  await w.tap('Send the code')
  await w.type('code', CODE)
  await w.tap('Check the code')
}
const aadhaar = async (w, button) => { await enterAadhaar(w, button); await w.tap('Go to my broker page') }
/** Broker Ops opens a profile from the list of brokers. */
const openProfile = async (w, name, persona = 'per-bops') => { await w.as(persona, '/admin/kyc/brokers'); await w.tap(name) }
/** A button that asks something first: the button in the question has the same words. */
const step = async (w, label, fill) => { await w.tap(label); await fill(); await w.tap(label) }
const refuse = (w) => step(w, 'Reject KYC', async () => { await w.pick('Reason', 'Name mismatch'); await w.type('Internal reason', 'The name on the paper is not the name of the profile') })
const addOffline = (w, mobile) => step(w, 'Add an offline broker', async () => {
  await w.type('Name of the broker', 'Kailash Barik')
  await w.type('Mobile number', mobile)
  await w.pick('District', 'Puri')
  await w.type('Why do you add this person?', 'Met him at the Pipili market, he works by phone')
})
/** From the own broker page over the work page to the form of a claim. */
const toClaimForm = async (w) => { await w.as('per-broker', '/broker'); await w.tap('My work'); await w.see('work'); await w.tap('Record a claim') }
const claimLand = async (w, plot, owner) => {
  await w.pick('What did you bring?', 'An owner and their land')
  await w.type('Plot number and village', plot)
  await w.type('Mobile of the owner', owner)
  await w.type('How did you meet them?', 'He asked me at the market to find a buyer')
  await w.tick(/This person agreed/)
  await w.tap('Record my claim')
}
/** Somebody of the broker team finds the dispute about a land in the list and opens it. */
const openDispute = async (w, land, persona) => { await w.as(persona, '/admin/brokers'); await w.tap('Open disputes'); await w.tap(land) }
/** Priya asks for a call about a land. */
const askCall = async (w, listing) => { await w.as('per-buyer', `/listings/${listing}`); await w.see('ask'); await step(w, 'Call me back', () => w.tick(/I consent/)) }
/** Support finds the newest request in the list of leads and opens it. */
const openRouting = async (w, name = 'Priya Mohanty') => { await w.as('per-support', '/admin/brokers'); await w.tap('Leads'); await w.tap(name) }
const JATNI = '2.5 acre farmland near Jatni highway'
/** WhatsApp is not really opened: the phone app opens it in the same tab. */
const toShare = async (w) => { await w.page.context().route(/wa\.me|whatsapp/, (r) => r.fulfill({ status: 204 })); await w.as('per-broker', '/broker'); await w.tap('Share land') }
const share = async (w, { land, name, mobile, words = '', by = 'WhatsApp' }) => {
  await w.pick('Which land?', land)
  await w.pick('Where do you share it?', by)
  await w.type('Who gets it?', name)
  await w.type('Their mobile', mobile)
  await w.type('Your own words', words)
  await w.tap('Share')
}
const lastShare = async (w) => (await w.rows('brokerShareEvent')).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0].id
/** Broker Ops opens the message that waits for a check. */
const checkMessage = async (w) => { await w.as('per-bops', '/admin/brokers/shares'); await w.tap(/^Message to check/, { role: 'button' }); await w.tap('Check the message') }
const refuseMessage = async (w) => { await checkMessage(w); await w.see('held'); await step(w, 'Reject message', () => w.type('Review note', 'Nobody can promise a profit or a clear title')); await w.as('per-broker', '/broker/share') }
const DEAL = 'Residential plot in Patia, 40 decimal'
const ask = async (w, words) => { await w.type('What are you looking for?', words); await w.tap('Find', { role: 'button' }) }
/** From the request queue over the follow-up list to one buyer. */
const toLead = async (w, name) => { await w.as('per-support', '/admin/buyer-requests'); await w.see('queue'); await w.tap('Follow up'); await w.tap(name) }
const wish = (w, district, most) => step(w, 'Write down what they want', async () => { await w.pick('District', district); await w.type('Budget up to', most); await w.pick('What for?', 'Farming'); await w.pick('When?', '3 months') })
const planCall = (w, note) => step(w, 'Plan a call', async () => { await w.type('What about?', note); await w.when('When?') })

export default {
  'broker-joins-and-gets-verified': [
    // Wrong code, right code, more information, refused, tried again, approved.
    async (w) => {
      const me = await join(w, '9876512301', 'Ganesh Rout', 'Puri')
      await w.see('limited')
      await w.text('Do the Aadhaar check to start')
      await w.tap('Do the Aadhaar check')
      await w.type('12 digits', '2345 6789 0123')
      await w.tick(/I agree/)
      await w.tap('Send the code')
      await w.type('code', WRONG)
      await w.tap('Check the code')
      await w.text('Nothing was saved')
      await w.tap('Try again')
      await w.tap('Do this later')
      await w.see('limited')
      await w.text('Do the Aadhaar check to start')
      await aadhaar(w, 'Do the Aadhaar check')
      await w.text('We are checking your profile')
      await openProfile(w, 'Ganesh Rout')
      await w.see('review')
      await step(w, 'Request more info', async () => { await w.pick('Reason', 'Details unclear'); await w.type('What is needed', 'Use the Aadhaar that belongs to this phone number') })
      await broker(w, me)
      await w.see('more')
      await w.text('Details unclear: Use the Aadhaar that belongs to this phone number')
      await aadhaar(w, 'Do the Aadhaar check again')
      await openProfile(w, 'Ganesh Rout')
      await w.see('review')
      await refuse(w)
      await broker(w, me)
      await w.see('rejected')
      await w.text('Reason: Name mismatch')
      await w.later(25)
      await aadhaar(w, 'Do the check again')
      await w.text('We are checking your profile')
      await openProfile(w, 'Ganesh Rout')
      await w.see('review')
      await step(w, 'Approve KYC', () => w.type('Internal reason', 'Name and number are the same as on the paper'))
      await broker(w, me)
      await w.see('approved')
      await w.noText('We are checking your profile')
      await w.tap('My work')
      await w.noText('Your broker profile is not open yet')
    },
    // The same name in the same district: held, and it is another person.
    async (w) => {
      const me = await join(w, '9876512302', 'Sanjay Behera', 'Khordha')
      await w.see('held')
      await w.text('We are checking your profile')
      await step(w, 'Answer our question', () => w.type('Your answer', 'I am a new broker in Jatni, not the man from Patia'))
      await w.text('Sent to our broker team')
      await openProfile(w, /Sanjay Behera.*|Sanjay Behera/)
      await w.see('dupdecide')
      await step(w, 'Give more time', async () => { await w.type('Why more time is needed', 'We call both men tomorrow morning'); await w.when('Decision due') })
      await step(w, 'Confirm different person', () => w.type('Internal reason', 'Two different phones and two different faces'))
      await broker(w, me)
      await w.see('limited')
      await w.text('Do the Aadhaar check to start')
    },
    // The same person: refused, and the broker leaves it there.
    async (w) => {
      const me = await join(w, '9876512303', 'Sanjay Behera', 'Khordha')
      await w.see('held')
      await openProfile(w, /Sanjay Behera/)
      await w.see('dupdecide')
      await step(w, 'Reject duplicate', () => w.type('Internal reason', 'The same man opened a second profile'))
      await broker(w, me)
      await w.see('rejected')
      await w.text('Reason: Duplicate profile')
      await w.tap('My work')
      await w.text('No buyers now')
      await w.tap('Back')
      await w.see('stopped')
      await w.text('Your broker profile is closed')
    },
    // The same person: joined with the profile that was there before.
    async (w) => {
      const me = await join(w, '9876512304', 'Sanjay Behera', 'Khordha')
      await w.see('held')
      await openProfile(w, /Sanjay Behera/)
      await w.see('dupdecide')
      await step(w, 'Merge into the other profile', async () => { await w.pick('Merged into', 'Sanjay Behera'); await w.type('Internal reason', 'The same man with a second phone number') })
      await w.text('ID not approved')
      await broker(w, me)
      await w.see('merged')
      await w.noText('Do the check again')
      await w.text('We put both together')
    },
    // Refused three times: only an Admin can open it again.
    async (w) => {
      const me = await join(w, '9876512305', 'Hari Sethy', 'Puri')
      await aadhaar(w, 'Do the Aadhaar check')
      for (let n = 1; n <= 3; n++) {
        await openProfile(w, 'Hari Sethy')
        await refuse(w)
        await broker(w, me)
        await w.text('Your broker profile is closed')
        if (n === 3) break
        await w.later(25)
        await aadhaar(w, 'Do the check again')
      }
      await w.noText('Do the check again')
      await openProfile(w, 'Hari Sethy', 'per-admin')
      await w.tap('Allow another attempt')
      await broker(w, me)
      await aadhaar(w, 'Do the Aadhaar check')
      await w.text('We are checking your profile')
    },
    // Refused, and back at once: the person hears that the next try opens after 24 hours.
    async (w) => {
      const me = await join(w, '9876512306', 'Mina Sethy', 'Puri')
      await w.see('limited')
      await aadhaar(w, 'Do the Aadhaar check')
      await openProfile(w, 'Mina Sethy')
      await w.see('review')
      await refuse(w)
      await broker(w, me)
      await w.see('rejected')
      if (/button: Do the check again/.test(await w.list())) throw new Error('the check can be done again before 24 hours')
      await w.text('It opens 24 hours after the decision')
    },
  ],
  'admin-adds-offline-broker': [
    // Added by hand, invited, confirmed with the code on the own phone.
    async (w) => {
      await w.as('per-admin', '/admin/kyc/brokers')
      await w.see('add')
      await addOffline(w, '9876512310')
      await w.text('The broker got an invitation to confirm')
      const invite = (await w.rows('invite')).find((i) => i.mobile === '9876512310').id
      await w.as('per-guest', `/invite/${invite}`)
      await w.see('invite')
      await w.text('Kailash Barik, do you want to join BhoomiPe?')
      await w.tap('Yes, send me the code')
      await w.tap('Send the code')
      await w.type('code', CODE)
      await w.tap('Check the code')
      await w.tick(/terms/i)
      await w.tap('Create my account')
      await w.tap(/^sell/i)
      await w.tap('I am a broker')
      await w.type('Your name or the name of your office', 'Kailash Barik')
      await w.pick('Districts', 'Puri')
      await w.tap('Continue')
      await w.see('active')
      await w.tap('Do the Aadhaar check')
      await w.text('What is your Aadhaar number?')
      if ((await w.rows('broker')).filter((b) => b.mobileNumber === '9876512310').length !== 1) throw new Error('the prepared profile and the person are not one broker')
    },
    // The same link, and not now.
    async (w) => {
      await w.as('per-admin', '/admin/kyc/brokers')
      await w.see('add')
      await addOffline(w, '9876512311')
      await w.text('The broker got an invitation to confirm')
      const invite = (await w.rows('invite')).find((i) => i.mobile === '9876512311').id
      await w.as('per-guest', `/invite/${invite}`)
      await w.see('invite')
      await w.tap('Not now')
      await w.see('notnow')
    },
    // The number belongs to a broker already.
    async (w) => {
      await w.as('per-admin', '/admin/kyc/brokers')
      await w.see('add')
      await addOffline(w, '9853001122')
      await w.see('exists')
      await w.text('A broker profile already uses this mobile number')
    },
  ],
  'broker-claim-and-dispute': [
    // A land source: recorded, recognised, and the deal that comes from it.
    async (w) => {
      await toClaimForm(w)
      await w.see('record')
      await claimLand(w, 'Khata 900, Plot 11, Jatni', '9437100001')
      await w.see('recorded')
      await w.text('Recorded on')
      await w.tap('See the claim')
      await w.see('status')
      await w.text('Under Review')
      await w.as('per-bops', '/admin/brokers/claims')
      await w.tap('Khata 900, Plot 11, Jatni')
      await w.see('decide')
      await step(w, 'Mark valid', () => w.type('Admin reason', 'The owner told us the same on the phone'))
      await w.as('per-broker', '/broker/claims')
      await w.see('outcome')
      await w.text('Recognised')
      await w.tap('Khata 900, Plot 11, Jatni')
      await w.tap('Back')
      await w.see('done')
    },
    // The own claim a second time is refused.
    async (w) => {
      await toClaimForm(w)
      await w.see('record')
      await claimLand(w, 'Khata 330', '9437012345')
      await w.see('refused')
      await w.text('You have already claimed this')
    },
    // The 11th claim of a day is refused.
    async (w) => {
      await toClaimForm(w)
      for (let n = 1; n <= 10; n++) { await claimLand(w, `Khata 500, Plot ${n}`, `94371002${String(n).padStart(2, '0')}`); await w.tap('Record another one') }
      await claimLand(w, 'Khata 500, Plot 11', '9437100211')
      await w.text('You can record up to 10 claims a day')
    },
    // Two brokers claim the same land: more proof, a decision, two appeals, the last word.
    async (w) => {
      await toClaimForm(w)
      await w.see('record')
      await claimLand(w, 'Sy. No. 301/1', '9437100002')
      await w.see('recorded')
      await w.tap('See the claim')
      await w.see('status')
      await w.text('Duplicate Check in Progress')
      await openDispute(w, '16 guntha farmland, Hullahalli', 'per-bops')
      await w.see('dispute')
      await w.tap('Need more info')
      await step(w, 'Reject dispute', async () => { await w.pick('Decision reason category', 'Insufficient evidence'); await w.type('Decision reason', 'Nobody could show that the owner asked them to sell') })
      await w.as('per-broker', '/broker/claims')
      await w.see('outcome')
      await w.text('Not Recognised')
      await w.tap('Sy. No. 301/1')
      await step(w, 'I do not agree', () => w.type('What should we look at again?', 'The owner can confirm on the phone that he asked me first'))
      await w.text('Appeal sent')
      await openDispute(w, '16 guntha farmland, Hullahalli', 'per-leadership')
      await w.see('appeal')
      await w.text('The owner can confirm on the phone')
      await w.tap('Keep the decision')
      await w.as('per-broker', '/broker/claims')
      await w.see('done')
      await w.text('Not Recognised')
      // A second time it is opened again and decided for this broker.
      await w.tap('Sy. No. 301/1')
      await step(w, 'I do not agree', () => w.type('What should we look at again?', 'Here is the number of the owner, please call him this week'))
      await w.text('Appeal sent')
      await openDispute(w, '16 guntha farmland, Hullahalli', 'per-leadership')
      await w.tap('Reopen for a new decision')
      await openDispute(w, '16 guntha farmland, Hullahalli', 'per-bops')
      await step(w, 'Reject dispute', async () => { await w.pick('Decision reason category', 'Insufficient evidence'); await w.type('Decision reason', 'The owner did not confirm it when we called him') })
      await w.as('per-broker', '/broker/claims')
      await w.tap('Sy. No. 301/1')
      await step(w, 'I do not agree', () => w.type('What should we look at again?', 'I want to ask for the third time about this land'))
      await w.text('already been appealed twice')
    },
    // Broker Ops cannot decide it: Leadership does, and the winner gets the deal.
    async (w) => {
      await openDispute(w, 'Plot near Jatni railway station', 'per-bops')
      await w.tap('Escalate to Leadership')
      await openDispute(w, 'Plot near Jatni railway station', 'per-leadership')
      await step(w, 'Resolve (record decision)', async () => { await w.pick('Outcome', 'Winner'); await w.pick('Winning claim', 'Khata 330'); await w.pick('Decision reason category', 'First submitted'); await w.type('Decision reason', 'Recorded half an hour before the other one') })
      await w.as('per-broker', '/broker/claims')
      await w.text('Khata 330')
      await w.noText('Dispute Pending')
    },
    // A claim that Broker Ops refused without a dispute can be appealed too.
    async (w) => {
      await toClaimForm(w)
      await claimLand(w, 'Khata 901, Plot 12, Jatni', '9437100003')
      await w.as('per-bops', '/admin/brokers/claims')
      await w.tap('Khata 901, Plot 12, Jatni')
      await step(w, 'Reject claim', () => w.type('Admin reason', 'The owner does not know this broker'))
      await w.as('per-broker', '/broker/claims')
      await w.tap('Khata 901, Plot 12, Jatni')
      await w.text('Not Recognised')
      await step(w, 'I do not agree', () => w.type('What should we look at again?', 'The owner knows me by another name, please call him again'))
      await w.text('Appeal sent')
    },
  ],
  'lead-to-area-broker': [
    // The broker of the area answers in time.
    async (w) => {
      await askCall(w, 'lst-020')
      await w.as('per-broker', '/broker/leads')
      await w.see('leads')
      await w.text('Priya Mohanty')
      await w.tap('Priya Mohanty')
      await w.see('detail')
      await w.text('9861023456')
      await w.tap('I called the buyer')
      await w.see('contact')
      await w.text('Noted. Good luck with the call')
      await w.tap('Back')
      await w.tap('Priya Mohanty')
      await w.text('You called this buyer')
    },
    // Nobody answers: the next broker, then one whom support chooses.
    async (w) => {
      await askCall(w, 'lst-002')
      await w.as('per-broker', '/broker/leads')
      await w.see('leads')
      await w.tap('Priya Mohanty')
      await w.see('detail')
      await w.later(30)
      await openRouting(w)
      await w.see('miss')
      await w.text('Missed')
      await w.tap('Give it to the next broker')
      await w.text('Moved to the next broker')
      await w.text('Manoj Sethi')
      await step(w, 'Give it to a broker I choose', async () => { await w.pick('Which broker?', 'Ravi Kumar Naidu'); await w.type('Why?', 'The buyer speaks Telugu and asked for him') })
      await broker(w, 'acc-015', '/broker/leads')
      await w.see('leads')
      await w.text('Priya Mohanty')
    },
    // Only one broker works there: support follows up.
    async (w) => {
      await askCall(w, 'lst-014')
      await broker(w, 'acc-015', '/broker/leads')
      await w.see('leads')
      await w.tap('Priya Mohanty')
      await w.see('detail')
      await w.later(30)
      await openRouting(w)
      await w.see('miss')
      await w.tap('Give it to the next broker')
      await w.see('stays')
      await w.noText('Moved to the next broker')
      await w.text('There is no other broker in this area')
    },
    // No verified broker in the area; the one who is not verified yet gets nothing.
    async (w) => {
      await askCall(w, 'lst-022')
      await openRouting(w)
      await w.see('nobroker')
      await w.text('No verified broker covers this area')
      await broker(w, 'acc-006', '/broker/leads')
      await w.text('No buyers now')
    },
    // Support sees in the list which brokers let the time pass.
    async (w) => {
      await w.as('per-support', '/admin/brokers')
      await w.tap('Leads')
      await w.tap(/^Time is over/, { role: 'button' })
      await w.text('Ananya Iyer')
    },
    // The broker sees why the buyer came to them and how long they have.
    async (w) => {
      await askCall(w, 'lst-020')
      await w.as('per-broker', '/broker/leads')
      await w.tap('Priya Mohanty')
      await w.text('Why you got this buyer')
      await w.text(/respond by|call (them )?before|time left|\d+ (hours?|minutes?) left/i)
    },
  ],
  'share-a-plot': [
    // Shared once, opened, seen on the full page; the second time the same contact gives a warning; then the land is paused.
    async (w) => {
      await toShare(w)
      await w.see('pick')
      await share(w, { land: JATNI, name: 'Anil Rath', mobile: '9437200001', words: 'Good road, near the school' })
      await w.text('Shared and counted for you')
      await w.as('per-guest', `/s/${await lastShare(w)}`)
      await w.see('open')
      await w.text('Good road, near the school')
      await w.noText('Ramesh Sahoo')
      await w.tap('Open the full page')
      await w.see('live')
      await w.text(JATNI)
      await w.text('Interested in this land?')
      await toShare(w)
      await w.see('pick')
      await share(w, { land: JATNI, name: 'Anil Rath', mobile: '9437200001' })
      await w.see('warn')
      await w.text(/You sent this land to them on .* They opened it/)
      await w.tick('Send it again')
      await w.tap('Share')
      await w.text('Shared and counted for you')
      await w.as('per-guest', `/s/${await lastShare(w)}`)
      await w.see('open')
    },
    // The person who opens the link reads which land it is.
    async (w) => {
      await toShare(w)
      await w.see('pick')
      await share(w, { land: JATNI, name: 'Anil Rath', mobile: '9437200001' })
      await w.text('Shared and counted for you')
      await w.as('per-guest', `/s/${await lastShare(w)}`)
      await w.see('open')
      await w.text(JATNI)
    },
    // The owner pauses the land after it was shared: the link says so.
    async (w) => {
      await toShare(w)
      await w.see('pick')
      await share(w, { land: JATNI, name: 'Anil Rath', mobile: '9437200001' })
      await w.text('Shared and counted for you')
      const link = `/s/${await lastShare(w)}`
      await w.as('per-seller', '/seller/listings')
      await w.tap(JATNI)
      await w.tap('Pause listing')
      await w.text('Paused')
      await w.as('per-guest', link)
      await w.see('open')
      await w.noText('42,00,000')
      await w.tap('See if it is still for sale')
      await w.see('gone')
    },
    // The warning is enough: the broker leaves it, and nothing goes out.
    async (w) => {
      await toShare(w)
      await w.see('pick')
      await share(w, { land: JATNI, name: 'Amit Agarwal', mobile: '9938056789' })
      await w.see('warn')
      await w.text('You sent this land to them on')
      const sent = (await w.rows('brokerShareEvent')).length
      await w.tap('Back')
      await w.tap('Share land')
      await w.see('cancel')
      if ((await w.rows('brokerShareEvent')).length !== sent) throw new Error('something was sent')
    },
    // Words with a promise wait for a person, who allows them.
    async (w) => {
      await toShare(w)
      await w.see('pick')
      await share(w, { land: JATNI, name: 'Anil Rath', mobile: '9437200002', words: 'Clear title, come and see it' })
      await w.text('Your words wait for a check')
      await checkMessage(w)
      await w.see('held')
      await w.text('Clear title, come and see it')
      await w.tap('Approve message')
      await w.as('per-broker', '/broker/share')
      await w.see('pick')
      await w.tap('Send it now')
      await w.text('Shared and counted for you')
    },
    // Not allowed: the broker reads why and writes it in another way.
    async (w) => {
      await toShare(w)
      await w.see('pick')
      await share(w, { land: JATNI, name: 'Anil Rath', mobile: '9437200003', words: 'Clear title, guaranteed profit' })
      await refuseMessage(w)
      await w.see('no')
      await share(w, { land: JATNI, name: 'Anil Rath', mobile: '9437200004', words: 'Near the school, good road' })
      await w.see('pick')
      await w.text('Shared and counted for you')
    },
    // Not allowed: the broker leaves it there.
    async (w) => {
      await toShare(w)
      await w.see('pick')
      await share(w, { land: JATNI, name: 'Anil Rath', mobile: '9437200003', words: 'Clear title, guaranteed profit' })
      await refuseMessage(w)
      await w.see('no')
      await w.tap('Back')
      await w.tap('Share land')
      await w.see('cancel')
      await w.noText('Send it now')
    },
    // The broker reads on the page where they share why the words were not allowed.
    async (w) => {
      await toShare(w)
      await w.see('pick')
      await share(w, { land: JATNI, name: 'Anil Rath', mobile: '9437200003', words: 'Clear title, guaranteed profit' })
      await refuseMessage(w)
      await w.text('Nobody can promise a profit')
    },
    // The person who got the link reports the message, and Broker Ops checks it.
    async (w) => {
      await toShare(w)
      await w.see('pick')
      await share(w, { land: JATNI, name: 'Anil Rath', mobile: '9437200005', words: 'Pay me today and it is yours' })
      await w.text('Shared and counted for you')
      await w.as('per-guest', `/s/${await lastShare(w)}`)
      await w.see('open')
      await w.page.mouse.wheel(0, 3000) // the button lies under the bottom bar until the person scrolls
      await step(w, /^Report/, async () => { await w.pick('What is wrong?'); await w.type('Tell us more', 'He asks for money before I saw the land') })
      await w.text('Thank you')
      await checkMessage(w)
      await w.see('report')
      await w.text('Pay me today and it is yours')
      await w.tap('Approve message')
    },
    // By link and by SMS as well as by WhatsApp; the card shows the land that was picked.
    async (w) => {
      await toShare(w)
      await share(w, { land: JATNI, name: 'Anil Rath', mobile: '9437200006', by: 'Link' })
      await w.text('Shared and counted for you')
    },
    async (w) => {
      await toShare(w)
      await share(w, { land: JATNI, name: 'Anil Rath', mobile: '9437200006', by: 'SMS' })
      await w.text('Shared and counted for you')
    },
    async (w) => {
      await toShare(w)
      await w.noText('Karamadai, ')
      await w.pick('Which land?', '15 cent residential plot, Karamadai')
      await w.text('Karamadai, ')
    },
  ],
  'deal-and-commission': [
    // A rule is written and switched on; the deal moves; Finance pays; the broker sees it.
    async (w) => {
      await w.as('per-admin', '/admin/brokers')
      await w.tap('Commission rules')
      await w.tap('Add a rule')
      await w.see('rule')
      await w.type('Rule name', 'Puri fixed amount')
      await w.pick('Scope', 'State')
      await w.type('State or region', 'Odisha')
      await w.type('Percent of the agreed price', '0')
      await w.type('Never more than, or the fixed amount', '25000')
      await w.date('Valid from', '2026-12-20')
      await w.tap('Save as a draft')
      await w.text('A fixed ₹25')
      await w.as('per-legal', '/admin/brokers/commission-rules')
      await w.tap('Puri fixed amount')
      await w.tap('I have read the terms and they are fine')
      await w.text('fine: done')
      await w.as('per-finance', '/admin/brokers/commission-rules')
      await w.tap('Puri fixed amount')
      await w.tap('Activate rule')
      await w.text('Activate rule: done')
      await w.as('per-broker', '/broker/deals')
      await w.see('list')
      await w.tap(DEAL)
      await w.see('deal')
      await w.text('Negotiation')
      await w.noText('Buyer 10% below ask')
      await w.as('per-bops', '/admin/brokers/deals')
      await w.tap(DEAL)
      await w.see('move')
      await step(w, 'Booking confirmed', () => w.type('Internal notes', 'The buyer paid the token to the owner'))
      await w.as('per-broker', '/broker/deals')
      await w.see('list')
      await w.text('Booking')
      await w.tap(DEAL)
      await w.see('deal')
      await w.text('Booking')
      await w.as('per-finance', '/admin/brokers')
      await w.tap('Payouts')
      await w.tap(DEAL)
      await w.see('pay')
      await w.tap('Start Finance review')
      await step(w, 'Hold (disputed claim)', () => w.type('Finance note', 'We wait for the sale deed of the owner'))
      await w.tap('Release hold')
      await step(w, 'Approve payout', async () => { await w.pick('Rule', 'Puri fixed amount'); await w.type('Payout amount', '25000') })
      await step(w, 'Mark paid (manual transfer)', () => w.type('Payment reference', 'UTR2026122000'))
      await w.text('25,000')
      await w.as('per-broker', '/broker/deals')
      await w.tap(DEAL)
      await w.tap('See my commission')
      await w.see('mine')
      await w.text('Paid')
      // The deal says the same as the commission page.
      await w.tap('Back')
      await w.noText('Not set yet')
    },
    // A deal goes to another broker, and both are told. Somebody without deals sees an empty page.
    async (w) => {
      await w.as('per-admin', '/admin/brokers/deals')
      await w.tap(DEAL)
      await step(w, 'Reassign to another broker', async () => { await w.pick('Broker', 'Ravi Kumar Naidu'); await w.type('Internal notes', 'The buyer now works with Ravi') })
      await w.as('per-broker', '/notifications')
      await w.text('A deal was moved to another broker')
      await broker(w, 'acc-015', '/notifications')
      await w.text('A deal was assigned to you')
      await broker(w, 'acc-015', '/broker/deals')
      await w.text(DEAL)
      await broker(w, 'acc-006', '/broker/deals')
      await w.text('No deals yet')
    },
    // The broker is told when the deal moves.
    async (w) => {
      await w.as('per-bops', '/admin/brokers/deals')
      await w.tap(DEAL)
      await step(w, 'Booking confirmed', () => w.type('Internal notes', 'The buyer paid the token to the owner'))
      await w.as('per-broker', '/notifications')
      await w.text(/deal/i)
    },
    // Legal reads the terms of a new rule.
    async (w) => {
      await w.as('per-legal', '/admin/brokers/commission-rules')
      await w.text('All-India fallback')
    },
  ],
  'support-finds-and-checks': [
    // Plain words, the filters that were understood, a record, and the wish of a buyer.
    async (w) => {
      await w.as('per-support', '/staff')
      await w.tap('Find anything')
      await w.see('find')
      await ask(w, 'Buyer requests in Puri')
      await w.see('results')
      await w.text('Buyer requests ·')
      await w.tap('Suresh Pattnaik')
      await w.text('Can I visit on a Sunday?')
      await w.tap('Back')
      await w.tap('Save the wish of a buyer')
      await w.see('prep')
      await w.pick('Which buyer?', 'Suresh Pattnaik')
      await w.pick('District', 'Puri')
      await w.type('Budget up to', '2000000')
      await w.pick('What for?', 'Agricultural')
      await w.pick('When?', 'Six months')
      await w.tap('This is right, save it')
      await w.text('20,00,000')
      await step(w, 'Change details', () => w.type('Budget max', '2200000'))
      await w.text('22,00,000')
      await w.tap('Suresh Pattnaik')
      await w.see('saved')
      await w.text('Suresh Pattnaik')
    },
    // Nobody understands it; a filter is taken away; then the person stops.
    async (w) => {
      await w.as('per-support', '/staff')
      await w.tap('Find anything')
      await w.see('find')
      await ask(w, 'qwxz')
      await w.see('unclear')
      await w.text('We did not understand that')
      await ask(w, 'Farm land in Khordha under 50 lakh')
      await w.see('find')
      await w.tap('Remove Khordha')
      await w.see('results')
      await w.text('1 acre mango orchard, Pipili')
      await w.tap('Save the wish of a buyer')
      await w.see('prep')
      await w.tap('Back')
      await w.see('giveup')
    },
    async (w) => {
      await w.as('per-support', '/staff')
      await w.tap('Find anything')
      await w.see('find')
      await ask(w, 'qwxz')
      await w.see('unclear')
      await w.tap('Back')
      await w.tap('Find anything')
      await w.see('giveup')
      await w.noText('found')
    },
    // A correction is kept with the name of the person who made it.
    async (w) => {
      await w.as('per-support', '/admin/crm/requirements')
      await w.tap('Amit Agarwal')
      await step(w, 'Change details', () => w.type('Budget max', '9200000'))
      await w.text('92,00,000')
      await w.text('Rohit Swain')
    },
    // What was understood is filled in already.
    async (w) => {
      await w.as('per-support', '/admin/find')
      await ask(w, 'Farm land in Khordha under 50 lakh')
      await w.tap('Save the wish of a buyer')
      await w.pick('Which buyer?', 'Suresh Pattnaik')
      await w.tap('This is right, save it')
      await w.noText('District is needed')
    },
  ],
  'support-qualifies-a-lead': [
    // A phone call becomes a request, a wish, a match, and a visit.
    async (w) => {
      await w.as('per-support', '/admin/buyer-requests')
      await w.see('queue')
      await w.tap('Add a call or message')
      await w.see('add')
      await w.type('Name of the buyer', 'Bimal Kar')
      await w.type('Mobile number', '9437300001')
      await w.pick('What do they want?', 'A call')
      await w.pick('Which land?', '28 decimal farmhouse land, Jatni')
      await w.pick('How did it come?', 'WhatsApp')
      await w.type('What did they say?', 'He looks for land near Jatni')
      await w.type('Note for the team', 'Speaks only Odia')
      await w.tap('Save the request')
      await w.text('Speaks only Odia')
      await w.text('He looks for land near Jatni')
      await w.tap('Back')
      await w.tap('Back')
      await w.tap('Follow up')
      await w.tap('Bimal Kar')
      await w.see('lead')
      await wish(w, 'Khordha', '5000000')
      await w.see('req')
      await w.text('50,00,000')
      await step(w, 'Change details', async () => { await w.pick('Decision maker', 'Family involved'); await w.pick('Financing needed', 'Yes') })
      await w.text('Family involved')
      await w.tap('Find land that fits')
      await w.see('match')
      await w.text('the district asked for')
      await w.tap('Mark as a match')
      await w.text('Marked as a match')
      await w.tap('Follow up')
      await w.tap('Bimal Kar')
      await w.see('intent')
      await w.text('2.5 acre farmland near Jatni highway')
      await step(w, 'Change how serious the buyer is', async () => { await w.pick('Intent level', 'Serious'); await w.type('Why the intent changed', 'He wants to see it this week') })
      await w.tap('Route to site visit')
      await w.text('Route to site visit: done')
      await w.tap('Back')
      await w.tap('Requests')
      await w.tap('Bimal Kar')
      await w.tap('28 decimal farmhouse land, Jatni', { nth: 1 })
      await w.see('visit')
    },
    // No answer twice, then closed.
    async (w) => {
      await toLead(w, 'Suresh Pattnaik')
      await w.see('lead')
      await planCall(w, 'He did not answer, try again')
      await w.see('unreach')
      await w.text('He did not answer, try again')
      await w.tap('Back')
      await w.later(24 * 6)
      await w.as('per-support', '/admin/buyer-requests')
      await w.tap('Follow up')
      await w.tap(/^Call is late/, { role: 'button' })
      await w.tap(/^Suresh Pattnaik/)
      await w.see('lead')
      await planCall(w, 'Second try, no answer')
      await w.see('unreach')
      await w.tap('Close lead')
      await w.see('stop')
      await w.text('Closed')
    },
    // An abusive caller is blocked and cannot go to a broker.
    async (w) => {
      await toLead(w, 'Unknown caller')
      await w.see('lead')
      await step(w, 'Block this lead', () => w.type('Why blocked', 'Calls twenty times a day and shouts'))
      await w.see('spam')
      await w.text('Blocked')
      await w.text('Calls twenty times a day and shouts')
      await w.noText('Route again')
    },
    // Nothing fits: the buyer hears it and gets a date.
    async (w) => {
      await toLead(w, 'Suresh Pattnaik')
      await w.see('lead')
      await wish(w, 'Tumakuru', '100000')
      await w.see('req')
      await w.tap('Find land that fits')
      await w.see('match')
      await w.tap('Matches')
      await w.see('none')
      await w.text('No live land fits this wish now')
      await w.tap('Follow up')
      await w.tap('Suresh Pattnaik')
      await w.see('lead')
      await planCall(w, 'Told him that nothing fits yet')
      await w.text('Told him that nothing fits yet')
    },
    // Land fits, but the buyer is not ready.
    async (w) => {
      await toLead(w, 'Suresh Pattnaik')
      await w.see('lead')
      await wish(w, 'Puri', '2000000')
      await w.see('req')
      await w.tap('Find land that fits')
      await w.see('match')
      await w.tap('Mark as a match')
      await w.tap('Follow up')
      await w.tap('Suresh Pattnaik')
      await w.see('intent')
      await w.tap('Change how serious the buyer is')
      await w.pick('Intent level', 'Casual')
      await w.tap('Change how serious the buyer is')
      await w.text('Why the intent changed is needed')
      await w.type('Why the intent changed', 'He wants to wait until the harvest')
      await w.tap('Change how serious the buyer is')
      await w.text('He wants to wait until the harvest')
      await planCall(w, 'Ask again after the harvest')
      await w.see('nurture')
      await w.text('Ask again after the harvest')
    },
  ],
}
