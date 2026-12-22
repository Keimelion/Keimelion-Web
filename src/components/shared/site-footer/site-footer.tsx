import { AppLink } from '@/components/shared/app-link'
import { BowLogo, BowLogoTones } from '@/components/shared/bow-logo'
import { AppPaths } from '@/lib/app-paths'
import type { MessageId } from '@/lib/i18n/messages'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { cn } from '@/lib/utils'

interface FooterLink {
  href: string
  labelId: MessageId
  isMobileOnly: boolean
}

const FOOTER_LINKS: readonly FooterLink[] = [
  { href: AppPaths.BROWSE, labelId: 'common.nav.browse', isMobileOnly: true },
  { href: AppPaths.LEGAL, labelId: 'common.footer.legal', isMobileOnly: false },
]

const FOOTER_LINK_CLASS_NAME = 'touch-target underline-offset-4 hover:underline'

interface SiteFooterProps {
  className?: string | undefined
  hasFeedbackTab?: boolean
}

export async function SiteFooter({
  className,
  hasFeedbackTab = false,
}: SiteFooterProps): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <footer className={cn('bg-footer text-on-footer', className)}>
      <div className="mx-auto flex w-full flex-col gap-2.5 px-[18px] pt-[22px] pb-[34px] md:max-w-tablet lg:grid lg:max-w-desktop lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-8 lg:px-12 lg:py-7">
        <AppLink href={AppPaths.HOME} className="touch-target w-fit rounded-pill text-xl">
          <BowLogo tone={BowLogoTones.ON_FOOTER} hasWordmark />
          <span className="sr-only">{t('common.nav.home_link')}</span>
        </AppLink>
        <nav className="shrink-0" aria-label={t('common.footer.links_label')}>
          <ul className="flex flex-wrap gap-x-4 gap-y-2 text-small lg:gap-x-[22px] lg:text-sm">
            {FOOTER_LINKS.map((link) => (
              <li key={link.href} className={link.isMobileOnly ? 'lg:hidden' : undefined}>
                <AppLink href={link.href} className={FOOTER_LINK_CLASS_NAME}>
                  {t(link.labelId)}
                </AppLink>
              </li>
            ))}
          </ul>
        </nav>
        <p
          className={cn(
            'font-mono text-[11px] text-on-footer-muted lg:justify-self-end lg:text-xs',
            hasFeedbackTab && 'lg:mr-40',
          )}
        >
          {t('common.footer.copyright', {
            year: String(new Date().getFullYear()),
            version: process.env.NEXT_PUBLIC_APP_VERSION ?? '',
          })}
        </p>
      </div>
    </footer>
  )
}
