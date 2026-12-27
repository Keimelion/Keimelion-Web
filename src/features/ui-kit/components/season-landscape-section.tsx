'use client'

import { SeasonLandscape } from '@/features/lists/components/season-landscape'
import { Seasons } from '@/features/lists/season'
import type { Season } from '@/features/lists/season'
import { SKY_CLASS_NAMES } from '@/features/lists/season-sky'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'
import { KitSection } from './kit-section'

const SEASON_LABEL_IDS: Readonly<Record<Season, MessageId>> = {
  [Seasons.WINTER]: 'dev.kit.landscapes.winter',
  [Seasons.SPRING]: 'dev.kit.landscapes.spring',
  [Seasons.SUMMER]: 'dev.kit.landscapes.summer',
  [Seasons.AUTUMN]: 'dev.kit.landscapes.autumn',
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
              <SeasonLandscape season={season} isMainGroupVisible className="w-full" />
            </div>
          </li>
        ))}
      </ul>
    </KitSection>
  )
}
