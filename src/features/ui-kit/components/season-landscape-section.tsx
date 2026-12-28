'use client'

import { useState } from 'react'
import { Chip } from '@/components/shared/chip'
import { SeasonLandscape } from '@/features/lists/components/season-landscape'
import { OCCASION_SKY_CLASS_NAMES } from '@/features/lists/occasion-sky'
import { Seasons } from '@/features/lists/season'
import type { Season } from '@/features/lists/season'
import { SKY_CLASS_NAMES } from '@/features/lists/season-sky'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { OccasionSlugs } from '@/lib/occasions/occasion-paper'
import type { OccasionSlug } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'
import { KitSection } from './kit-section'

const SEASON_LABEL_IDS: Readonly<Record<Season, MessageId>> = {
  [Seasons.WINTER]: 'dev.kit.landscapes.winter',
  [Seasons.SPRING]: 'dev.kit.landscapes.spring',
  [Seasons.SUMMER]: 'dev.kit.landscapes.summer',
  [Seasons.AUTUMN]: 'dev.kit.landscapes.autumn',
}

const OCCASION_LABEL_IDS: Readonly<Record<OccasionSlug, MessageId>> = {
  [OccasionSlugs.WEDDING]: 'dev.kit.landscapes.wedding',
  [OccasionSlugs.BIRTH]: 'dev.kit.landscapes.birth',
  [OccasionSlugs.FIRST_HOME]: 'dev.kit.landscapes.first_home',
  [OccasionSlugs.BIRTHDAY]: 'dev.kit.landscapes.birthday',
  [OccasionSlugs.OTHER]: 'dev.kit.landscapes.other',
}

export function SeasonLandscapeSection(): React.JSX.Element {
  const t = useTranslate()
  return (
    <KitSection title={t('dev.kit.landscapes.title')} kicker={t('dev.kit.landscapes.kicker')}>
      <ul className="flex flex-col gap-6">
        {Object.values(Seasons).map((season) => (
          <li key={season} className="flex flex-col gap-2">
            <h3 className="text-title">{t(SEASON_LABEL_IDS[season])}</h3>
            <div
              className={cn(
                'relative h-[330px] overflow-hidden rounded-card min-[761px]:h-[456px]',
                SKY_CLASS_NAMES[season],
              )}
            >
              <SeasonLandscape
                season={season}
                occasionSlug={null}
                isMainGroupVisible
                className="w-full"
              />
            </div>
          </li>
        ))}
      </ul>
      <OccasionLandscapes />
    </KitSection>
  )
}

function OccasionLandscapes(): React.JSX.Element {
  const t = useTranslate()
  const [occasionSlug, setOccasionSlug] = useState<OccasionSlug>(OccasionSlugs.WEDDING)
  return (
    <div className="mt-6 flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {Object.values(OccasionSlugs).map((slug) => (
          <Chip
            key={slug}
            isSelected={slug === occasionSlug}
            aria-pressed={slug === occasionSlug}
            onClick={() => {
              setOccasionSlug(slug)
            }}
          >
            {t(OCCASION_LABEL_IDS[slug])}
          </Chip>
        ))}
      </div>
      <div
        className={cn(
          'relative h-[330px] overflow-hidden rounded-card min-[761px]:h-[456px]',
          OCCASION_SKY_CLASS_NAMES[occasionSlug],
        )}
      >
        <SeasonLandscape
          season={Seasons.WINTER}
          occasionSlug={occasionSlug}
          isMainGroupVisible
          className="w-full"
        />
      </div>
    </div>
  )
}
