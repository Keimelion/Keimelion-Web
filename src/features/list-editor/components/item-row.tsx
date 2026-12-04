'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { motion } from 'motion/react'
import { DragHandleIcon } from '@/components/icons'
import { ThumbSizes } from '@/components/shared/thumb'
import { Button } from '@/components/ui/button'
import { ItemChangeBadge } from '@/features/item-sheet/components/item-change-badge'
import { findItemChange, ItemChangeKinds, needsFixing } from '@/features/item-sheet/item-changes'
import type { ItemChange } from '@/features/item-sheet/item-changes'
import { GivenBadge } from '@/features/list-editor/components/given-badge'
import { getGivenProgress, isSingleGift } from '@/features/list-editor/given-progress'
import type { GivenProgress } from '@/features/list-editor/given-progress'
import { ItemThumb } from '@/features/public-list/components/item-thumb'
import { countShops, getCheapestPrice } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'
import { land, landGlow, useShouldReduceMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

interface ItemRowProps {
  listItem: PublicListItem
  isGivenShown: boolean
  hasJustArrived: boolean
  onOpen: () => void
  onFix: () => void
}

export function ItemRow({
  listItem,
  isGivenShown,
  hasJustArrived,
  onOpen,
  onFix,
}: ItemRowProps): React.JSX.Element {
  const t = useTranslate()
  const sortable = useSortable({ id: listItem.id })
  const givenProgress = isGivenShown ? getGivenProgress(listItem) : null
  return (
    <li
      ref={sortable.setNodeRef}
      style={{
        transform: CSS.Translate.toString(sortable.transform),
        transition: sortable.transition,
      }}
      className={cn('relative min-w-0', sortable.isDragging && 'z-10')}
    >
      <ArrivingCard hasJustArrived={hasJustArrived} isDragging={sortable.isDragging}>
        <span className="relative shrink-0 lg:order-2">
          <ItemThumb listItem={listItem} size={ThumbSizes.MD} />
          {givenProgress !== null && isSingleGift(givenProgress) ? (
            <GivenBadge
              label={t('lists.editor.given')}
              className="absolute -top-1.5 -right-1.5 shadow-[0_0_0_2px_var(--raised)] lg:hidden"
            />
          ) : null}
        </span>
        <ItemDetails
          listItem={listItem}
          givenProgress={givenProgress}
          onOpen={onOpen}
          onFix={onFix}
        />
        <ItemColumns listItem={listItem} givenProgress={givenProgress} />
        <button
          ref={sortable.setActivatorNodeRef}
          type="button"
          {...sortable.attributes}
          {...sortable.listeners}
          aria-label={t('lists.editor.reorder_handle', { name: listItem.name })}
          className="touch-target relative z-10 inline-flex size-7 shrink-0 cursor-grab touch-none items-center justify-center self-center rounded-lg text-muted-foreground outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:cursor-grabbing lg:order-1"
        >
          <DragHandleIcon className="size-5" />
        </button>
      </ArrivingCard>
    </li>
  )
}

interface ArrivingCardProps {
  hasJustArrived: boolean
  isDragging: boolean
  children: React.ReactNode
}

function ArrivingCard({
  hasJustArrived,
  isDragging,
  children,
}: ArrivingCardProps): React.JSX.Element {
  const shouldReduceMotion = useShouldReduceMotion()
  const isLanding = hasJustArrived && !shouldReduceMotion
  return (
    <motion.div
      {...(isLanding ? land : {})}
      className={cn(
        'relative flex min-w-0 items-center gap-3 rounded-[20px] bg-raised py-2.5 pr-2.5 pl-3 transition-[box-shadow,rotate] duration-200 ease-standard lg:grid lg:grid-cols-[28px_64px_minmax(0,1fr)_120px_70px_120px] lg:gap-4 lg:rounded-[18px] lg:px-4',
        isDragging && 'rotate-1 shadow-float',
      )}
    >
      {isLanding ? (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[0_0_0_6px] shadow-gift-mustard/55"
          {...landGlow}
        />
      ) : null}
      {children}
    </motion.div>
  )
}

interface ItemInfoProps {
  listItem: PublicListItem
  givenProgress: GivenProgress | null
}

interface ItemDetailsProps extends ItemInfoProps {
  onOpen: () => void
  onFix: () => void
}

function ItemDetails({
  listItem,
  givenProgress,
  onOpen,
  onFix,
}: ItemDetailsProps): React.JSX.Element {
  const t = useTranslate()
  const change = findItemChange(listItem)
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-0.5 lg:order-3">
      <p className="text-[15px] leading-[19px] font-bold lg:text-base">
        <button
          type="button"
          onClick={onOpen}
          className="block w-full cursor-pointer truncate text-left outline-none after:absolute after:inset-0 after:rounded-[inherit] focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-focus"
        >
          {listItem.name}
        </button>
      </p>
      <ItemMeta listItem={listItem} />
      {change === null ? null : (
        <ItemChangeRow change={change} itemName={listItem.name} onFix={onFix} />
      )}
      {listItem.creatorNote === null ? null : (
        <p className="font-hand text-[19px] leading-[18px] font-semibold text-hand wrap-anywhere lg:text-xl lg:leading-5">
          {listItem.creatorNote}
        </p>
      )}
      {givenProgress !== null && !isSingleGift(givenProgress) ? (
        <GivenBadge
          label={t('lists.editor.given_progress', { ...givenProgress })}
          className="mt-1 lg:hidden"
        />
      ) : null}
    </div>
  )
}

interface ItemMetaProps {
  listItem: PublicListItem
}

function ItemMeta({ listItem }: ItemMetaProps): React.JSX.Element {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const price = getCheapestPrice(listItem)
  const shopCount = countShops(listItem)
  const parts = [
    price === null ? null : formatPrice(price.amount, price.currency),
    shopCount === 0 ? null : t('lists.editor.item_shops', { count: shopCount }),
    t('public_list.item.quantity', { count: listItem.quantityDesired }),
  ].filter((part) => part !== null)
  return (
    <p className="font-mono text-xs text-muted-foreground lg:hidden">
      {parts.join(t('common.separator'))}
    </p>
  )
}

function ItemColumns({ listItem, givenProgress }: ItemInfoProps): React.JSX.Element {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const price = getCheapestPrice(listItem)
  const shopCount = countShops(listItem)
  return (
    <>
      <p className="hidden font-mono text-sm lg:order-4 lg:block">
        {price === null ? null : formatPrice(price.amount, price.currency)}
        {shopCount === 0 ? null : (
          <span className="block text-xs text-muted-foreground">
            {t('lists.editor.item_shops', { count: shopCount })}
          </span>
        )}
      </p>
      <p className="hidden font-mono text-sm lg:order-5 lg:block">
        <span aria-hidden="true">
          {t('public_list.item.quantity', { count: listItem.quantityDesired })}
        </span>
        <span className="sr-only">
          {t('public_list.item.quantity_label', { count: listItem.quantityDesired })}
        </span>
      </p>
      <span className="hidden lg:order-6 lg:block">
        {givenProgress === null ? null : (
          <GivenBadge
            label={
              isSingleGift(givenProgress)
                ? t('lists.editor.given')
                : t('lists.editor.given_progress', { ...givenProgress })
            }
          />
        )}
      </span>
    </>
  )
}

interface ItemChangeRowProps {
  change: ItemChange
  itemName: string
  onFix: () => void
}

function ItemChangeRow({ change, itemName, onFix }: ItemChangeRowProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <span className="mt-1 flex flex-wrap items-center gap-2">
      <ItemChangeBadge change={change} />
      {needsFixing(change) ? (
        <Button variant="light" size="sm" onClick={onFix} className="relative z-10">
          {t(
            change.kind === ItemChangeKinds.BROKEN_LINK
              ? 'item_sheet.changes.fix'
              : 'item_sheet.changes.replace',
          )}
          <span className="sr-only"> {itemName}</span>
        </Button>
      ) : null}
    </span>
  )
}
