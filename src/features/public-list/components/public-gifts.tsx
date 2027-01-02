'use client'

import { motion } from 'motion/react'
import { EmptyState } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import { GiftGrid } from '@/features/public-list/components/gift-grid'
import type { GiftCardMode } from '@/features/public-list/gift-card-view'
import type { PublicList } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'
import { pageIn, useShouldReduceMotion } from '@/lib/motion'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'

interface PublicGiftsProps {
  list: PublicList
  paper: OccasionPaper
  visibleItems: PublicList['items']
  mode: GiftCardMode
  onShowAll: () => void
}

export function PublicGifts({
  list,
  paper,
  visibleItems,
  mode,
  onShowAll,
}: PublicGiftsProps): React.JSX.Element {
  const t = useTranslate()
  const shouldReduceMotion = useShouldReduceMotion()
  if (list.items.length === 0) {
    return (
      <EmptyState
        title={t('public_list.empty.title')}
        description={t('public_list.empty.description')}
        action={null}
      />
    )
  }
  return (
    <>
      <GiftGrid items={visibleItems} paper={paper} mode={mode} />
      {visibleItems.length === 0 ? (
        <motion.div {...(shouldReduceMotion ? {} : pageIn)}>
          <EmptyState
            title={t('public_list.filters.empty_title')}
            description={t('public_list.filters.empty_description')}
            action={<Button onClick={onShowAll}>{t('public_list.filters.show_all')}</Button>}
          />
        </motion.div>
      ) : null}
    </>
  )
}
