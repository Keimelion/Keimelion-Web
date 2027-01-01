import { FooterPlacements, SiteShell } from '@/components/shared/site-shell'
import { hasServerSession } from '@/data-access/_shared/auth-storage/server-session'
import { AccountLink } from '@/features/account/components/account-link'
import { EmailVerificationGraceBanner } from '@/features/auth/components/email-verification-grace-banner'
import { SignInBanners } from '@/features/auth/components/sign-in-banners'
import { FeedbackTab } from '@/features/feedback/components/feedback-tab'
import { FeedbackMomentCard } from '@/features/feedback/components/feedback-moment-card'
import { MyListsLibraryLoader } from '@/features/lists/components/my-lists-library-loader'

export default async function SignedInLayout({
  children,
}: {
  children: React.ReactNode
}): Promise<React.JSX.Element> {
  const isSignedIn = await hasServerSession()
  return (
    <SiteShell
      isSignedIn={isSignedIn}
      accountLink={<AccountLink />}
      footer={isSignedIn ? FooterPlacements.DESKTOP_ONLY : FooterPlacements.EVERYWHERE}
    >
      {isSignedIn ? (
        <>
          <SignInBanners />
          <EmailVerificationGraceBanner />
        </>
      ) : null}
      {children}
      {isSignedIn ? (
        <>
          <MyListsLibraryLoader />
          <FeedbackTab />
          <FeedbackMomentCard />
        </>
      ) : null}
    </SiteShell>
  )
}
