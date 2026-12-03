'use client'

import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { ReserveSheetBody } from '@/features/reserve/components/reserve-sheet-body'
import { ReservedConfirmationTitle } from '@/features/reserve/components/reserved-confirmation-title'
import { useReserveFlow } from '@/features/reserve/hooks/use-reserve-flow'
import { useSignedInFirstName } from '@/features/reserve/hooks/use-signed-in-first-name'
import { ReserveViews, resolveReserveView } from '@/features/reserve/reserve-views'
import type { ReserveView } from '@/features/reserve/reserve-views'
import type { PublicList, PublicListItem } from '@/features/public-list/public-list'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { useIsDesktopViewport } from '@/lib/use-is-desktop-viewport'

interface ReserveSheetProps {
  list: PublicList
  listItem: PublicListItem
  paper: OccasionPaper
  isSignedIn: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
  onReserved: (listItemId: string) => void
  onShowAvailable: () => void
}

export function ReserveSheet({
  list,
  listItem,
  paper,
  isSignedIn,
  open,
  onOpenChange,
  onReserved,
  onShowAvailable,
}: ReserveSheetProps): React.JSX.Element {
  const t = useTranslate()
  const signedInFirstName = useSignedInFirstName()
  const flow = useReserveFlow({ listSlug: list.slug, listItem, onReserved })
  const view = resolveReserveView({
    step: flow.step,
    isSignedIn,
    isDesktop: useIsDesktopViewport(),
  })
  const title =
    view === ReserveViews.DONE ? (
      <ReservedConfirmationTitle
        listItem={listItem}
        paper={paper}
        reserverName={flow.confirmation?.reserverName ?? signedInFirstName}
      />
    ) : (
      t(VIEW_TITLE_IDS[view])
    )
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={null}
      footer={null}
      size={
        view === ReserveViews.GUEST_DESKTOP
          ? ResponsiveDialogSizes.WIDE
          : ResponsiveDialogSizes.DEFAULT
      }
    >
      <ReserveSheetBody
        view={view}
        flow={flow}
        list={list}
        listItem={listItem}
        onClose={() => {
          onOpenChange(false)
        }}
        onShowAvailable={onShowAvailable}
      />
    </ResponsiveDialog>
  )
}

const VIEW_TITLE_IDS: Readonly<Record<Exclude<ReserveView, typeof ReserveViews.DONE>, MessageId>> =
  {
    [ReserveViews.CHOICE]: 'reserve.sheet.title',
    [ReserveViews.SIGNED_IN]: 'reserve.sheet.title',
    [ReserveViews.GUEST_DESKTOP]: 'reserve.sheet.title',
    [ReserveViews.GUEST_MOBILE]: 'reserve.guest.title',
    [ReserveViews.CONFLICT]: 'reserve.conflict.title',
  }
