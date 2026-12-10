'use client'

import { motion } from 'motion/react'
import { BowIcon, CheckIcon, PlusIcon } from '@/components/icons'
import { WrappedGiftModes } from '@/components/shared/wrapped-gift'
import type { WrappedGiftMode } from '@/components/shared/wrapped-gift'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { InMyListTag } from '@/features/browse/components/in-my-list-tag'
import { GiftMeta } from '@/features/public-list/components/gift-meta'
import { GiftThumb } from '@/features/public-list/components/gift-thumb'
import { QuantityBars } from '@/features/public-list/components/quantity-bars'
import { GiftStatuses, resolveGiftView } from '@/features/public-list/gift-card-view'
import type {
  GiftCardMode,
  GiftSelectionMode,
  GiftStatus,
  GiftView,
} from '@/features/public-list/gift-card-view'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { MotionDurations, MotionEasings, useShouldReduceMotion } from '@/lib/motion'
import type { MotionPreset } from '@/lib/motion'
import { useLongPress } from '@/lib/use-long-press'
import { cn } from '@/lib/utils'

const JUST_RESERVED_TEXT_DELAY_S = 0.9
const JUST_RESERVED_TEXT_RISE_PX = 6

const JUST_RESERVED_ARRIVAL: MotionPreset = {
  initial: { opacity: 0, y: JUST_RESERVED_TEXT_RISE_PX },
  animate: { opacity: 1, y: 0 },
  transition: {
    duration: MotionDurations.M,
    delay: JUST_RESERVED_TEXT_DELAY_S,
    ease: MotionEasings.STANDARD,
  },
}

interface GiftCardProps {
  listItem: PublicListItem
  paper: OccasionPaper
  mode: GiftCardMode
}

export function GiftCard({ listItem, paper, mode }: GiftCardProps): React.JSX.Element {
  const view = resolveGiftView(listItem, mode)
  const selection = mode.kind === 'example' ? mode.selection : null
  const isInMyLists = mode.kind === 'example' && mode.isInMyLists(listItem)
  const longPress = useLongPress(
    mode.kind === 'example' && selection === null
      ? () => {
          mode.onLongPress(listItem)
        }
      : null,
  )
  return (
    <li
      {...longPress}
      className={cn(
        'relative flex min-w-0 items-center gap-3 rounded-[20px] bg-raised py-2.5 pr-3 pl-2.5 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:content-start lg:gap-x-3 lg:gap-y-1 lg:rounded-card lg:p-2.5 lg:shadow-card',
        view.status === GiftStatuses.RESERVED && 'opacity-(--reserved-opacity)',
        selection?.selectedIds.has(listItem.id) === true && 'outline-2 outline-ink',
      )}
    >
      <GiftThumb
        listItem={listItem}
        paper={paper}
        wrapMode={resolveWrapMode(view)}
        className="lg:col-span-2 lg:mb-1.5"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 lg:contents">
        {isInMyLists ? (
          <InMyListTag className="mb-0.5 w-fit lg:absolute lg:top-4 lg:left-4 lg:mb-0" />
        ) : null}
        <GiftDetails listItem={listItem} view={view} />
      </div>
      <div className="flex shrink-0 justify-end lg:order-5 lg:pr-1.5 lg:pb-1.5">
        <GiftAction listItem={listItem} view={view} mode={mode} />
      </div>
    </li>
  )
}

const UNWRAPPED_STATUSES: ReadonlySet<GiftStatus> = new Set([
  GiftStatuses.AVAILABLE,
  GiftStatuses.EXAMPLE,
])

function resolveWrapMode(view: GiftView): WrappedGiftMode | null {
  if (UNWRAPPED_STATUSES.has(view.status)) return null
  return view.isJustReserved ? WrappedGiftModes.WRAP : WrappedGiftModes.STATIC
}

interface GiftDetailsProps {
  listItem: PublicListItem
  view: GiftView
}

function GiftDetails({ listItem, view }: GiftDetailsProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <>
      <p className="text-[15px] leading-[19px] font-bold wrap-anywhere lg:order-1 lg:col-span-2 lg:px-1.5 lg:text-base">
        {listItem.name}
      </p>
      <GiftMeta
        listItem={listItem}
        shopUrl={view.shopUrl}
        className={cn(
          'lg:order-4 lg:self-center lg:px-1.5 lg:pb-1.5 lg:text-sm lg:text-ink',
          view.status === GiftStatuses.RESERVED && 'text-ink',
        )}
      />
      {listItem.creatorNote === null ? (
        <span aria-hidden="true" className="hidden lg:order-2 lg:col-span-2 lg:block lg:h-5" />
      ) : (
        <p className="font-hand text-[19px] leading-[18px] font-semibold text-hand wrap-anywhere lg:order-2 lg:col-span-2 lg:px-1.5 lg:text-xl lg:leading-5">
          {t('public_list.item.note', { note: listItem.creatorNote })}
        </p>
      )}
      {listItem.quantityDesired > 1 && view.status !== GiftStatuses.EXAMPLE ? (
        <QuantityBars
          wanted={listItem.quantityDesired}
          remaining={view.remaining}
          className="mt-1 lg:order-3 lg:col-span-2 lg:px-1.5"
        />
      ) : null}
    </>
  )
}

interface GiftActionProps {
  listItem: PublicListItem
  view: GiftView
  mode: GiftCardMode
}

function GiftAction({ listItem, view, mode }: GiftActionProps): React.JSX.Element {
  const t = useTranslate()
  const shouldReduceMotion = useShouldReduceMotion()
  switch (view.status) {
    case GiftStatuses.RESERVED:
      return (
        <p className="text-[13px] font-bold lg:text-sm">{t('public_list.item.already_reserved')}</p>
      )
    case GiftStatuses.YOURS:
      return (
        <motion.p
          className="font-hand text-xl leading-5 font-semibold text-hand"
          {...(view.isJustReserved && !shouldReduceMotion ? JUST_RESERVED_ARRIVAL : {})}
        >
          {t('public_list.item.you_reserved')}
        </motion.p>
      )
    case GiftStatuses.EXAMPLE:
      if (mode.kind === 'example' && mode.selection !== null) {
        return <GiftSelectBox listItem={listItem} selection={mode.selection} />
      }
      return (
        <Button
          variant="light"
          size="sm"
          onClick={
            mode.kind === 'example'
              ? () => {
                  mode.onAdd(listItem)
                }
              : undefined
          }
          className="shadow-[inset_0_0_0_1.5px_var(--brand)]"
        >
          {mode.kind === 'example' && mode.isInMyLists(listItem) ? <CheckIcon /> : <PlusIcon />}
          {t('public_list.example.add')}
          <span className="sr-only"> {listItem.name}</span>
        </Button>
      )
    case GiftStatuses.AVAILABLE:
      return (
        <Button
          size="sm"
          disabled={mode.kind !== 'live'}
          onClick={
            mode.kind === 'live'
              ? () => {
                  mode.onReserve(listItem)
                }
              : undefined
          }
          className="disabled:bg-brand disabled:text-on-brand disabled:opacity-55"
        >
          <BowIcon />
          {t('public_list.item.reserve')}
          <span className="sr-only"> {listItem.name}</span>
        </Button>
      )
    default:
      return view.status satisfies never
  }
}

interface GiftSelectBoxProps {
  listItem: PublicListItem
  selection: GiftSelectionMode
}

function GiftSelectBox({ listItem, selection }: GiftSelectBoxProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <label className="touch-target inline-flex cursor-pointer items-center gap-2 text-sm font-bold">
      <Checkbox
        checked={selection.selectedIds.has(listItem.id)}
        onCheckedChange={() => {
          selection.onToggle(listItem)
        }}
      />
      <span className="sr-only">{t('examples.selection.choose', { name: listItem.name })}</span>
    </label>
  )
}
