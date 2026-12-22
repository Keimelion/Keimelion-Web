import { BottomBar } from '@/components/shared/bottom-bar'
import { GuestHeaderActions } from '@/components/shared/guest-header-actions'
import { SiteFooter } from '@/components/shared/site-footer'
import { TopNav } from '@/components/shared/top-nav'
import { cn } from '@/lib/utils'
import { BrandHeader } from './brand-header'

export const FooterPlacements = {
  EVERYWHERE: 'everywhere',
  DESKTOP_ONLY: 'desktop-only',
} as const

export type FooterPlacement = (typeof FooterPlacements)[keyof typeof FooterPlacements]

const FOOTER_CLASS_NAMES: Readonly<Record<FooterPlacement, string | undefined>> = {
  [FooterPlacements.EVERYWHERE]: undefined,
  [FooterPlacements.DESKTOP_ONLY]: 'hidden lg:block',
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
    <div className={cn('flex min-h-screen flex-col', isSignedIn && 'pb-bottom-bar lg:pb-0')}>
      <BrandHeader
        isLogoCentered={isSignedIn}
        action={isSignedIn ? null : <GuestHeaderActions />}
        className="lg:hidden"
      />
      <TopNav isSignedIn={isSignedIn} accountLink={accountLink} />
      <main
        className={cn(
          'mx-auto flex w-full flex-1 flex-col px-4 md:max-w-tablet lg:max-w-desktop lg:px-12 lg:pb-12',
          isSignedIn ? 'pb-8 max-lg:has-[.fab-slot]:pb-22' : 'pb-22',
        )}
      >
        {children}
      </main>
      <SiteFooter
        className={FOOTER_CLASS_NAMES[footer]}
        hasAffiliateNote={hasAffiliateNote}
        hasFeedbackTab={isSignedIn}
      />
      {isSignedIn ? <BottomBar /> : null}
    </div>
  )
}
