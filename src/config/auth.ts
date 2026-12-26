/**
 * config/auth.ts — sign-in providers.
 * TODO(real): Google sign-in needs an OAuth client id (VITE_GOOGLE_CLIENT_ID) and a backend to verify the
 * ID token. Until then the Google button signs in directly as the demo Google account below (no chooser);
 * staff company login signs in directly as the demo staff account. Other roles: Menu → Demo persona.
 * PRD note: User Onboarding PD-009 specifies phone + OTP for buyers, sellers and brokers and company
 * login (SSO) for staff — Google sign-in is an addition requested for this site.
 */
import { env } from './env'
export const auth = {
  googleClientId: env.googleClientId,
  providers: ['GOOGLE', 'PHONE_OTP', 'COMPANY_SSO'] as const,
  /** Demo persona used by "Continue with Google" until real OAuth exists. */
  demoGooglePersona: 'per-seller',
  /** Demo persona used by staff company login until real SSO exists. */
  demoStaffPersona: 'per-admin',
}
