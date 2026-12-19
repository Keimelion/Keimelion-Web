'use client'

import { ScrollSpyNav } from '@/components/shared/scroll-spy-nav'
import type { ScrollSpySection } from '@/components/shared/scroll-spy-nav'
import { LEGAL_PAGES, LEGAL_PAGE_DETAILS } from '@/features/legal/legal-pages'
import { useTranslate } from '@/lib/i18n/use-translate'

interface LegalNavProps {
  trailing: React.ReactNode
}

export function LegalNav({ trailing }: LegalNavProps): React.JSX.Element {
  const t = useTranslate()
  const sections: readonly ScrollSpySection[] = LEGAL_PAGES.map((page) => ({
    id: page,
    label: t(LEGAL_PAGE_DETAILS[page].titleId),
    icon: LEGAL_PAGE_DETAILS[page].icon,
    path: null,
  }))
  return (
    <ScrollSpyNav
      label={t('legal.nav_label')}
      sections={sections}
      initialSectionId={null}
      trailing={trailing}
    />
  )
}
