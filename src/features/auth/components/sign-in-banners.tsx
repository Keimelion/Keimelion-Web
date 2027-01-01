import { PasswordRemovedBanner } from '@/features/auth/components/password-removed-banner'
import { SignInNoticeBanner } from '@/features/auth/components/sign-in-notice-banner'

export function SignInBanners(): React.JSX.Element {
  return (
    <>
      <SignInNoticeBanner />
      <PasswordRemovedBanner />
    </>
  )
}
