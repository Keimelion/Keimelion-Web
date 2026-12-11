'use client'

import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import type { ResponsiveDialogSize } from '@/components/shared/responsive-dialog'
import { ReserveSheetBody } from '@/features/reserve/components/reserve-sheet-body'
import { useHasActiveSession } from '@/features/reserve/hooks/use-has-active-session'
import { useReserveFlow } from '@/features/reserve/hooks/use-reserve-flow'
import type { ReserveStep } from '@/features/reserve/hooks/use-reserve-flow'
import { ReserveViews, resolveReserveView } from '@/features/reserve/reserve-views'
import type { ReserveView } from '@/features/reserve/reserve-views'
import type { PublicList, PublicListItem } from '@/features/public-list/public-list'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useIsDesktopViewport } from '@/lib/use-is-desktop-viewport'

interface ReserveSheetProps {
  list: PublicList
  listItem: PublicListItem
  isSignedIn: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
  onReserved: (listItemId: string) => void
  onShowAvailable: () => void
}

export function ReserveSheet(props: ReserveSheetProps): React.JSX.Element {
  const { list, listItem, open, onOpenChange, onReserved, onShowAvailable } = props
  const t = useTranslate()
  const flow = useReserveFlow({
    listSlug: list.slug,
    listItem,
    onReserved,
    onDone: () => {
      onOpenChange(false)
    },
  })
  const view = useReserveView(flow.step, props.isSignedIn)
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t(VIEW_TITLE_IDS[view])}
      description={null}
      footer={null}
      size={resolveDialogSize(view)}
    >
      <ReserveSheetBody
        view={view}
        flow={flow}
        list={list}
        listItem={listItem}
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

const VIEW_TITLE_IDS: Readonly<Record<ReserveView, MessageId>> = {
  [ReserveViews.CHOICE]: 'reserve.sheet.title',
  [ReserveViews.SIGNED_IN]: 'reserve.sheet.title',
  [ReserveViews.GUEST_DESKTOP]: 'reserve.sheet.title',
  [ReserveViews.GUEST_MOBILE]: 'reserve.guest.title',
  [ReserveViews.CONFLICT]: 'reserve.conflict.title',
}
