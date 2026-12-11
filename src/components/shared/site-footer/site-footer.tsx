import Link from 'next/link'
import { BowLogo, BowLogoTones } from '@/components/shared/bow-logo'
import { FeedbackLink } from '@/components/shared/feedback-link'
import { AppPaths } from '@/lib/app-paths'
import { DEFAULT_FEEDBACK_REQUEST } from '@/lib/feedback'
import type { MessageId } from '@/lib/i18n/messages'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { cn } from '@/lib/utils'
import { AffiliateNote } from './affiliate-note'

interface FooterLink {
  href: string
  labelId: MessageId
}

const FOOTER_LINKS: readonly FooterLink[] = [
  { href: AppPaths.LEGAL, labelId: 'common.footer.legal' },
]

const FOOTER_LINK_CLASS_NAME = 'touch-target underline-offset-4 hover:underline'

interface SiteFooterProps {
  className?: string | undefined
  hasAffiliateNote?: boolean
}

export async function SiteFooter({
  className,
  hasAffiliateNote = false,
}: SiteFooterProps): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <footer className={cn('bg-footer text-on-footer', className)}>
      <div className="mx-auto flex w-full flex-col gap-2.5 px-[18px] pt-[22px] pb-[34px] md:max-w-tablet lg:max-w-desktop lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:px-12 lg:py-7">
        <Link href={AppPaths.HOME} className="touch-target w-fit rounded-pill text-xl">
          <BowLogo tone={BowLogoTones.ON_FOOTER} hasWordmark />
          <span className="sr-only">{t('common.nav.home_link')}</span>
        </Link>
        {hasAffiliateNote ? (
          <p className="hidden min-w-0 text-[13px] leading-5 lg:block">
            <AffiliateNote />
          </p>
        ) : null}
        <nav className="shrink-0" aria-label={t('common.footer.legal_label')}>
          <ul className="flex flex-wrap gap-x-1.5 gap-y-2 text-small lg:gap-x-[22px] lg:text-sm">
            {FOOTER_LINKS.map((link) => (
              <li key={link.href} className="flex gap-x-1.5">
                <Link href={link.href} className={FOOTER_LINK_CLASS_NAME}>
                  {t(link.labelId)}
                </Link>
                <span aria-hidden="true" className="lg:hidden">
                  ·
                </span>
              </li>
            ))}
            <li>
              <FeedbackLink request={DEFAULT_FEEDBACK_REQUEST} className={FOOTER_LINK_CLASS_NAME}>
                {t('common.footer.feedback')}
              </FeedbackLink>
            </li>
          </ul>
        </nav>
        <p
          className={cn(
            'font-mono text-[11px] text-on-footer-muted lg:text-xs',
            hasAffiliateNote && 'lg:hidden',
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
