'use client'

import { Breadcrumb } from '@/components/shared/breadcrumb'
import type { BreadcrumbLink } from '@/components/shared/breadcrumb'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { OccasionStage } from '@/features/lists/components/occasion-stage'
import { STAGE_TITLE_CLASS_NAME } from '@/features/lists/components/occasion-stage-styles'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getOccasionPaper, toKnownOccasionSlug } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'

interface InspirationHeroProps {
  title: string
  occasionSlug: string
  breadcrumbLinks: readonly BreadcrumbLink[]
  titleRef: React.RefObject<HTMLHeadingElement | null>
}

export function InspirationHero({
  title,
  occasionSlug,
  breadcrumbLinks,
  titleRef,
}: InspirationHeroProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <OccasionStage
      occasionSlug={toKnownOccasionSlug(occasionSlug)}
      className="pb-[208px] [--landscape-top:0px] min-[761px]:min-h-[380px] min-[761px]:pb-[110px] lg:pb-[158px] xl:px-12"
    >
      <Breadcrumb
        label={t('inspiration.breadcrumb.label')}
        links={breadcrumbLinks}
        icon={<OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[getOccasionPaper(occasionSlug)]} />}
        className="mb-3"
      />
      <p className="font-hand text-[29px] leading-8 font-bold text-hand-on-paper min-[761px]:text-[34px] min-[761px]:leading-[38px]">
        {t('inspiration.list.kicker')}
      </p>
      <h1 ref={titleRef} className={STAGE_TITLE_CLASS_NAME}>
        {title}
      </h1>
    </OccasionStage>
  )
}
