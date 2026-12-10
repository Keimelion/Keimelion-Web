import { GuestShell } from '@/components/shared/guest-shell'
import { FooterPlacements, SiteShell } from '@/components/shared/site-shell'
import { hasServerSession } from '@/data-access/_shared/auth-storage/server-session'
import { AccountMenu } from '@/features/account/components/account-menu'
import { FeedbackTab } from '@/features/feedback/components/feedback-tab'

export default async function GuestLayout({
  children,
}: {
  children: React.ReactNode
}): Promise<React.JSX.Element> {
  if (!(await hasServerSession())) return <GuestShell>{children}</GuestShell>
  return (
    <SiteShell isSignedIn accountLink={<AccountMenu />} footer={FooterPlacements.DESKTOP_ONLY}>
      {children}
      <FeedbackTab />
    </SiteShell>
  )
}
