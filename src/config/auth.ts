/**
 * config/auth.ts — sign-in providers.
 * TODO(real): Google sign-in needs an OAuth client id (VITE_GOOGLE_CLIENT_ID) and a backend to verify the
 * ID token. Until then the Google button opens a demo account chooser that signs in as a demo persona.
 * PRD note: User Onboarding PD-009 specifies phone + OTP for buyers, sellers and brokers and company
 * login (SSO) for staff — Google sign-in is an addition requested for this site.
 */
export const auth = {
  googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '',
  providers: ['GOOGLE', 'PHONE_OTP', 'COMPANY_SSO'] as const,
}
