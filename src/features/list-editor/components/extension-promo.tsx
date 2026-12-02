'use client'

import { motion } from 'motion/react'
import Link from 'next/link'
import { BowIcon, CheckIcon, HeadphonesIcon, SearchIcon } from '@/components/icons'
import { Thumb, ThumbSizes } from '@/components/shared/thumb'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { AppPaths } from '@/lib/app-paths'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { land, seq } from '@/lib/motion'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'

const BOW_POP_POSITION = 3

interface PromoStep {
  titleId: MessageId
  bodyId: MessageId
}

const PROMO_STEPS: readonly PromoStep[] = [
  { titleId: 'lists.editor.promo_step_shop_title', bodyId: 'lists.editor.promo_step_shop_body' },
  { titleId: 'lists.editor.promo_step_bow_title', bodyId: 'lists.editor.promo_step_bow_body' },
  { titleId: 'lists.editor.promo_step_list_title', bodyId: 'lists.editor.promo_step_list_body' },
]

interface ExtensionPromoProps {
  listTitle: string
  onDismiss: () => void
}

export function ExtensionPromo({ listTitle, onDismiss }: ExtensionPromoProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <Card className="flex items-center gap-12 rounded-card p-10">
      <BrowserIllustration listTitle={listTitle} />
      <section className="flex min-w-0 flex-1 flex-col gap-[18px]">
        <p className="font-hand text-[26px] leading-none font-semibold text-hand">
          {t('lists.editor.promo_kicker')}
        </p>
        <h2 className="text-[30px] leading-[34px]">{t('lists.editor.promo_title')}</h2>
        <ol aria-label={t('lists.editor.promo_steps')} className="grid grid-cols-3 gap-[18px]">
          {PROMO_STEPS.map((step, position) => (
            <li key={step.titleId} className="flex flex-col items-start gap-1.5">
              <span
                aria-hidden="true"
                className="inline-flex size-7 items-center justify-center rounded-pill bg-brand font-mono text-sm text-on-brand"
              >
                {position + 1}
              </span>
              <span className="font-bold">{t(step.titleId)}</span>
              <span className="text-sm leading-5 text-muted-foreground">{t(step.bodyId)}</span>
            </li>
          ))}
        </ol>
        <PromoActions onDismiss={onDismiss} />
      </section>
    </Card>
  )
}

interface PromoActionsProps {
  onDismiss: () => void
}

function PromoActions({ onDismiss }: PromoActionsProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button asChild>
        <Link href={AppPaths.EXTENSION}>
          <BowIcon />
          {t('lists.editor.promo_get_extension')}
        </Link>
      </Button>
      <Button asChild variant="ghost">
        <Link href={AppPaths.BROWSE}>
          <SearchIcon />
          {t('lists.editor.promo_search_catalog')}
        </Link>
      </Button>
      <Button variant="ghost" className="shadow-none" onClick={onDismiss}>
        {t('lists.editor.promo_dismiss')}
      </Button>
    </div>
  )
}

interface BrowserIllustrationProps {
  listTitle: string
}

function BrowserIllustration({ listTitle }: BrowserIllustrationProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div
      aria-hidden="true"
      className="relative h-[260px] w-[420px] shrink-0 overflow-hidden rounded-[18px] bg-surface shadow-float"
    >
      <div className="flex h-10 items-center gap-2 bg-sunken px-3.5">
        <span className="size-2.5 rounded-pill bg-danger" />
        <span className="size-2.5 rounded-pill bg-warning" />
        <span className="size-2.5 rounded-pill bg-success" />
        <span className="ml-2.5 h-[22px] flex-1 rounded-pill bg-raised" />
        <motion.span
          {...seq(BOW_POP_POSITION)}
          className="inline-flex size-7 items-center justify-center rounded-lg bg-raised text-brand"
        >
          <BowIcon className="size-5" />
        </motion.span>
      </div>
      <div className="flex gap-4 p-[18px]">
        <Thumb
          kind="drawing"
          size={ThumbSizes.LG}
          paper={OccasionPapers.SKY}
          icon={HeadphonesIcon}
        />
        <div className="flex flex-col gap-2 pt-1.5">
          <span className="h-3.5 w-36 rounded-md bg-sunken" />
          <span className="h-3 w-24 rounded-md bg-sunken" />
        </div>
      </div>
      <motion.p
        {...land}
        className="absolute top-[52px] right-3.5 w-48 rounded-[14px] bg-inverse p-3 text-[13px] leading-[18px] text-on-inverse"
      >
        <span className="flex items-center gap-1 font-bold">
          {t('lists.editor.promo_added_to')}
          <CheckIcon className="size-3.5" />
        </span>
        <span className="line-clamp-2">{listTitle}</span>
      </motion.p>
    </div>
  )
}
