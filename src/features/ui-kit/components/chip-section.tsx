'use client'

import { useState } from 'react'
import { Chip, ChipLink } from '@/components/shared/chip'
import { FilterBar, FilterPill, FilterPillRow, FilterSelect } from '@/components/shared/filter-bar'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import { Tag, TagTones } from '@/components/shared/tag'
import { AppPaths } from '@/lib/app-paths'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { OccasionShapes } from '@/lib/occasions/occasion-shape'
import { KitSection } from './kit-section'
import { KitSpecimen } from './kit-specimen'

const FILTER_IDS = ['all', 'available', 'under_50'] as const

const SORT_LABEL_IDS = {
  popular: 'browse.sort.popular',
  newest: 'browse.sort.newest',
} as const satisfies Record<string, MessageId>

type SortId = keyof typeof SORT_LABEL_IDS

type FilterId = (typeof FILTER_IDS)[number]

const FILTER_LABEL_IDS: Readonly<Record<FilterId, MessageId>> = {
  all: 'dev.kit.chips.all',
  available: 'dev.kit.chips.available',
  under_50: 'dev.kit.chips.under_50',
}

const FILTER_COLOR_CLASS_NAMES: Readonly<Record<FilterId, string>> = {
  all: 'bg-surface dark:bg-sunken',
  available: 'bg-paper-mint',
  under_50: 'bg-paper-rose',
}

export function ChipSection(): React.JSX.Element {
  const t = useTranslate()
  const [activeFilter, setActiveFilter] = useState<FilterId>('all')
  const [sort, setSort] = useState<SortId>('popular')
  const [isWeddingSelected, setIsWeddingSelected] = useState(false)
  return (
    <KitSection title={t('dev.kit.chips.title')} kicker={null}>
      <KitSpecimen label={t('dev.kit.chips.filters')}>
        {FILTER_IDS.map((filterId) => (
          <Chip
            key={filterId}
            isSelected={activeFilter === filterId}
            onClick={() => {
              setActiveFilter(filterId)
            }}
          >
            {t(FILTER_LABEL_IDS[filterId])}
          </Chip>
        ))}
        <Chip
          isSelected={isWeddingSelected}
          onClick={() => {
            setIsWeddingSelected((isSelected) => !isSelected)
          }}
        >
          <OccasionIcon shape={OccasionShapes.FLOWER} />
          {t('dev.kit.occasions.wedding')}
        </Chip>
        <Chip isSelected={false} disabled>
          {t('dev.kit.chips.disabled')}
        </Chip>
      </KitSpecimen>
      <KitSpecimen label={t('dev.kit.chips.filter_bar')}>
        <FilterBar className="mt-0 lg:mt-0">
          <FilterPillRow label={t('dev.kit.chips.filter_bar')} selectionKey={activeFilter}>
            {FILTER_IDS.map((filterId) => (
              <FilterPill
                key={filterId}
                isSelected={activeFilter === filterId}
                colorClassName={FILTER_COLOR_CLASS_NAMES[filterId]}
                onClick={() => {
                  setActiveFilter(filterId)
                }}
              >
                {t(FILTER_LABEL_IDS[filterId])}
              </FilterPill>
            ))}
          </FilterPillRow>
          <FilterSelect<SortId>
            label={t('browse.sort.title')}
            value={sort}
            options={[
              { value: 'popular', label: t(SORT_LABEL_IDS.popular) },
              { value: 'newest', label: t(SORT_LABEL_IDS.newest) },
            ]}
            onValueChange={setSort}
          />
        </FilterBar>
      </KitSpecimen>
      <KitSpecimen label={t('dev.kit.chips.page_links')}>
        <ChipLink href={AppPaths.TERMS_OF_USE} isCurrent={false}>
          {t('common.footer.terms_of_use')}
        </ChipLink>
        <ChipLink href={AppPaths.PRIVACY} isCurrent>
          {t('common.footer.privacy')}
        </ChipLink>
      </KitSpecimen>
      <KitSpecimen label={t('dev.kit.chips.tags')}>
        <Tag tone={TagTones.BRAND}>{t('dev.kit.chips.kitchen')}</Tag>
        <Tag tone={TagTones.BRAND}>{t('dev.kit.chips.under_50')}</Tag>
        <Tag tone={TagTones.NEUTRAL} className="max-w-40">
          {t('dev.kit.cards.long_name')}
        </Tag>
      </KitSpecimen>
      <KitSpecimen label={t('dev.kit.chips.status_tags')}>
        <Tag tone={TagTones.SUCCESS}>{t('dev.kit.chips.status_reserved')}</Tag>
        <Tag tone={TagTones.WARNING}>{t('dev.kit.chips.status_expired')}</Tag>
        <Tag tone={TagTones.DANGER}>{t('dev.kit.chips.status_unavailable')}</Tag>
      </KitSpecimen>
    </KitSection>
  )
}
