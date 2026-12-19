'use client'

import { motion } from 'motion/react'
import { ThumbSizes } from '@/components/shared/thumb'
import { WrappedGift, WrappedGiftModes } from '@/components/shared/wrapped-gift'
import { ItemThumb } from '@/features/public-list/components/item-thumb'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'
import { land } from '@/lib/motion'
import { getGiftPattern } from '@/lib/occasions/gift-pattern'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'

interface ReservedConfirmationTitleProps {
  listItem: PublicListItem
  paper: OccasionPaper
  reserverName: string | null
}

export function ReservedConfirmationTitle({
  listItem,
  paper,
  reserverName,
}: ReservedConfirmationTitleProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <span className="flex flex-col items-center gap-2.5 pt-1.5 text-center">
      <motion.span aria-hidden="true" className="block" {...land}>
        <WrappedGift
          paper={paper}
          pattern={getGiftPattern(listItem.id)}
          mode={WrappedGiftModes.STATIC}
          onDone={ignoreDone}
        >
          <ItemThumb listItem={listItem} size={ThumbSizes.LG} />
        </WrappedGift>
      </motion.span>
      <span className="font-hand text-[30px] leading-7 font-semibold text-hand">
        {reserverName === null
          ? t('reserve.done.kicker')
          : t('reserve.done.kicker_named', { name: reserverName })}
      </span>
      <span className="block text-[26px] leading-[30px] wrap-anywhere">
        {t('reserve.done.title', { gift: listItem.name })}
      </span>
    </span>
  )
}

function ignoreDone(): void {
  return undefined
}
