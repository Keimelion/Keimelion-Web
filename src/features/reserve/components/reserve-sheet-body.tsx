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
import { ReserveSteps } from '@/features/reserve/hooks/use-reserve-flow'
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
  onClose: () => void
  onShowAvailable: () => void
}

export function ReserveSheetBody(props: ReserveSheetBodyProps): React.JSX.Element {
  const { view, flow, list } = props
  switch (view) {
    case ReserveViews.CHOICE:
      return <ChoiceView {...props} />
    case ReserveViews.GUEST_MOBILE:
      return <GuestMobileView flow={flow} ownerName={list.owner?.username ?? null} />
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
        onReserve={props.flow.reserve}
      />
    </GiftIntro>
  )
}

function DoneView({ flow, list, listItem, onClose }: ReserveSheetBodyProps): React.JSX.Element {
  return (
    <ReservedConfirmation
      listItem={listItem}
      ownerName={list.owner?.username ?? null}
      manageUrl={flow.confirmation?.manageUrl ?? null}
      onBackToList={onClose}
    />
  )
}

interface GuestMobileViewProps {
  flow: ReserveFlow
  ownerName: string | null
}

function GuestMobileView({ flow, ownerName }: GuestMobileViewProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <GuestForm ownerName={ownerName} isPending={flow.isPending} onReserve={flow.reserve}>
      <Button
        variant="ghost"
        className="w-full"
        onClick={() => {
          flow.goTo(ReserveSteps.CHOOSE)
        }}
      >
        {t('reserve.guest.back')}
      </Button>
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

function ChoiceView(props: ReserveSheetBodyProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <GiftIntro {...props}>
      <div className="mt-1 flex flex-col gap-2.5">
        <Button
          className="w-full"
          onClick={() => {
            props.flow.goTo(ReserveSteps.GUEST)
          }}
        >
          {t('reserve.sheet.continue_as_guest')}
        </Button>
        <Button asChild variant="ghost" className="w-full">
          <Link href={buildLoginPath(buildPublicListPath(props.list.slug))}>
            {t('reserve.sheet.have_account')}
          </Link>
        </Button>
      </div>
      <p className="text-center text-[13px] leading-[18px] text-muted-foreground">
        {t('reserve.sheet.guest_note')}
      </p>
    </GiftIntro>
  )
}

function GuestDesktopView(props: ReserveSheetBodyProps): React.JSX.Element {
  const { flow, list, listItem } = props
  const translateRich = useTranslateRich()
  return (
    <div className="grid grid-cols-[260px_minmax(0,1fr)] gap-7">
      <ReserveGiftSummary listItem={listItem} layout={GiftSummaryLayouts.STACKED} />
      <div className="flex min-w-0 flex-col gap-3.5">
        <ReserveReassurance ownerName={list.owner?.username ?? null} />
        <ReserveQuantity flow={flow} listItem={listItem} />
        <GuestForm
          ownerName={list.owner?.username ?? null}
          isPending={flow.isPending}
          onReserve={flow.reserve}
        >
          <p className="text-sm text-muted-foreground">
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
