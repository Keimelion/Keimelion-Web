import { AppLink } from '@/components/shared/app-link'
import { BowLogo, BowLogoTones } from '@/components/shared/bow-logo'
import { GuestLoginLink } from '@/components/shared/guest-login-link'
import { AppPaths } from '@/lib/app-paths'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { TopNavLink } from './top-nav-link'

interface TopNavProps {
  isSignedIn: boolean
  accountLink: React.ReactNode
}

export async function TopNav({ isSignedIn, accountLink }: TopNavProps): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <header className="hidden border-b border-rule lg:block">
      <div className="mx-auto flex h-top-nav w-full max-w-desktop items-center justify-between gap-6 px-12">
        <div className="flex items-center gap-10">
          <AppLink href={AppPaths.HOME} className="flex items-center rounded-pill text-[22px]">
            <BowLogo tone={BowLogoTones.BRAND} hasWordmark />
            <span className="sr-only">{t('common.nav.home_link')}</span>
          </AppLink>
          <nav aria-label={t('common.nav.label')} className="flex gap-7">
            {isSignedIn ? (
              <>
                <TopNavLink href={AppPaths.LISTS}>{t('common.nav.my_lists')}</TopNavLink>
                <TopNavLink href={AppPaths.BROWSE}>{t('common.nav.browse')}</TopNavLink>
              </>
            ) : null}
            <TopNavLink href={AppPaths.INSPIRATION}>{t('common.nav.inspiration')}</TopNavLink>
          </nav>
        </div>
        {isSignedIn ? accountLink : <GuestLoginLink />}
      </div>
    </header>
  )
}
