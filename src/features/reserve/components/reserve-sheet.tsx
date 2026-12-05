'use client'

import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import type { ResponsiveDialogSize } from '@/components/shared/responsive-dialog'
import { ReserveSheetBody } from '@/features/reserve/components/reserve-sheet-body'
import { ReservedConfirmationTitle } from '@/features/reserve/components/reserved-confirmation-title'
import { useHasActiveSession } from '@/features/reserve/hooks/use-has-active-session'
import { useReserveFlow } from '@/features/reserve/hooks/use-reserve-flow'
import type { ReserveFlow, ReserveStep } from '@/features/reserve/hooks/use-reserve-flow'
import { useSignedInGivenName } from '@/features/reserve/hooks/use-signed-in-given-name'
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

export function ReserveSheet(props: ReserveSheetProps): React.JSX.Element {
  const { list, listItem, open, onOpenChange, onReserved, onShowAvailable } = props
  const flow = useReserveFlow({ listSlug: list.slug, listItem, onReserved })
  const view = useReserveView(flow.step, props.isSignedIn)
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={onOpenChange}
      title={<ReserveSheetTitle view={view} flow={flow} listItem={listItem} paper={props.paper} />}
      description={null}
      footer={null}
      size={resolveDialogSize(view)}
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

function useReserveView(step: ReserveStep, isSignedIn: boolean): ReserveView {
  const hasActiveSession = useHasActiveSession()
  const isDesktop = useIsDesktopViewport()
  return resolveReserveView({ step, isSignedIn: isSignedIn && hasActiveSession, isDesktop })
}

function resolveDialogSize(view: ReserveView): ResponsiveDialogSize {
  if (view === ReserveViews.GUEST_DESKTOP) return ResponsiveDialogSizes.WIDE
  return ResponsiveDialogSizes.DEFAULT
}

interface ReserveSheetTitleProps {
  view: ReserveView
  flow: ReserveFlow
  listItem: PublicListItem
  paper: OccasionPaper
}

function ReserveSheetTitle({
  view,
  flow,
  listItem,
  paper,
}: ReserveSheetTitleProps): React.JSX.Element {
  const t = useTranslate()
  const signedInGivenName = useSignedInGivenName()
  if (view !== ReserveViews.DONE) return <>{t(VIEW_TITLE_IDS[view])}</>
  return (
    <ReservedConfirmationTitle
      listItem={listItem}
      paper={paper}
      reserverName={flow.confirmation?.reserverName ?? signedInGivenName}
    />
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
