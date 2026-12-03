'use client'

import { motion } from 'motion/react'
import Link from 'next/link'
import { GiftIcon, LinkIcon, EditIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { BY_HAND_ADD_GIFT_INTENT, DEFAULT_ADD_GIFT_INTENT } from '@/features/add-gift/add-gift'
import type { AddGiftIntent } from '@/features/add-gift/add-gift'
import { AppPaths } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { bob, land } from '@/lib/motion'

interface EditorEmptyStateProps {
  onAddGift: (intent: AddGiftIntent) => void
}

export function EditorEmptyState({ onAddGift }: EditorEmptyStateProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <section className="mx-auto flex w-full max-w-form flex-col items-center gap-3.5 px-3 pt-8 text-center">
      <EmptySlot kicker={t('lists.editor.empty_kicker')} />
      <h2 className="text-2xl leading-7">{t('lists.editor.empty_title')}</h2>
      <p className="text-[15px] leading-[22px] text-muted-foreground">
        {t('lists.editor.empty_description')}
      </p>
      <Button
        className="w-full"
        onClick={() => {
          onAddGift(DEFAULT_ADD_GIFT_INTENT)
        }}
      >
        <LinkIcon />
        {t('lists.editor.empty_paste_link')}
      </Button>
      <Button
        variant="ghost"
        className="w-full"
        onClick={() => {
          onAddGift(BY_HAND_ADD_GIFT_INTENT)
        }}
      >
        <EditIcon />
        {t('lists.editor.empty_by_hand')}
      </Button>
      <Link
        href={AppPaths.BROWSE}
        className="touch-target w-fit text-sm font-bold text-brand underline underline-offset-4"
      >
        {t('lists.editor.empty_ideas')}
      </Link>
    </section>
  )
}

interface EmptySlotProps {
  kicker: string
}

function EmptySlot({ kicker }: EmptySlotProps): React.JSX.Element {
  return (
    <div aria-hidden="true" className="relative h-[170px] w-[200px]">
      <motion.span
        {...bob}
        className="absolute top-10 left-11 h-24 w-28 rounded-[14px] border-[3px] border-dashed border-muted-foreground"
      />
      <motion.span {...land} className="absolute top-[52px] left-[62px] inline-flex text-ink">
        <GiftIcon className="size-[76px]" />
      </motion.span>
      <span className="absolute top-1.5 -right-3 rotate-[8deg] font-hand text-2xl font-semibold text-hand">
        {kicker}
      </span>
    </div>
  )
}
