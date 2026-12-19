'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { CheckIcon } from '@/components/icons'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { PaperEdge } from '@/components/shared/paper-edge'
import { Button } from '@/components/ui/button'
import { getPriceRange } from '@/features/examples/examples'
import { translateListKicker } from '@/features/public-list/public-list'
import type { PublicList } from '@/features/public-list/public-list'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getOccasionPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'

interface ExampleCardProps {
  list: PublicList
  occasion: OccasionTypeSummaryParsed | null
  isSelecting: boolean
  isStarting: boolean
  onStart: () => void
  onChooseGifts: () => void
}

export function ExampleCard({
  list,
  occasion,
  isSelecting,
  isStarting,
  onStart,
  onChooseGifts,
}: ExampleCardProps): React.JSX.Element {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const paper = getOccasionPaper(occasion?.slug ?? null)
  const priceRange = getPriceRange(list.items)
  const details = [
    t('examples.card.gift_count', { count: list.items.length }),
    priceRange === null
      ? null
      : t('examples.card.price_range', {
          min: formatPrice(priceRange.min, priceRange.currency),
          max: formatPrice(priceRange.max, priceRange.currency),
        }),
  ].filter((detail) => detail !== null)
  return (
    <section className="flex min-w-0 flex-col overflow-hidden rounded-card bg-raised shadow-card">
      <div
        className={cn(
          'relative flex flex-col gap-1.5 px-5 pt-5 pb-8 text-ink',
          OCCASION_PAPER_CLASS_NAMES[paper].paper,
        )}
      >
        <p className="flex items-center gap-2 font-mono text-label uppercase">
          <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} className="size-5" />
          {translateListKicker({ isInspiration: true, occasion }, t)}
        </p>
        <h1 className="text-display-m">{list.title}</h1>
        <span className="absolute inset-x-0 bottom-0 h-3">
          <PaperEdge occasionSlug={occasion?.slug ?? null} />
        </span>
      </div>
      <div className="flex flex-col gap-3 p-5">
        {list.description === null ? null : (
          <p className="text-[15px] leading-[22px]">{list.description}</p>
        )}
        <p className="font-mono text-xs text-muted-foreground">
          {details.join(t('common.separator'))}
        </p>
        <Button className="w-full" isLoading={isStarting} onClick={onStart}>
          {t('examples.card.start')}
        </Button>
        {list.items.length === 0 ? null : (
          <Button
            variant="ghost"
            className="w-full"
            aria-pressed={isSelecting}
            onClick={onChooseGifts}
          >
            {isSelecting ? <CheckIcon /> : null}
            {t('examples.card.choose_gifts')}
          </Button>
        )}
      </div>
    </section>
  )
}
