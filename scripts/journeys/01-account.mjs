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
const yes = async (w, label) => { const sheet = w.page.locator('[role=dialog]:visible').last(); await sheet.waitFor(); console.log(await sheet.innerText()); await w.tap(label, { role: 'button' }) }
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
      await w.tap('Log out')
      await w.go('/login')
      await w.tap('Sign in with my phone')
      await sendAgain(w, '9876500021')
      await w.text('Hello Ananya')
    },
    async (w) => {
      await signIn(w, '7008073879')
      await w.see('home')
      await w.tap('Profile')
      await w.tap('Also sell my land')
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
    // Several journeys: pick one; an owner with live land cannot leave yet.
    async (w) => {
      await signIn(w, '9040002608')
      await w.see('pick')
      await w.tap('Sell my land')
      await w.text('My land')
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
      await w.tap(/do more|add/i)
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
      await w.text('Phone number changed')
    },
    // Somebody else asks for the account: support refuses, and the old number stays.
    async (w) => {
      await lost(w)
      await toLost(w)
      await w.tap(/refuse|reject/i, { role: 'button' })
      await w.type('reason', 'The caller did not know the name on the account')
      await yes(w, /refuse|reject/i)
      await w.text('refused')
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
      await w.see('later')
    },
    // An old link says so, and the normal way is open.
    async (w) => {
      await w.go('/invite/inv-002')
      await w.see('open')
      await w.tap('Yes, send me the code')
      await w.text('This invitation has ended')
      await w.tap('Not now')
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
  ],
}
