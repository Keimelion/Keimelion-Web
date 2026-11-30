import { SiteShell } from '@/components/shared/site-shell'
import { hasServerSession } from '@/data-access/_shared/auth-storage/server-session'
import { AccountMenu } from '@/features/account/components/account-menu'
import { EmailVerificationGraceBanner } from '@/features/auth/components/email-verification-grace-banner'

export default async function SignedInLayout({
  children,
}: {
  children: React.ReactNode
}): Promise<React.JSX.Element> {
  const isSignedIn = await hasServerSession()
  return (
    <SiteShell isSignedIn={isSignedIn} accountMenu={<AccountMenu />} hasMobileFooter={false}>
      <EmailVerificationGraceBanner />
      {children}
    </SiteShell>
  )
}
