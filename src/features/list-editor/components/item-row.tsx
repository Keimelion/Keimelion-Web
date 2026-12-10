'use client'

import { useSortable } from '@dnd-kit/sortable'
import { useState } from 'react'
import { CSS } from '@dnd-kit/utilities'
import { motion } from 'motion/react'
import { ExternalLink } from 'lucide-react'
import { DragHandleIcon, EditIcon, TrashIcon } from '@/components/icons'
import { AvatarStack } from '@/components/shared/avatar-stack'
import { MoreMenu, MoreMenuTones } from '@/components/shared/more-menu'
import { ThumbSizes } from '@/components/shared/thumb'
import { WrappedGift, WrappedGiftModes } from '@/components/shared/wrapped-gift'
import { Button } from '@/components/ui/button'
import { findShopUrl } from '@/features/item-sheet/item-sheet'
import { getGivenProgress, isFullyGiven } from '@/features/list-editor/given-progress'
import type { GivenProgress } from '@/features/list-editor/given-progress'
import { ItemThumb } from '@/features/public-list/components/item-thumb'
import { countShops, getCheapestPrice } from '@/features/public-list/public-list'
import type { EditorItem } from '@/features/list-editor/list-editor'
import { useFormatPrice } from '@/lib/i18n/use-format-price'
import { useTranslate } from '@/lib/i18n/use-translate'
import { land, landGlow, useShouldReduceMotion } from '@/lib/motion'
import { getGiftPattern } from '@/lib/occasions/gift-pattern'
import { getPersonPaper } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { NEW_TAB_TARGET, SHOP_LINK_REL } from '@/lib/shop-link'
import { cn } from '@/lib/utils'

interface ItemRowProps {
  listItem: EditorItem
  paper: OccasionPaper
  isGivenShown: boolean
  hasJustArrived: boolean
  onOpen: () => void
  onRemove: () => void
}

const LUCIDE_BRAND_STROKE_WIDTH = 1.75
const SHOP_WINDOW_FEATURES = 'noopener,noreferrer'

export function ItemRow({
  listItem,
  paper,
  isGivenShown,
  hasJustArrived,
  onOpen,
  onRemove,
}: ItemRowProps): React.JSX.Element {
  const t = useTranslate()
  const sortable = useSortable({ id: listItem.id })
  const givenProgress = isGivenShown ? getGivenProgress(listItem) : null
  const isGiven = givenProgress !== null && isFullyGiven(givenProgress)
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
        <ItemRowThumb listItem={listItem} paper={paper} isWrapped={isGiven} />
        <ItemDetails
          listItem={listItem}
          givenProgress={givenProgress}
          isGiven={isGiven}
          onOpen={onOpen}
        />
        <ItemColumns listItem={listItem} paper={paper} />
        <ItemActions listItem={listItem} onEdit={onOpen} onRemove={onRemove} />
        <button
          ref={sortable.setActivatorNodeRef}
          type="button"
          {...sortable.attributes}
          {...sortable.listeners}
          aria-label={t('lists.editor.reorder_handle', { name: listItem.name })}
          className="touch-target relative z-10 inline-flex size-7 shrink-0 cursor-grab touch-none items-center justify-center self-center rounded-lg text-muted-foreground outline-none hover:bg-sunken focus-ring active:cursor-grabbing lg:order-1"
        >
          <DragHandleIcon className="size-5" />
        </button>
      </ArrivingCard>
    </li>
  )
}

interface ItemRowThumbProps {
  listItem: EditorItem
  paper: OccasionPaper
  isWrapped: boolean
}

function ItemRowThumb({ listItem, paper, isWrapped }: ItemRowThumbProps): React.JSX.Element {
  const [isUnwrapping, setIsUnwrapping] = useState(false)
  const [wasWrapped, setWasWrapped] = useState(isWrapped)
  if (isWrapped !== wasWrapped) {
    setWasWrapped(isWrapped)
    setIsUnwrapping(!isWrapped)
  }
  const thumb = <ItemThumb listItem={listItem} size={ThumbSizes.MD} />
  if (!isWrapped && !isUnwrapping) return <span className="shrink-0 lg:order-2">{thumb}</span>
  return (
    <WrappedGift
      paper={paper}
      pattern={getGiftPattern(listItem.id)}
      mode={isUnwrapping ? WrappedGiftModes.UNWRAP : WrappedGiftModes.WRAP}
      onDone={() => {
        setIsUnwrapping(false)
      }}
      className="size-16 shrink-0 rounded-[14px] lg:order-2"
    >
      {thumb}
    </WrappedGift>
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
        'group relative flex min-w-0 items-center gap-3 rounded-[20px] bg-raised py-2.5 pr-2.5 pl-3 transition-[box-shadow,rotate] duration-200 ease-standard lg:grid lg:grid-cols-[28px_64px_minmax(0,1fr)_110px_52px_32px_auto] lg:gap-4 lg:rounded-[18px] lg:px-4',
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
  listItem: EditorItem
  givenProgress: GivenProgress | null
}

interface ItemDetailsProps extends ItemInfoProps {
  isGiven: boolean
  onOpen: () => void
}

function ItemDetails({
  listItem,
  givenProgress,
  isGiven,
  onOpen,
}: ItemDetailsProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-0.5 lg:order-3">
      <p className="flex min-w-0 items-center gap-2 text-[15px] leading-[19px] font-bold lg:text-base">
        <button
          type="button"
          onClick={onOpen}
          className="block min-w-0 cursor-pointer truncate text-left outline-none after:absolute after:inset-0 after:rounded-[inherit] focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-focus"
        >
          {listItem.name}
        </button>
        {isGiven ? (
          <span className="shrink-0 rounded-pill bg-sunken px-1.5 py-0.5 font-mono text-[10px] leading-none font-medium tracking-wide text-ink uppercase">
            {t('lists.editor.given')}
          </span>
        ) : null}
      </p>
      <ItemMeta listItem={listItem} />
      {listItem.creatorNote === null ? (
        <p className="text-[13px] text-muted-foreground">{t('lists.editor.note_prompt')}</p>
      ) : (
        <p className="font-hand text-[19px] leading-[18px] font-semibold text-hand wrap-anywhere lg:text-xl lg:leading-5">
          {listItem.creatorNote}
        </p>
      )}
      <GivenNote givenProgress={givenProgress} />
    </div>
  )
}

interface ItemMetaProps {
  listItem: EditorItem
}

function ItemMeta({ listItem }: ItemMetaProps): React.JSX.Element {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const price = getCheapestPrice(listItem)
  const shopCount = countShops(listItem)
  const parts = [
    price === null ? null : formatPrice(price.amount, price.currency),
    shopCount === 0
      ? t('lists.editor.no_shop')
      : t('lists.editor.item_shops', { count: shopCount }),
    t('public_list.item.quantity', { count: listItem.quantityDesired }),
  ].filter((part) => part !== null)
  return (
    <p className="font-mono text-xs text-muted-foreground lg:hidden">
      {parts.join(t('common.separator'))}
    </p>
  )
}

interface ItemColumnsProps {
  listItem: EditorItem
  paper: OccasionPaper
}

function ItemColumns({ listItem, paper }: ItemColumnsProps): React.JSX.Element {
  const t = useTranslate()
  const formatPrice = useFormatPrice()
  const price = getCheapestPrice(listItem)
  const shopCount = countShops(listItem)
  return (
    <>
      <p className="hidden text-right font-mono text-sm lg:order-4 lg:block">
        {price === null ? t('lists.editor.no_price') : formatPrice(price.amount, price.currency)}
        <span className="block text-xs text-muted-foreground">
          {shopCount === 0
            ? t('lists.editor.no_shop')
            : t('lists.editor.item_shops', { count: shopCount })}
        </span>
      </p>
      <p className="hidden text-right font-mono text-sm lg:order-5 lg:block">
        <span aria-hidden="true">
          {t('public_list.item.quantity', { count: listItem.quantityDesired })}
        </span>
        <span className="sr-only">
          {t('public_list.item.quantity_label', { count: listItem.quantityDesired })}
        </span>
      </p>
      <span className="hidden lg:order-6 lg:block">
        {listItem.addedBy === null ? null : (
          <AvatarStack
            people={[
              {
                id: listItem.addedBy.id,
                name: listItem.addedBy.username ?? t('lists.editor.added_by_unknown'),
                paper: getPersonPaper(listItem.addedBy.id, paper),
              },
            ]}
            maxVisible={1}
            label={t('lists.editor.added_by')}
          />
        )}
      </span>
    </>
  )
}

interface ItemActionsProps {
  listItem: EditorItem
  onEdit: () => void
  onRemove: () => void
}

function ItemActions({ listItem, onEdit, onRemove }: ItemActionsProps): React.JSX.Element {
  const t = useTranslate()
  const shopUrl = findShopUrl(listItem)
  const menuItems = [
    {
      id: 'edit',
      label: t('lists.editor.menu_edit'),
      icon: EditIcon,
      tone: MoreMenuTones.DEFAULT,
      onSelect: onEdit,
    },
    ...(shopUrl === null
      ? []
      : [
          {
            id: 'shop',
            label: t('lists.editor.menu_open_shop'),
            icon: null,
            tone: MoreMenuTones.DEFAULT,
            onSelect: () => {
              window.open(shopUrl, NEW_TAB_TARGET, SHOP_WINDOW_FEATURES)
            },
          },
        ]),
    {
      id: 'remove',
      label: t('lists.editor.menu_remove'),
      icon: TrashIcon,
      tone: MoreMenuTones.DANGER,
      onSelect: onRemove,
    },
  ]
  return (
    <span className="relative z-10 flex shrink-0 items-center gap-1 lg:order-7">
      <span className="hidden items-center gap-1 transition-opacity lg:flex lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100">
        <Button variant="ghost" size="icon-sm" className="shadow-none" onClick={onEdit}>
          <EditIcon />
          <span className="sr-only">{t('lists.editor.item_edit', { name: listItem.name })}</span>
        </Button>
        {shopUrl === null ? null : (
          <Button asChild variant="ghost" size="icon-sm" className="shadow-none">
            <a href={shopUrl} target={NEW_TAB_TARGET} rel={SHOP_LINK_REL}>
              <ExternalLink aria-hidden="true" strokeWidth={LUCIDE_BRAND_STROKE_WIDTH} />
              <span className="sr-only">
                {t('lists.editor.item_open_shop', { name: listItem.name })}
              </span>
            </a>
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon-sm"
          className="shadow-none hover:bg-danger-soft hover:text-danger"
          onClick={onRemove}
        >
          <TrashIcon />
          <span className="sr-only">{t('lists.editor.item_remove', { name: listItem.name })}</span>
        </Button>
      </span>
      <MoreMenu
        label={t('lists.editor.item_options', { name: listItem.name })}
        trigger={null}
        items={menuItems}
        footerItem={null}
      />
    </span>
  )
}

interface GivenNoteProps {
  givenProgress: GivenProgress | null
}

function GivenNote({ givenProgress }: GivenNoteProps): React.JSX.Element | null {
  const t = useTranslate()
  if (givenProgress === null || isFullyGiven(givenProgress)) return null
  return (
    <p className="font-hand text-[19px] leading-[18px] font-semibold text-hand lg:text-xl lg:leading-5">
      {t('lists.editor.given_progress', { ...givenProgress })}
    </p>
  )
}
