import { AppLink } from '@/components/shared/app-link'
import { BowLogo, BowLogoTones } from '@/components/shared/bow-logo'
import { AppPaths } from '@/lib/app-paths'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { cn } from '@/lib/utils'

interface BrandHeaderProps {
  isLogoCentered: boolean
  action: React.ReactNode
  className?: string | undefined
}

export async function BrandHeader({
  isLogoCentered,
  action,
  className,
}: BrandHeaderProps): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <header
      data-site-header=""
      className={cn(
        'relative z-10 mx-auto grid h-13 w-full items-center gap-4 px-4 md:max-w-tablet lg:h-top-nav lg:max-w-desktop lg:px-12',
        isLogoCentered ? 'grid-cols-[1fr_auto_1fr]' : 'grid-cols-[auto_1fr]',
        className,
      )}
    >
      {isLogoCentered ? <span aria-hidden="true" /> : null}
      <AppLink href={AppPaths.HOME} className="touch-target rounded-pill text-xl lg:text-[22px]">
        <BowLogo tone={BowLogoTones.BRAND} hasWordmark />
        <span className="sr-only">{t('common.nav.home_link')}</span>
      </AppLink>
      {action === null ? null : <div className="flex items-center justify-self-end">{action}</div>}
    </header>
  )
}
