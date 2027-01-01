/** Signing up, signing in, and the account. Words are the words on the screen. */
const CODE = '123456'
export default {
  'first-sign-up': [
    async (w) => {
      await w.go('/welcome')
      await w.see('splash')
      await w.list().then((x) => console.log(x))
    },
  ],
}
