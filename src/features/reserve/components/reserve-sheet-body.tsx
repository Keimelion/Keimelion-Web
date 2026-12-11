'use client'

import Link from 'next/link'
import { INLINE_LINK_CLASS_NAME } from '@/components/shared/inline-link-styles'
import { Button } from '@/components/ui/button'
import type { PublicList, PublicListItem } from '@/features/public-list/public-list'
import { GuestForm } from '@/features/reserve/components/guest-form'
import { QuantityField } from '@/features/reserve/components/quantity-field'
import {
  GiftSummaryLayouts,
  ReserveGiftSummary,
} from '@/features/reserve/components/reserve-gift-summary'
import { ReserveReassurance } from '@/features/reserve/components/reserve-reassurance'
import { ReservedConfirmation } from '@/features/reserve/components/reserved-confirmation'
import { SignedInReserve } from '@/features/reserve/components/signed-in-reserve'
import type { ReserveFlow } from '@/features/reserve/hooks/use-reserve-flow'
import { ReserveViews } from '@/features/reserve/reserve-views'
import type { ReserveView } from '@/features/reserve/reserve-views'
import { buildPublicListPath } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useTranslateRich } from '@/lib/i18n/use-translate-rich'
import { buildLoginPath } from '@/lib/login-return-path'

interface ReserveSheetBodyProps {
  view: ReserveView
  flow: ReserveFlow
  list: PublicList
  listItem: PublicListItem
  shouldReserveAtOnce: boolean
  onClose: () => void
  onCancelled: (listItemId: string) => void
  onShowAvailable: () => void
}

export function ReserveSheetBody(props: ReserveSheetBodyProps): React.JSX.Element {
  const { view } = props
  switch (view) {
    case ReserveViews.GUEST_MOBILE:
      return <GuestMobileView {...props} />
    case ReserveViews.GUEST_DESKTOP:
      return <GuestDesktopView {...props} />
    case ReserveViews.SIGNED_IN:
      return <SignedInView {...props} />
    case ReserveViews.DONE:
      return <DoneView {...props} />
    case ReserveViews.CONFLICT:
      return <ConflictView onShowAvailable={props.onShowAvailable} />
    default:
      return view satisfies never
  }
}

function SignedInView(props: ReserveSheetBodyProps): React.JSX.Element {
  return (
    <GiftIntro {...props}>
      <SignedInReserve
        listSlug={props.list.slug}
        isPending={props.flow.isPending}
        shouldReserveAtOnce={props.shouldReserveAtOnce}
        onReserve={props.flow.reserve}
      />
    </GiftIntro>
  )
}

function DoneView({
  flow,
  list,
  listItem,
  onClose,
  onCancelled,
}: ReserveSheetBodyProps): React.JSX.Element {
  return (
    <ReservedConfirmation
      listSlug={list.slug}
      listItem={listItem}
      ownerName={list.owner?.username ?? null}
      confirmation={flow.confirmation}
      onBackToList={onClose}
      onCancelled={() => {
        onClose()
        onCancelled(listItem.id)
      }}
    />
  )
}

function GuestMobileView(props: ReserveSheetBodyProps): React.JSX.Element {
  return (
    <GiftIntro {...props}>
      <GuestReserve {...props} />
    </GiftIntro>
  )
}

function GuestReserve({ flow, list }: ReserveSheetBodyProps): React.JSX.Element {
  const translateRich = useTranslateRich()
  return (
    <GuestForm
      ownerName={list.owner?.username ?? null}
      isPending={flow.isPending}
      onReserve={flow.reserve}
    >
      <p className="text-center text-sm text-muted-foreground lg:text-left">
        {translateRich('reserve.guest.have_account', {
          login: (chunks) => (
            <Link
              href={buildLoginPath(buildPublicListPath(list.slug))}
              className={INLINE_LINK_CLASS_NAME}
            >
              {chunks}
            </Link>
          ),
        })}
      </p>
    </GuestForm>
  )
}

interface GiftIntroProps extends ReserveSheetBodyProps {
  children: React.ReactNode
}

function GiftIntro({ flow, list, listItem, children }: GiftIntroProps): React.JSX.Element {
  return (
    <>
      <ReserveGiftSummary listItem={listItem} layout={GiftSummaryLayouts.ROW} />
      <ReserveReassurance ownerName={list.owner?.username ?? null} />
      <ReserveQuantity flow={flow} listItem={listItem} />
      {children}
    </>
  )
}

interface ReserveQuantityProps {
  flow: ReserveFlow
  listItem: PublicListItem
}

function ReserveQuantity({ flow, listItem }: ReserveQuantityProps): React.JSX.Element | null {
  if (listItem.quantityDesired <= 1) return null
  return (
    <QuantityField
      wanted={listItem.quantityDesired}
      remaining={flow.maxQuantity}
      value={flow.quantity}
      isDisabled={flow.isPending}
      onValueChange={flow.setQuantity}
    />
  )
}

function GuestDesktopView(props: ReserveSheetBodyProps): React.JSX.Element {
  const { flow, list, listItem } = props
  return (
    <div className="grid grid-cols-[260px_minmax(0,1fr)] gap-7">
      <ReserveGiftSummary listItem={listItem} layout={GiftSummaryLayouts.STACKED} />
      <div className="flex min-w-0 flex-col gap-3.5">
        <ReserveReassurance ownerName={list.owner?.username ?? null} />
        <ReserveQuantity flow={flow} listItem={listItem} />
        <GuestReserve {...props} />
      </div>
    </div>
  )
}

interface ConflictViewProps {
  onShowAvailable: () => void
}

function ConflictView({ onShowAvailable }: ConflictViewProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <>
      <p className="text-[15px] leading-[22px] text-muted-foreground">
        {t('reserve.conflict.description')}
      </p>
      <Button className="w-full" onClick={onShowAvailable}>
        {t('reserve.conflict.see_available')}
      </Button>
    </>
  )
}
