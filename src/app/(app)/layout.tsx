import { FooterPlacements, SiteShell } from '@/components/shared/site-shell'
import { hasServerSession } from '@/data-access/_shared/auth-storage/server-session'
import { AccountMenu } from '@/features/account/components/account-menu'
import { EmailVerificationGraceBanner } from '@/features/auth/components/email-verification-grace-banner'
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
      accountLink={<AccountMenu />}
      footer={isSignedIn ? FooterPlacements.NONE : FooterPlacements.EVERYWHERE}
    >
      <EmailVerificationGraceBanner />
      {children}
      {isSignedIn ? (
        <>
          <MyListsLibraryLoader />
          <FeedbackTab />
        </>
      ) : null}
      <FeedbackMomentCard />
    </SiteShell>
  )
}
