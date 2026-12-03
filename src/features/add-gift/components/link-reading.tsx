'use client'

import { motion } from 'motion/react'
import { BowIcon } from '@/components/icons'
import { THUMB_PREVIEW_BOX_CLASS_NAME } from '@/components/shared/thumb'
import { Skeleton } from '@/components/ui/skeleton'
import { useTranslate } from '@/lib/i18n/use-translate'
import { wiggle } from '@/lib/motion'

export function LinkReading(): React.JSX.Element {
  const t = useTranslate()
  return (
    <div role="status" className="flex min-w-0 flex-col gap-4">
      <div aria-hidden="true" className="flex gap-3 rounded-[18px] bg-sunken p-3 lg:gap-5 lg:p-4">
        <Skeleton className={THUMB_PREVIEW_BOX_CLASS_NAME} />
        <div className="flex flex-1 flex-col gap-2.5 pt-1.5">
          <Skeleton className="h-3.5 w-[90%] rounded-pill" />
          <Skeleton className="h-3 w-3/5 rounded-pill" />
          <Skeleton className="h-3 w-2/5 rounded-pill" />
        </div>
      </div>
      <div className="flex flex-col items-center gap-1.5 text-center">
        <motion.span aria-hidden="true" className="inline-flex text-brand" {...wiggle}>
          <BowIcon className="size-9" />
        </motion.span>
        <span className="font-hand text-2xl font-semibold text-hand">
          {t('add_gift.reading.title')}
        </span>
        <span className="text-small text-muted-foreground">
          {t('add_gift.reading.description')}
        </span>
      </div>
    </div>
  )
}
