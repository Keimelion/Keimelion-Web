import { BookIcon, LinkIcon, ListIcon, LockIcon, PlateIcon } from '@/components/icons'
import type { LineIconProps } from '@/components/icons'
import { AppPaths } from '@/lib/app-paths'
import type { MessageId } from '@/lib/i18n/messages'

export const LegalPages = {
  NOTICE: 'notice',
  TERMS: 'terms',
  PRIVACY: 'privacy',
  AFFILIATE_LINKS: 'affiliate-links',
  COOKIES: 'cookies',
} as const

export type LegalPage = (typeof LegalPages)[keyof typeof LegalPages]

export const LEGAL_PAGES: readonly LegalPage[] = Object.values(LegalPages)

export const LEGAL_CONTACT_EMAIL = 'hello@keimelion.app'
export const LEGAL_VERSION = '1.0'
export const LEGAL_LAST_UPDATED = '[LAST_UPDATED]'

interface LegalPageDetails {
  path: string
  titleId: MessageId
  kickerId: MessageId
  descriptionId: MessageId
  icon: React.ComponentType<LineIconProps>
}

export const LEGAL_PAGE_DETAILS: Readonly<Record<LegalPage, LegalPageDetails>> = {
  [LegalPages.NOTICE]: {
    path: AppPaths.LEGAL_NOTICE,
    titleId: 'common.footer.legal_notice',
    kickerId: 'legal.notice.kicker',
    descriptionId: 'legal.notice.description',
    icon: BookIcon,
  },
  [LegalPages.TERMS]: {
    path: AppPaths.TERMS_OF_USE,
    titleId: 'common.footer.terms_of_use',
    kickerId: 'legal.terms.kicker',
    descriptionId: 'legal.terms.description',
    icon: ListIcon,
  },
  [LegalPages.PRIVACY]: {
    path: AppPaths.PRIVACY,
    titleId: 'common.footer.privacy',
    kickerId: 'legal.privacy.kicker',
    descriptionId: 'legal.privacy.description',
    icon: LockIcon,
  },
  [LegalPages.AFFILIATE_LINKS]: {
    path: AppPaths.AFFILIATE_LINKS,
    titleId: 'common.footer.affiliate_links',
    kickerId: 'legal.affiliate_links.kicker',
    descriptionId: 'legal.affiliate_links.description',
    icon: LinkIcon,
  },
  [LegalPages.COOKIES]: {
    path: AppPaths.COOKIES,
    titleId: 'common.footer.cookies',
    kickerId: 'legal.cookies.kicker',
    descriptionId: 'legal.cookies.description',
    icon: PlateIcon,
  },
}

export function isLegalPage(value: string): value is LegalPage {
  return (LEGAL_PAGES as readonly string[]).includes(value)
}
