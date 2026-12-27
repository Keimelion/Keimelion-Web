import Link from 'next/link'
import { PageStage, StageTones } from '@/components/shared/page-stage'
import { WideScreenGiftArt } from '@/features/inspiration/components/wide-screen-gift-art'
import { buildStartListPath } from '@/features/lists/start-list-path'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { getOccasionPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'

interface InspirationStageProps {
  occasionSlug: string | null
  occasionTypeId: string | null
  isSignedIn: boolean
  kicker: string
  title: string
  children: React.ReactNode
}

export async function InspirationStage({
  occasionSlug,
  occasionTypeId,
  isSignedIn,
  kicker,
  title,
  children,
}: InspirationStageProps): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  const paper = getOccasionPaper(occasionSlug)
  return (
    <PageStage
      tone={StageTones.PAPER}
      colorClassName={OCCASION_PAPER_CLASS_NAMES[paper].paper}
      className="pt-3 pb-9 lg:pt-6 lg:pb-[72px]"
    >
      <header className="relative flex items-center justify-between gap-10 xl:min-h-[340px]">
        <div className="flex max-w-[690px] min-w-0 flex-col gap-2 lg:gap-3">
          <p className="font-hand text-2xl leading-6 font-semibold text-hand-on-paper lg:text-kicker">
            {kicker}
          </p>
          <h1 className="text-[34px] leading-9 text-balance lg:text-[66px] lg:leading-[66px]">
            {title}
          </h1>
          {children}
          <p className="text-[15px]">
            {t('inspiration.index.decided')}{' '}
            <Link
              href={buildStartListPath({ occasionTypeId, isSignedIn })}
              className="touch-target rounded-sm font-bold text-hand-on-paper underline underline-offset-4 outline-none focus-ring"
            >
              {t('inspiration.index.blank_page')}
            </Link>
          </p>
        </div>
        <WideScreenGiftArt occasionSlug={occasionSlug} stagePaper={paper} />
      </header>
    </PageStage>
  )
}
