import { GuestLoginLink } from '@/components/shared/guest-login-link'
import { TopNavLink } from '@/components/shared/top-nav'
import { AppPaths } from '@/lib/app-paths'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function GuestHeaderActions(): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <div className="flex items-center gap-4">
      <nav aria-label={t('common.nav.label')}>
        <TopNavLink href={AppPaths.INSPIRATION}>{t('common.nav.inspiration')}</TopNavLink>
      </nav>
      <GuestLoginLink />
    </div>
  )
}
