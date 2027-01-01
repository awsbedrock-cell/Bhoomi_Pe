/** Signing up, signing in, the account, becoming a seller and looking after one's own land. Words are the words on the screen. */
const CODE = '123456', WRONG = '000000'
const check = async (w, code = CODE) => { await w.type('code', code); await w.tap('Check the code') }
/** From the first screen to the phone number. */
const toPhone = async (w) => { await w.go('/welcome'); await w.see('splash'); await w.tap('Start'); await w.see('language'); await w.tap('English'); await w.see('phone') }
const sendCode = async (w, mobile) => { await w.type('Mobile number', mobile); await w.tap('Send the code'); await w.see('otp'); await w.text(`+91 ${mobile}`) }
const signUp = async (w, mobile) => { await toPhone(w); await sendCode(w, mobile); await check(w); await w.see('name') }
const giveName = async (w, name) => { await w.type('Your name', name); await w.tick(/I am 18/); await w.tap('Create my account') }
/** An account that exists signs in: the code is asked on the next page. */
const sendAgain = async (w, mobile) => { await w.type('Mobile number', mobile); await w.tap('Send the code'); await check(w) }
const signIn = async (w, mobile) => { await w.go('/login'); await w.see('login'); await w.tap('Sign in with my phone'); await sendCode(w, mobile); await check(w) }
const lost = async (w) => {
  await w.go('/login'); await w.tap('Sign in with my phone'); await w.see('phone')
  await w.tap('I lost this number'); await w.see('recover')
  await w.type('Your name', 'Ananya Iyer'); await w.type('Old number', '7008073879'); await w.type('New number', '9876500031'); await w.type('What happened', 'The phone was stolen in the bus')
  await w.tap('Ask for help'); await w.see('requested')
}
const menu = async (w, name) => { await w.tap('Menu', { role: 'button', page: true }); await w.tap(name) }
/** The button in the sheet that asks once more or takes the answers. */
const yes = async (w, label) => { const sheet = w.page.locator('[role=dialog]:visible').last(); await sheet.waitFor(); await w.tap(label, { role: 'button' }) }
const toLost = async (w) => { await w.as('per-support', '/staff'); await w.tap('Lost numbers'); await w.see('queue'); await w.tap('Ananya Iyer'); await w.see('decide') }
/** A field agent invites somebody; the link of the message comes back. */
const invite = async (w, name, mobile) => {
  await w.as('per-field', '/staff'); await w.tap('Invite a person'); await w.see('send')
  await w.type('Their name', name); await w.type('Their mobile number', mobile); await w.pick('What do they want to do?', 'Sell land'); await w.pick('Send it by', 'WhatsApp')
  await w.tap('Send the invitation'); await w.see('sent'); await w.text(`Invitation sent to ${name}`)
  return `/invite/${(await w.rows('invite')).find((x) => x.mobile === mobile).id}`
}
const join = async (w, name, mobile) => {
  await w.go('/field-agent/join'); await w.see('who')
  await w.type('Your name', name); await w.type('Your mobile number', mobile); await w.tap('Send the code'); await check(w); await w.see('work')
  await w.type('Company', 'Kalinga Survey Partners'); await w.type('District or area', 'Puri'); await w.photo('Add a photo'); await w.tap('Send to the Admin'); await w.see('wait')
  await w.tap('Is it decided?'); await w.text('An Admin has not decided yet')
}
const decide = async (w, label) => { await w.as('per-admin', '/staff'); await w.tap('Field agents'); await w.see('review'); await w.text('Sarat Jena'); await w.tap(label, { role: 'button' }); if (await w.page.locator('[role=dialog]:visible').count()) await yes(w, label); await w.text(`${label}: done`) }
// ── Becoming a seller: Priya, who has bought until now
const me = (w, at) => w.as('per-seller', at, { signedInAccountId: 'acc-002' })
const seller = async (w) => {
  await w.as('per-buyer', '/sell'); await w.tap('Start', { role: 'button' }); await w.see('type')
  await w.tap('I own the land'); await w.see('address')
  await w.pick('District', 'Puri'); await w.type('Village or street', 'Near the school, Pipili, 752104'); await w.tap('Continue')
}
const aadhaar = async (w, code = CODE) => { await w.type('12 digits', '4444 5555 6666'); await w.tick('I agree that BhoomiPe'); await w.tap('Send the code'); await check(w, code) }
const staffCheck = async (w, label, step) => {
  await w.as('per-verifier', '/staff'); await w.tap('ID checks'); await w.tap('Priya Mohanty')
  if (step) await w.see(step)
  await w.text('XXXX-XXXX-6666')
  await w.tap(label, { role: 'button' })
  if (label !== 'Approve KYC') { await w.pick('Seller reason category'); await w.type('Internal reason', 'The photo and the name do not fit together'); await yes(w, label) }
  await w.text(`${label}: done`)
}
// ── Listing land: Ramesh, whose identity is approved
const LAND = 'Canal land at Hatapada', FARM = '2.5 acre farmland near Jatni highway'
const owner = async (w) => { await w.as('per-seller', '/seller'); await w.tap('List my land'); await w.see('form') }
/** Through the pages of the form, up to the page named in `until`. */
const fillLand = async (w, plot = 'Khata 990', until = 'review', papers = ['ROR'], photo = false) => {
  const next = async () => { await w.tap('Next', { role: 'button' }); await w.see('form') }
  await w.tap('Yes, it is mine'); await w.see('form')
  await w.tap('Farm land'); await w.see('form')
  await w.pick('District', 'Cuttack'); await w.type('Village or area', 'Hatapada'); await w.pick('Road to the land'); await next()
  await w.type('Size', '2.25'); await w.pick('Unit', 'Acre'); await next()
  if (until === 'price') return
  await w.type('Price', '2100000'); await next()
  await w.type('Plot or khata number', plot); await w.pick('Is there a dispute', 'No'); await next()
  if (photo) { await w.photo('The road to the land'); await w.text('1 of 10 photos') }
  await next()
  for (const x of papers) await w.tap(x, { role: 'checkbox' })
  await next()
}
const send = async (w, title = LAND) => { if (title) await w.type('Title of the listing', title); await w.tick('What I wrote is true'); await w.tap('Send for checking') }
const sentAndStatus = async (w) => { await owner(w); await fillLand(w); await send(w); await w.see('submitted'); await w.tap('See how it goes'); await w.see('status') }
const myLands = async (w) => { await w.tap('Buy'); await menu(w, 'My land') }
const paper = async (w) => { await w.as('per-seller', '/seller/documents'); await w.pick('Listing', LAND); await w.pick('Document type', 'ROR'); await w.tap('Add this paper'); await w.text('Uploaded. Our team checks it first') }
const desk = async (w, who, land) => { await w.as(who, '/staff'); await w.tap('Land to verify'); await w.tap(land) }
const approve = async (w) => { await w.tap('Approve & verify'); await w.type('Decision reason', 'Paper, plot number and owner fit together'); await yes(w, 'Approve & verify'); await w.text('go live): done') }
const refuse = async (w) => { await w.tap('Begin review'); await w.text('Begin review: done'); await w.tap('Reject', { role: 'button' }); await w.pick('Status reason category'); await w.type('Decision reason', 'The plot number is not in the land register'); await yes(w, 'Reject'); await w.text('Reject: done') }
const reject = async (w) => { await desk(w, 'per-vlead', LAND); await refuse(w); await w.as('per-seller', '/notifications'); await w.tap('Listing not approved'); await w.see('reject'); await w.text('Not approved') }
/** The seller appeals; not the person who refused, but an Admin opens it. */
const appeal = async (w, land = LAND) => {
  await w.tap('Appeal rejection'); await w.type('Appeal reason', 'The number is in the register, see the paper'); await yes(w, 'Appeal rejection'); await w.text('Appeal rejection: done')
  await w.as('per-admin', '/staff'); await w.tap('Appeals'); await w.tap(land); await w.see('appeal'); await w.text('see the paper')
}
const care = async (w) => { await w.as('per-seller', '/seller'); await w.tap('My listings'); await w.see('lands'); await w.tap(/^Live \(/, { role: 'button' }); await w.noText('3 acre paddy land'); await w.tap(FARM); await w.see('status'); await w.text('last change') }
export default {
  'first-sign-up': [
    async (w) => {
      await toPhone(w)
      await sendCode(w, '9876500010')
      await check(w, WRONG)
      await w.text('4 tries left')
      await w.see('otp')
      await w.tap('Change the number')
      await w.see('phone')
      await sendCode(w, '9876500011')
      await check(w)
      await w.see('name')
      await giveName(w, 'Asha Mohanty')
      await w.see('intent')
      await w.tap('Sell land')
      await w.see('land')
      await w.tap('My own land')
      await w.see('seller-branch')
    },
    async (w) => {
      await toPhone(w)
      await sendCode(w, '9876500012')
      for (let i = 0; i < 5; i++) await check(w, WRONG)
      await w.text('Too many wrong tries')
      await w.later(0.3)
      await w.noText('Too many wrong tries')
      await w.tap(/^Send/)
      await w.tap('Call me with the code')
      await w.text('We are calling you now')
      await check(w)
      await w.see('name')
      await giveName(w, 'Binod Nayak')
      await w.see('intent')
      await w.tap('Sell land')
      await w.see('land')
      await w.tap('I am a broker')
      await w.see('broker-branch')
    },
    async (w) => {
      await signUp(w, '9876500013')
      await giveName(w, 'Chitra Sahu')
      await w.see('intent')
      await w.tap('Not now')
      await w.see('home')
      await w.tap('Profile')
      await w.text('Chitra Sahu')
    },
    // What was started as a guest goes on after the sign-up, without the question in between.
    async (w) => {
      await w.go('/listings/lst-001')
      await w.tap(/visit/i, { role: 'button' })
      await w.see('language')
      await w.tap('English')
      await w.see('phone')
      await sendCode(w, '9876500014')
      await check(w)
      await w.see('name')
      await giveName(w, 'Dipti Rout')
      await w.text('farmland near Jatni')
      await w.tap('Buy')
      await w.see('home')
    },
    async (w) => {
      // The app keeps its records only after the first change, so this person saves a plot first.
      await w.tap('Save this land')
      // Another team stopped new sign-ups (no screen of the app does this).
      await w.outside('appSetting', 'set-001', { signupsOpen: false })
      await w.go('/welcome')
      await w.see('splash')
      await w.tap('Start')
      await w.see('language')
      await w.tap('English')
      await w.type('Mobile number', '9876500015')
      await w.tap('Send the code')
      await w.see('paused')
      // People with an account still get in.
      await w.tap('Sign in')
      await w.tap('Sign in with my phone')
      await w.type('Mobile number', '7008073879')
      await w.tap('Send the code')
      await check(w)
      await w.text('Hello Ananya')
    },
  ],

  'returning-person': [
    // A buyer with the old terms; the new ones are kept, so they are asked once.
    async (w) => {
      await signIn(w, '9861023456')
      await w.see('terms')
      await w.tick('I accept the new Terms')
      await w.tap('Accept and go on')
      await w.see('home')
      await w.text('Hello Priya')
      await w.tap('Profile')
      await w.tap('Demo: I sign in on another phone')
      await w.see('other')
      await w.tap('Sign in here')
      await sendAgain(w, '9861023456')
      await w.text('Hello Priya')
    },
    // A buyer adds selling, changes the number, and is known under the new one.
    async (w) => {
      await signIn(w, '7008073879')
      await w.see('home')
      await w.tap('Profile')
      await w.tap('Change my number')
      await w.see('change')
      await w.type('New mobile number', '9040081798')
      await w.tap('Send a code to the new number')
      await w.text('This number already has an account')
      await w.type('New mobile number', '9876500021')
      await w.tap('Send a code to the new number')
      await check(w)
      await w.see('changed')
      await w.tap('Back to my profile')
      await w.text('0021')
      // On another phone, with the new number.
      await w.as('per-guest', '/login')
      await w.tap('Sign in with my phone')
      await sendAgain(w, '9876500021')
      await w.text('Hello Ananya')
    },
    async (w) => {
      await signIn(w, '7008073879')
      await w.see('home')
      await w.tap('Profile')
      await w.tap('Also sell land or work as a broker')
      await w.see('add')
      await w.tap('Sell my land')
      await w.text('I own the land')
    },
    async (w) => {
      await signIn(w, '9040081798')
      await w.see('home')
      await w.tap('Profile')
      await w.tap('Delete my account')
      await w.see('delete')
      await w.tick('I understand')
      await w.tap('Send me a code to confirm')
      await check(w)
      await w.see('deleted')
      // The number is free again: the code leads to a new sign-up.
      await w.go('/login')
      await w.tap('Sign in with my phone')
      await sendAgain(w, '9040081798')
      await w.text('What is your name?')
    },
    // Logging out ends on the open pages, and the next sign-in begins at the person's own page.
    async (w) => {
      await signIn(w, '9040081798')
      await w.see('home')
      await w.tap('Profile')
      await w.tap('Log out')
      await w.text('Find verified land')
      await w.tap('Sign in')
      await w.tap('Sign in with my phone')
      await sendAgain(w, '9040081798')
      await w.text('Hello Rohit')
    },
    // Several journeys: pick one; an owner with live land cannot leave yet.
    async (w) => {
      await signIn(w, '9040002608')
      await w.see('pick')
      await w.tap('Sell my land')
      await w.text('My land')
      await w.tap('Buy')
      await menu(w, 'Dashboard')
      await w.see('home')
      await w.tap('Profile')
      await w.tap('Delete my account')
      await w.see('delete')
      await w.tick('I understand')
      await w.tap('Send me a code to confirm')
      await w.text('Close or withdraw your live listings')
      await w.tap('Back')
      await w.tap('My land')
      await w.tap('My listings')
      await w.see('mylands')
      await w.tap('28 decimal farmhouse land')
      await w.tap('Withdraw listing')
      await yes(w, 'Withdraw listing')
      await w.text('Withdrawn')
      await w.tap('Profile')
      await w.tap('Delete my account')
      await w.tick('I understand')
      await w.tap('Send me a code to confirm')
      await check(w)
      await w.text('Your details are removed')
    },
    async (w) => {
      await signIn(w, '9040002608')
      await w.see('pick')
      await w.tap('Use it in another way too')
      await w.see('add')
    },
    async (w) => { await signIn(w, '8895089012'); await w.see('blocked'); await w.tap('Talk to support'); await w.text('contact') },
    async (w) => { await signIn(w, '9437012345'); await w.see('terms'); await w.tick('I accept the new Terms'); await w.tap('Accept and go on'); await w.see('pick') },
    // More than a year away: an owner with the old terms, and one with the new ones.
    async (w) => {
      await w.later(24 * 400)
      await signIn(w, '9437012345')
      await w.see('terms')
      await w.tick('I accept the new Terms')
      await w.tap('Accept and go on')
      await w.see('recheck')
      await w.tap('Send the code')
      await check(w)
      await w.see('pick')
    },
    async (w) => {
      await w.tap('Save this land')
      // The broker team brought this account over from its old list: it has one journey only.
      await w.outside('account', 'acc-015', { journeys: ['BROKER'] })
      await w.later(24 * 400)
      await signIn(w, '9938050122')
      await w.see('recheck')
      await w.tap('Send the code')
      await check(w)
      await w.see('home')
    },
  ],

  'lost-number-or-suspended': [
    async (w) => {
      await lost(w)
      await toLost(w)
      await w.text('The phone was stolen in the bus')
      await w.tap('Recover account to a new number')
      await w.type('Mobile number', '9876500031')
      await w.type('Recovery reason', 'Called back, name and last three saved plots were right')
      await yes(w, 'Recover account to a new number')
      await w.text('Recover account to a new number: done')
      // The new number opens the same account, the old one does not any more.
      await w.as('per-guest', '/login')
      await w.tap('Sign in with my phone')
      await sendAgain(w, '9876500031')
      await w.text('Hello Ananya')
      await w.go('/notifications')
      await w.text('Your account has moved to your new number')
    },
    // Somebody else asks for the account: support refuses, and the old number stays.
    async (w) => {
      await lost(w)
      await toLost(w)
      await w.tap('Refuse the request', { role: 'button' })
      await w.type('Recovery reason', 'The caller did not know the name on the account')
      await yes(w, 'Refuse the request')
      await w.text('Refuse the request: done')
    },
    async (w) => {
      await w.go('/login'); await w.tap('Sign in with my phone'); await w.see('phone')
      await w.type('Mobile number', '8895089012')
      await w.tap('Send the code')
      await check(w)
      await w.see('susp')
      await w.text('on hold')
      await w.tap('Talk to support')
      await w.text('contact')
    },
  ],

  'assisted-sign-up': [
    async (w) => {
      const link = await invite(w, 'Minati Das', '9876500041')
      await w.as('per-guest', link)
      await w.see('open')
      await w.text('Minati Das, do you want to join')
      await w.tap('Yes, send me the code')
      await w.see('phone')
      await w.type('Mobile number', '9876500041')
      await w.tap('Send the code')
      await w.see('otp')
      await check(w)
      await w.see('terms')
      await giveName(w, 'Minati Das')
      await w.text('What do you want to do?')
      // The helper is kept with the account.
      await w.as('per-support', '/staff')
      await w.tap('Customer accounts')
      await w.tap('Minati Das')
      await w.text('Bikash Rout')
    },
    async (w) => {
      const link = await invite(w, 'Minati Das', '9876500042')
      await w.as('per-guest', link)
      await w.see('open')
      await w.tap('Not now')
      await w.text('Nothing was done')
      await w.tap('Go to the start page')
      await w.see('later')
    },
    // An old link says so, and the normal way is open.
    async (w) => {
      await w.go('/invite/inv-002')
      await w.see('open')
      await w.tap('Yes, send me the code')
      await w.text('This invitation has ended')
      await w.tap('Not now')
      await w.text('Nothing was done')
      await w.tap('Go to the start page')
      await w.see('later')
      await w.tap('Start')
      await w.tap('English')
      await w.text('What is your mobile number?')
    },
  ],

  'field-agent-joining': [
    async (w) => {
      await join(w, 'Sarat Jena', '9876500051')
      await decide(w, 'Approve field agent access')
      await w.as('per-guest', '/field-agent/waiting')
      await w.tap('Is it decided?')
      await w.see('ok')
      await w.tap('Sign in')
      await w.see('signin')
      await w.tap('Sign in with my phone')
      await sendAgain(w, '9876500051')
      await w.text('Hello Sarat Jena')
      await w.tap('My field visits')
      await w.see('tasks')
    },
    async (w) => {
      await join(w, 'Sarat Jena', '9876500052')
      await decide(w, 'Reject request')
      await w.as('per-guest', '/field-agent/waiting')
      await w.tap('Is it decided?')
      await w.see('no')
      await w.go('/field/tasks')
      await w.noText('visits to do')
    },
    // Somebody who asked last week is approved, and signs in with the number on their own phone.
    async (w) => {
      await w.as('per-admin', '/staff')
      await w.tap('Field agents')
      await w.tap('Prakash Barik')
      await w.tap('Approve field agent access', { role: 'button' })
      if (await w.page.locator('[role=dialog]:visible').count()) await yes(w, 'Approve field agent access')
      await w.text('Approve field agent access: done')
      await w.as('per-guest', '/login')
      await w.see('signin')
      await w.tap('Sign in with my phone')
      await sendAgain(w, '7978123456')
      await w.text('Hello Prakash Barik')
      await w.tap('My field visits')
      await w.see('tasks')
    },
  ],

  'seller-profile-and-id-check': [
    // Approved: first a wrong code, then the right one; staff ask for more once and then approve.
    async (w) => {
      await seller(w)
      await w.tap('Do this later')
      await w.see('space')
      await w.text('It goes live after the Aadhaar check')
      await w.tap('Do the Aadhaar check')
      await w.see('aadhaar')
      await aadhaar(w, WRONG)
      await w.see('failed')
      await w.text('Nothing was saved')
      await w.tap('Try again')
      await w.see('aadhaar')
      await aadhaar(w)
      await w.see('sent')
      await staffCheck(w, 'Request more info')
      await me(w, '/seller')
      await w.text('We need something from you')
      await w.tap('Do the Aadhaar check again')
      await aadhaar(w)
      await w.text('A person looks at it now')
      await staffCheck(w, 'Approve KYC', 'review')
      await me(w, '/notifications')
      await w.see('notify')
      await w.tap('Your identity check is approved')
      await w.see('approved')
      await w.noText('Your identity is not checked yet')
      await w.tap('My papers')
      await w.text('Add a paper')
      await w.noText('Papers open once your identity is approved')
    },
    async (w) => {
      await seller(w)
      await w.tap('Do this later')
      await w.see('space')
      await w.tap('List my land')
      await w.see('list')
    },
    async (w) => {
      await seller(w)
      await w.tap('Do this later')
      await w.see('space')
      await w.tap('Do the Aadhaar check')
      await w.see('aadhaar')
      await aadhaar(w, WRONG)
      await w.see('failed')
      await w.tap('Not now')
      await w.see('space')
    },
    // Rejected: the reason is shown; a new try is open after 24 hours.
    async (w) => {
      await seller(w)
      await w.tap('Do this later')
      await w.see('space')
      await w.tap('Do the Aadhaar check')
      await w.see('aadhaar')
      await aadhaar(w)
      await w.see('sent')
      await staffCheck(w, 'Reject KYC', 'review')
      await me(w, '/notifications')
      await w.see('notify')
      await w.tap('Your identity check was not approved')
      await w.see('rejected')
      await w.text('Your identity was not approved')
      await w.later(25)
      await w.go('/seller/id-check')
      await aadhaar(w)
      await w.text('A person looks at it now')
    },
    // A second try on the same day is refused, and the person is told why.
    async (w) => {
      await seller(w)
      await w.tap('Do this later')
      await w.see('space')
      await w.tap('Do the Aadhaar check')
      await w.see('aadhaar')
      await aadhaar(w)
      await w.see('sent')
      await staffCheck(w, 'Reject KYC', 'review')
      await me(w, '/seller')
      await w.tap('Do it again')
      await aadhaar(w)
      await w.text('You can reapply 24 hours after a rejection')
    },
    // A check that waits for more than 24 hours is shown to the Verification Lead.
    async (w) => {
      await w.as('per-vlead', '/staff')
      await w.tap('ID checks')
      await w.tap(/Waiting long/)
      await w.tap('Lakshmi Das')
      await w.see('review')
      await w.text('Over 24 h')
      await w.tap('Approve KYC')
      await w.text('Approve KYC: done')
    },
  ],

  'list-land-and-review': [
    // The title is optional: without one the land gets its name from size, kind and place.
    async (w) => {
      await owner(w)
      await fillLand(w, 'Khata 989')
      await send(w, '')
      await w.see('submitted')
      await w.text('2.25 acre agricultural land, Hatapada')
    },
    // Sent, asked once, approved and live.
    async (w) => {
      await owner(w)
      await fillLand(w)
      await send(w)
      await w.see('submitted')
      await w.text('Your listing number is BPE-2026')
      await w.tap('See how it goes')
      await w.see('status')
      await w.text('Khata 990')
      await paper(w)
      await desk(w, 'per-verifier', LAND)
      await w.tap('Begin review')
      await w.text('Begin review: done')
      await w.tap('Request more info')
      await w.pick('Status reason category')
      await w.type('Decision reason', 'The road in the photos is not the one in the text')
      await w.type('What the seller must send', 'Name of the road')
      await yes(w, 'Request more info')
      await w.text('Request more info: done')
      await w.as('per-seller', '/notifications')
      await w.tap('More information needed')
      await w.text('Name of the road')
      await w.tap('Change details')
      await w.see('info')
      await w.type('Description', 'Beside the Canal Road bridge')
      await w.tap('Save my changes')
      await w.see('status')
      await w.tap('Answer the question')
      await w.type('Your answer', 'It is the Canal Road')
      await yes(w, 'Answer the question')
      await w.text('back in review')
      await desk(w, 'per-vlead', LAND)
      await w.see('review')
      await w.text('Canal Road bridge')
      await w.tap('Begin review')
      await w.text('Begin review: done')
      await approve(w)
      await w.as('per-buyer', '/search')
      await w.tap(LAND)
      await w.see('live')
      await w.text('Hatapada')
    },
    // Approved at the first look.
    async (w) => {
      await sentAndStatus(w)
      await paper(w)
      await desk(w, 'per-vlead', LAND)
      await w.see('review')
      await w.tap('Begin review')
      await w.text('Begin review: done')
      await approve(w)
      await w.as('per-buyer', '/search')
      await w.tap(LAND)
      await w.see('live')
    },
    // Land that waits for an answer since last week: the seller changes it, answers, and it is checked again.
    async (w) => {
      await w.as('per-seller', '/seller')
      await w.tap('My listings')
      await w.tap('3 acre paddy land')
      await w.see('status')
      await w.tap('Change details')
      await w.see('info')
      await w.type('Description', 'Irrigated, beside the Athagarh canal')
      await w.tap('Save my changes')
      await w.see('status')
      await w.tap('Answer the question')
      await w.type('Your answer', 'A clear scan of the ROR is added')
      await yes(w, 'Answer the question')
      await w.text('back in review')
      await desk(w, 'per-vlead', '3 acre paddy land')
      await w.see('review')
      await w.text('beside the Athagarh canal')
    },
    // Land refused in December: the seller appeals, an Admin keeps the refusal.
    async (w) => {
      const banki = 'Agricultural land, Banki outskirts'
      await w.as('per-seller', '/seller')
      await w.tap('My listings')
      await w.tap(banki)
      await w.see('reject')
      await appeal(w, banki)
      await w.tap('Reject', { role: 'button' })
      await w.pick('Status reason category')
      await w.type('Decision reason', 'The land belongs to somebody else by the register')
      await w.tick('Final')
      await yes(w, 'Reject')
      await w.text('Reject: done')
      await w.as('per-seller', '/seller/listings')
      await w.see('gone')
      await w.tap(banki)
      await w.text('Not approved')
    },
    // What the seller answers can be read by the person who asked.
    async (w) => {
      await sentAndStatus(w)
      await desk(w, 'per-verifier', LAND)
      await w.tap('Begin review')
      await w.text('Begin review: done')
      await w.tap('Request more info')
      await w.pick('Status reason category')
      await w.type('Decision reason', 'The road in the photos is not the one in the text')
      await w.type('What the seller must send', 'Name of the road')
      await yes(w, 'Request more info')
      await w.text('Request more info: done')
      await w.as('per-seller', '/notifications')
      await w.tap('More information needed')
      await w.tap('Answer the question')
      await w.type('Your answer', 'It is the Jobra Road')
      await yes(w, 'Answer the question')
      await w.text('back in review')
      await desk(w, 'per-verifier', LAND)
      await w.text('It is the Jobra Road')
    },
    // The same plot again; the one that is there is shown.
    async (w) => {
      await owner(w)
      await fillLand(w, 'Khata 120')
      await send(w)
      await w.see('dup')
      await w.text('3 acre paddy land')
      await w.tap('Open my listing')
      await w.see('status')
      await w.tap('Withdraw listing')
      await yes(w, 'Withdraw listing')
      await myLands(w)
      await w.see('gone')
      await w.text('3 acre paddy land')
    },
    // A photo goes with the land; staff see that it waits for its check.
    async (w) => {
      await owner(w)
      await fillLand(w, 'Khata 993', 'review', ['ROR'], true)
      await send(w)
      await w.see('submitted')
      await desk(w, 'per-verifier', LAND)
      await w.text('1 photos, 0 approved')
    },
    // The title that was typed stays with the draft.
    async (w) => {
      await owner(w)
      await fillLand(w, 'Khata 994')
      await w.type('Title of the listing', LAND)
      await w.tap('Keep as a draft')
      await w.text('Incomplete')
      await w.text(LAND)
    },
    // Closes the app in the middle, opens it again and goes on with the same answers.
    async (w) => {
      await owner(w)
      await fillLand(w, 'Khata 991', 'price')
      await w.go('/')
      await myLands(w)
      await w.see('draft')
      await w.tap('List my land')
      await w.see('form')
      await w.tap('Yes, it is mine')
      await w.tap('Farm land')
      await w.page.waitForTimeout(300)
      if (!(await w.page.getByLabel(/Village or area/).locator('visible=true').first().inputValue()).includes('Hatapada')) throw new Error('the place written before is gone')
    },
    // Kept as a draft without the ROR: it is opened again, completed and sent.
    async (w) => {
      await owner(w)
      await fillLand(w, 'Khata 992', 'review', [])
      await w.tap('Send for checking')
      await w.text('Please tick this')
      await w.tap('Keep as a draft')
      await myLands(w)
      await w.see('draft')
      await w.tap('2.25 acre agricultural land')
      await w.see('status')
      await w.text('ROR')
      await w.tap('Submit for review')
      await w.tick(/terms/i)
      await w.tap('Submit for review')
      await w.text('Submit for review: done')
    },
    // Rejected, appealed, and another admin lets it go live.
    async (w) => {
      await sentAndStatus(w)
      await paper(w)
      await reject(w)
      await appeal(w)
      await w.tap('Approve & verify')
      await w.type('Decision reason', 'The seller showed the right paper, the refusal was wrong')
      await yes(w, 'Approve & verify')
      await w.text('go live): done')
      await w.as('per-buyer', '/search')
      await w.tap(LAND)
      await w.see('live')
    },
    async (w) => {
      await sentAndStatus(w)
      await desk(w, 'per-vlead', LAND)
      await w.see('review')
      await refuse(w)
      await w.as('per-seller', '/notifications')
      await w.tap('Listing not approved')
      await w.see('reject')
      await w.tap('Withdraw listing')
      await yes(w, 'Withdraw listing')
      await myLands(w)
      await w.see('gone')
      await w.text(LAND)
    },
    // The appeal is refused for good: no second one.
    async (w) => {
      await sentAndStatus(w)
      await reject(w)
      await appeal(w)
      await w.tap('Reject', { role: 'button' })
      await w.pick('Status reason category')
      await w.type('Decision reason', 'The land belongs to somebody else by the register')
      await w.tick('Final')
      await yes(w, 'Reject')
      await w.as('per-seller', '/seller/listings')
      await w.see('gone')
      await w.tap(LAND)
      await w.text('Not approved')
      await w.text('this is final')
      await w.noText('Appeal rejection')
    },
  ],

  'live-listing-care': [
    // The price: three changes stay live, the fourth is checked first.
    async (w) => {
      await care(w)
      for (const price of ['4100000', '4000000', '3900000']) {
        await w.tap('Change details')
        if (price === '4100000') await w.see('edit')
        await w.type('Asking price', price)
        await w.tap('Save my changes')
        await w.text(new RegExp('₹' + Number(price).toLocaleString('en-IN')))
        await w.text('Live')
      }
      await w.tap('Change details')
      await w.type('Asking price', '3800000')
      await w.tap('Save my changes')
      await w.text('Under review')
    },
    // After three changes the page says that the next one takes the land off the site until it is checked.
    async (w) => {
      await care(w)
      for (const price of ['4100000', '4000000', '3900000']) { await w.tap('Change details'); await w.type('Asking price', price); await w.tap('Save my changes'); await w.text('last change') }
      await w.tap('Change details')
      await w.text('You changed the price 3 times in 30 days')
    },
    async (w) => {
      await care(w)
      await w.tap('Change details')
      await w.see('edit')
      await w.type('Landmark', 'New water tower')
      await w.tap('Save my changes')
      await w.text('Under review')
      await w.as('per-buyer', '/search')
      await w.noText(FARM)
    },
    async (w) => {
      await care(w)
      await w.tap('Pause listing')
      await w.see('paused')
      await w.text('Paused')
      await w.tap('Resume')
      await w.text('Under review')
    },
    async (w) => {
      await care(w)
      await menu(w, 'My papers')
      await w.see('docs')
      await w.text(FARM)
      // Back at the land the menu is closed, and everything can be tapped.
      await w.tap('Back')
      await w.tap('Interest')
      await w.text('412')
    },
    async (w) => {
      await care(w)
      await w.tap('Interest')
      await w.see('demand')
      await w.text('412')
      await w.text('Counted until')
      await w.pick('Which land?', 'Residential plot in Patia')
      await w.text('690')
      await w.tap('Back')
      await w.tap('Interest')
      await w.see('done')
      await w.text('690')
    },
    async (w) => {
      await care(w)
      await w.tap('Change details')
      await w.type('Asking price', '4100000')
      await w.tap('Save my changes')
      // The daily count of visits and requests: a quiet week.
      await w.outside('demandSnapshot', 'dem-001', { shortlistCount7d: 0, qualifiedLeadCount7d: 0, visitRequestCount7d: 0, interestCountPrev7d: 0 })
      await w.go('/notifications')
      await menu(w, 'My land')
      await w.tap(FARM)
      await w.tap('Interest')
      await w.see('demand')
      await w.text('Few people ask about this land')
      await w.tap('Change the price')
      await w.see('nudge')
      await w.type('Asking price', '3950000')
      await w.tap('Save my changes')
      await w.text('39,50,000')
      await w.tap('Interest')
      await w.tap('Hide for 7 days')
      await w.noText('Few people ask about this land')
    },
    async (w) => {
      await care(w)
      await w.tap('Withdraw listing')
      await yes(w, 'Withdraw listing')
      await myLands(w)
      await w.see('gone')
      await w.text('Withdrawn')
      await w.as('per-buyer', '/search')
      await w.noText(FARM)
    },
  ],
}
