import { GuestShell } from '@/components/shared/guest-shell'
import { FooterPlacements, SiteShell } from '@/components/shared/site-shell'
import { hasServerSession } from '@/data-access/_shared/auth-storage/server-session'
import { AccountLink } from '@/features/account/components/account-link'
import { PasswordRemovedBanner } from '@/features/auth/components/password-removed-banner'
import { FeedbackTab } from '@/features/feedback/components/feedback-tab'
import { MyListsLibraryLoader } from '@/features/lists/components/my-lists-library-loader'

export default async function GuestLayout({
  children,
}: {
  children: React.ReactNode
}): Promise<React.JSX.Element> {
  if (!(await hasServerSession())) return <GuestShell>{children}</GuestShell>
  return (
    <SiteShell isSignedIn accountLink={<AccountLink />} footer={FooterPlacements.DESKTOP_ONLY}>
      <PasswordRemovedBanner />
      {children}
      <MyListsLibraryLoader />
      <FeedbackTab />
    </SiteShell>
  )
}
