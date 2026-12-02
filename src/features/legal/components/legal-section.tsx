import { Card } from '@/components/ui/card'
import { LegalDocument } from '@/features/legal/components/legal-document'
import { LEGAL_PAGE_DETAILS } from '@/features/legal/legal-pages'
import type { LegalPage } from '@/features/legal/legal-pages'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { cn } from '@/lib/utils'

interface LegalSectionProps {
  page: LegalPage
  isShownOnMobile: boolean
}

export async function LegalSection({
  page,
  isShownOnMobile,
}: LegalSectionProps): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  const titleId = `${page}-title`
  return (
    <section
      id={page}
      aria-labelledby={titleId}
      className={cn('scroll-mt-6', !isShownOnMobile && 'max-lg:hidden')}
    >
      <Card className="flex flex-col gap-3.5 max-lg:rounded-none max-lg:bg-transparent max-lg:shadow-none lg:gap-4 lg:px-8 lg:py-7">
        <div className="flex flex-col-reverse lg:flex-row lg:flex-wrap lg:items-baseline lg:gap-x-2.5">
          <h2 id={titleId} className="text-[32px] leading-9 lg:text-[28px] lg:leading-8">
            {t(LEGAL_PAGE_DETAILS[page].titleId)}
          </h2>
          <p className="font-hand text-2xl leading-6 font-semibold text-hand">
            {t(LEGAL_PAGE_DETAILS[page].kickerId)}
          </p>
        </div>
        <LegalDocument page={page} />
      </Card>
    </section>
  )
}
