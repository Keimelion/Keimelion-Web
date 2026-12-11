import { LegalContact } from '@/features/legal/components/legal-contact'
import { LegalNav } from '@/features/legal/components/legal-nav'
import { LegalPageChips } from '@/features/legal/components/legal-page-chips'
import { LegalSection } from '@/features/legal/components/legal-section'
import { LEGAL_PAGES } from '@/features/legal/legal-pages'
import { getServerTranslate } from '@/lib/i18n/server-translate'

export async function LegalScreen(): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <div className="flex flex-col gap-3.5 py-4 lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start lg:gap-9 lg:py-8">
      <div className="flex flex-col gap-3 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:overflow-y-auto">
        <div className="flex flex-col">
          <p className="font-hand text-2xl leading-6 font-semibold text-hand lg:hidden">
            {t('legal.index_kicker')}
          </p>
          <h1 className="text-[30px] leading-[34px] lg:text-[34px] lg:leading-[38px]">
            {t('legal.title')}
          </h1>
        </div>
        <LegalNav trailing={<LegalContact className="mt-4" />} />
      </div>
      <div className="flex min-w-0 flex-col gap-5">
        <LegalPageChips />
        {LEGAL_PAGES.map((page) => (
          <LegalSection key={page} page={page} />
        ))}
        <LegalContact className="lg:hidden" />
      </div>
    </div>
  )
}
