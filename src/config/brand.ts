/**
 * config/brand.ts — the ONE place to re-brand the site: name, mark, logo, contact strings.
 * Colors live in src/tokens.css. Real contact values come from env (see .env.example).
 */
export const brand = {
  name: 'BhoomiPe',
  /** Wordmark split: first part in logo blue, second in logo orange. */
  wordmark: ['Bhoomi', 'Pe'] as const,
  tagline: 'Land, made simple.',
  /** Longer promise used on the home page and share cards. */
  promise: 'Verified land, honest maps, no surprises.',
  docsTagline: 'Documents - Technical and Product',
  logoSrc: './logo.png',
  logoAlt: 'BhoomiPe Logo',
  /** Short mark shown when the logo image cannot load. */
  mark: 'BP',
  company: 'Avihs AI',
  copyright: `Copyright © ${new Date().getFullYear()} BhoomiPe - Avihs AI.`,
  phase: 'Phase 1',
  /** TODO(real): support contact values — empty until the business supplies them. */
  supportPhone: import.meta.env.VITE_SUPPORT_PHONE ?? '',
  supportEmail: import.meta.env.VITE_SUPPORT_EMAIL ?? '',
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER ?? '',
  publicBaseUrl: import.meta.env.VITE_PUBLIC_BASE_URL ?? '',
  languages: [
    { code: 'EN', label: 'English', english: 'English' },
    { code: 'HI', label: 'हिन्दी', english: 'Hindi' },
    { code: 'OD', label: 'ଓଡ଼ିଆ', english: 'Odia' },
  ],
  /** Share cards reach buyers in more regions than sign-up covers (Marketing Assets PD-009). */
  cardLanguages: [
    { code: 'EN', label: 'English' },
    { code: 'HI', label: 'हिन्दी' },
    { code: 'OD', label: 'ଓଡ଼ିଆ' },
    { code: 'KN', label: 'ಕನ್ನಡ' },
    { code: 'TE', label: 'తెలుగు' },
    { code: 'TA', label: 'தமிழ்' },
  ],
} as const
