'use client'

import { ChipLink } from '@/components/shared/chip'
import { LEGAL_PAGES, LEGAL_PAGE_DETAILS } from '@/features/legal/legal-pages'
import { useTranslate } from '@/lib/i18n/use-translate'

export function LegalPageChips(): React.JSX.Element {
  const t = useTranslate()
  return (
    <nav aria-label={t('legal.nav_label')} className="-mx-4 lg:hidden">
      <ul className="flex gap-1.5 overflow-x-auto px-4 py-1.5">
        {LEGAL_PAGES.map((page) => (
          <li key={page} className="shrink-0">
            <ChipLink
              href={LEGAL_PAGE_DETAILS[page].path}
              isCurrent={false}
              className="h-8 px-3 text-[13px]"
            >
              {t(LEGAL_PAGE_DETAILS[page].titleId)}
            </ChipLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
