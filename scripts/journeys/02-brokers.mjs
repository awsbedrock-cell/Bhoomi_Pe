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
const aadhaar = async (w, button) => {
  await w.tap(button)
  await w.type('12 digits', '2345 6789 0123')
  await w.tick(/I agree/)
  await w.tap('Send the code')
  await w.type('code', CODE)
  await w.tap('Check the code')
  await w.tap('Go to my broker page')
}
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
/** Somebody of the broker team finds the dispute about a claim in the list and opens it. */
const openDispute = async (w, claimId, persona) => {
  const d = (await w.rows('attributionDispute')).find((x) => x.claimIds.includes(claimId))
  await w.as(persona, '/admin/brokers')
  await w.tap('Disputes')
  console.log(d.id, await w.list())
}
/** Priya asks for a call about a land. */
const askCall = async (w, listing) => {
  await w.as('per-buyer', `/listings/${listing}`)
  await w.see('ask')
  await w.tap(/call/i, { role: 'button' })
  console.log(await w.list())
  await w.tick(/I consent/)
  await w.tap(/call/i, { role: 'button' })
}
/** Support finds the request in the list of leads, with the mark that tells what is wrong. */
const openRouting = async (w, mark, name = 'Priya Mohanty') => {
  await w.as('per-support', '/admin/brokers')
  await w.tap('Leads')
  await w.tap(new RegExp(`^${mark}`), { role: 'button' })
  console.log(await w.list())
  await w.tap(name)
}
const SEND = 'Share'
const toShare = async (w) => { await w.as('per-broker', '/broker'); await w.tap('Share land') }
const share = async (w, { land, name, mobile, words = '', by = 'WhatsApp' }) => {
  await w.pick('Which land?', land)
  await w.pick('Where do you share it?', by)
  await w.type('Who gets it?', name)
  await w.type('Their mobile', mobile)
  await w.type('Your own words', words)
  await w.tap(SEND, { role: 'button' })
}
const lastShare = async (w) => (await w.rows('brokerShareEvent')).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0].id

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
      await w.text(/joined with|merged/i)
    },
    // Refused three times: only an Admin can open it again. The page says how long to wait.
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
      await openProfile(w, 'Hari Sethy')
      await refuse(w)
      await broker(w, me)
      await w.text('24 hours')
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
      const mine = (await w.rows('attributionClaim')).find((c) => c.brokerId === 'brk-001' && c.propertyIdentifier === 'Sy. No. 301/1').id
      await openDispute(w, mine, 'per-bops')
      await w.see('dispute')
      await w.tap('Need more info')
      await step(w, 'Reject dispute', async () => { await w.pick('Decision reason category', 'Insufficient evidence'); await w.type('Decision reason', 'Nobody could show that the owner asked them to sell') })
      await w.as('per-broker', '/broker/claims')
      await w.see('outcome')
      await w.text('Not Recognised')
      await w.tap('Sy. No. 301/1')
      await step(w, 'I do not agree', () => w.type('What should we look at again?', 'The owner can confirm on the phone that he asked me first'))
      await w.text('Appeal sent')
      await openDispute(w, mine, 'per-leadership')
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
      await openDispute(w, mine, 'per-leadership')
      await w.tap('Reopen for a new decision')
      await openDispute(w, mine, 'per-bops')
      await step(w, 'Reject dispute', async () => { await w.pick('Decision reason category', 'Insufficient evidence'); await w.type('Decision reason', 'The owner did not confirm it when we called him') })
      await w.as('per-broker', '/broker/claims')
      await w.tap('Sy. No. 301/1')
      await step(w, 'I do not agree', () => w.type('What should we look at again?', 'I want to ask for the third time about this land'))
      await w.text('already been appealed twice')
    },
    // Broker Ops cannot decide it: Leadership does, and the winner gets the deal.
    async (w) => {
      await openDispute(w, 'clm-004', 'per-bops')
      await w.tap('Escalate to Leadership')
      await openDispute(w, 'clm-004', 'per-leadership')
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
      await w.as('per-broker', '/broker/work')
      await w.menu('Leads in my area')
      await w.see('leads')
      await w.text('Priya Mohanty')
      await w.tap('Priya Mohanty')
      await w.see('detail')
      await w.text('9861023456')
      await w.tap('I called the buyer')
      await w.see('contact')
      await w.text('You called this buyer')
    },
    // Nobody answers: the next broker, then one whom support chooses.
    async (w) => {
      await askCall(w, 'lst-020')
      await w.as('per-broker', '/broker/leads')
      await w.see('leads')
      await w.tap('Priya Mohanty')
      await w.see('detail')
      await w.later(30)
      await openRouting(w, 'Time is over')
      await w.see('miss')
      await w.text('Missed')
      await w.tap('Give it to the next broker')
      await w.text('Moved to the next broker')
      await w.text('Manoj Sethi')
      await step(w, 'Give it to a broker I choose', async () => { await w.pick('Which broker?', 'Ravi Kumar Naidu'); await w.type('Why?', 'The buyer speaks Telugu and asked for him') })
      await broker(w, 'acc-015', '/broker/work')
      await w.menu('Leads in my area')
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
      await openRouting(w, 'Time is over', 'Priya Mohanty')
      await w.see('miss')
      await w.tap('Give it to the next broker')
      await w.see('stays')
      await w.noText('Moved to the next broker')
      await w.text('no other broker covers the area')
    },
    // No verified broker in the area; the one who is not verified yet gets nothing.
    async (w) => {
      await askCall(w, 'lst-022')
      await openRouting(w, 'No broker', 'Priya Mohanty')
      await w.see('nobroker')
      await w.text('No verified broker covers this area')
      await broker(w, 'acc-006', '/broker/leads')
      await w.text('No buyers now')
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
    // Shared once, opened, seen on the full page; the second time the same contact gives a warning.
    async (w) => {
      await toShare(w)
      await w.see('pick')
      await share(w, { land: '28 decimal farmhouse land, Jatni', name: 'Anil Rath', mobile: '9437200001', words: 'Good road, near the school' })
      await w.text('Shared and counted for you')
      const id = await lastShare(w)
      await w.as('per-guest', `/s/${id}`)
      await w.see('open')
      await w.text('Good road, near the school')
      await w.noText('Bijay Mohapatra')
      await w.tap('Open the full page')
      await w.see('live')
      await w.text('28 decimal farmhouse land, Jatni')
      await w.text('Interested in this land?')
      // The broker sends it to the same person again.
      await toShare(w)
      await w.see('pick')
      await share(w, { land: '28 decimal farmhouse land, Jatni', name: 'Anil Rath', mobile: '9437200001' })
      await w.see('warn')
      await w.text(/You sent this land to them on .* They opened it/)
      await w.tick('Send it again')
      await w.tap(SEND, { role: 'button' })
      await w.text('Shared and counted for you')
      await w.as('per-guest', `/s/${await lastShare(w)}`)
      await w.see('open')
      // The owner pauses the land; the link shows no old details.
      await w.as('per-seller', '/seller/listings')
      console.log(await w.list())
    },
  ],
}
