import { useNavigate } from 'react-router-dom'
import { brand } from '@shared/config/brand'
import { S } from '@shared/strings/en'
import { BrandLogo } from '../../components/brand/BrandLogo'

/** First open after download: brand splash, then the language screen. No account or permission asks here. */
export default function Splash() {
  const navigate = useNavigate()
  return (
    <button type="button" onClick={() => navigate('/signup/language')} className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col items-center justify-center gap-s6 text-center" data-testid="splash">
      <span className="flex h-64 w-64 items-center justify-center rounded-pill border-8 border-primary-soft">
        <BrandLogo className="h-14 w-auto" />
      </span>
      <span className="text-lg text-content-subtle">{brand.tagline}</span>
      <span className="mt-s12 text-base font-bold text-primary underline underline-offset-4">{S.onboarding.tapToStart}</span>
    </button>
  )
}
