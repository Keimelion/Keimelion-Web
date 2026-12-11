import { BottomBar } from '@/components/shared/bottom-bar'
import { SiteFooter } from '@/components/shared/site-footer'
import { TopNav } from '@/components/shared/top-nav'
import { BrandHeader } from './brand-header'

export const FooterPlacements = {
  EVERYWHERE: 'everywhere',
  DESKTOP_ONLY: 'desktop-only',
  NONE: 'none',
} as const

export type FooterPlacement = (typeof FooterPlacements)[keyof typeof FooterPlacements]

const FOOTER_CLASS_NAMES: Readonly<Record<FooterPlacement, string | undefined>> = {
  [FooterPlacements.EVERYWHERE]: undefined,
  [FooterPlacements.DESKTOP_ONLY]: 'hidden lg:block',
  [FooterPlacements.NONE]: undefined,
}

interface SiteShellProps {
  isSignedIn: boolean
  accountLink: React.ReactNode
  footer: FooterPlacement
  hasAffiliateNote?: boolean
  children: React.ReactNode
}

export function SiteShell({
  isSignedIn,
  accountLink,
  footer,
  hasAffiliateNote = false,
  children,
}: SiteShellProps): React.JSX.Element {
  return (
    <div className="flex min-h-screen flex-col pb-bottom-bar lg:pb-0">
      <BrandHeader
        isLogoCentered
        hasPreferencePickers={!isSignedIn}
        action={null}
        className="lg:hidden"
      />
      <TopNav isSignedIn={isSignedIn} accountLink={accountLink} />
      <main className="mx-auto flex w-full flex-1 flex-col px-4 pb-22 md:max-w-tablet lg:max-w-desktop lg:px-12 lg:pb-12">
        {children}
      </main>
      {footer === FooterPlacements.NONE ? null : (
        <SiteFooter className={FOOTER_CLASS_NAMES[footer]} hasAffiliateNote={hasAffiliateNote} />
      )}
      <BottomBar isSignedIn={isSignedIn} />
    </div>
  )
}
