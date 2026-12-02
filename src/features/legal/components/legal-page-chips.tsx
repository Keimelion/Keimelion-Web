'use client'

import { useEffect, useRef } from 'react'
import { ChipLink } from '@/components/shared/chip'
import { LEGAL_PAGES, LEGAL_PAGE_DETAILS } from '@/features/legal/legal-pages'
import type { LegalPage } from '@/features/legal/legal-pages'
import { useTranslate } from '@/lib/i18n/use-translate'

const CURRENT_CHIP_SELECTOR = '[aria-current="page"]'

interface LegalPageChipsProps {
  currentPage: LegalPage
}

export function LegalPageChips({ currentPage }: LegalPageChipsProps): React.JSX.Element {
  const t = useTranslate()
  const listRef = useRef<HTMLUListElement>(null)
  useEffect(() => {
    listRef.current
      ?.querySelector(CURRENT_CHIP_SELECTOR)
      ?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [currentPage])
  return (
    <nav aria-label={t('legal.nav_label')} className="-mx-4 lg:hidden">
      <ul ref={listRef} className="flex gap-1.5 overflow-x-auto px-4 py-1.5">
        {LEGAL_PAGES.map((page) => (
          <li key={page} className="shrink-0">
            <ChipLink
              href={LEGAL_PAGE_DETAILS[page].path}
              isCurrent={page === currentPage}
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
