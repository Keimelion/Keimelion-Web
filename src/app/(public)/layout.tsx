import { FooterPlacements, SiteShell } from '@/components/shared/site-shell'
import { hasServerSession } from '@/data-access/_shared/auth-storage/server-session'
import { AccountMenu } from '@/features/account/components/account-menu'
import { FeedbackTab } from '@/features/feedback/components/feedback-tab'
import { MyListsLibraryLoader } from '@/features/lists/components/my-lists-library-loader'

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode
}): Promise<React.JSX.Element> {
  const isSignedIn = await hasServerSession()
  return (
    <SiteShell
      isSignedIn={isSignedIn}
      accountLink={<AccountMenu />}
      footer={isSignedIn ? FooterPlacements.DESKTOP_ONLY : FooterPlacements.EVERYWHERE}
    >
      {children}
      {isSignedIn ? (
        <>
          <MyListsLibraryLoader />
          <FeedbackTab />
        </>
      ) : null}
    </SiteShell>
  )
}
