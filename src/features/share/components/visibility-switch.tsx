'use client'

import { ListVisibilities } from '@keimelion/sdk/enums'
import type { ListVisibility } from '@keimelion/sdk/enums'
import { useId, useState } from 'react'
import { GlobeIcon, LockIcon } from '@/components/icons'
import { ConfirmDialog, ConfirmTones } from '@/components/shared/confirm-dialog'
import { Switch } from '@/components/ui/switch'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useSetListVisibility } from '@/features/share/hooks/use-set-list-visibility'
import { isListPublic } from '@/features/share/share'
import { translate } from '@/lib/i18n/translate'
import { notifySuccess } from '@/lib/notify'
import { useTranslate } from '@/lib/i18n/use-translate'

interface VisibilitySwitchProps {
  listId: string
  visibility: ListVisibility
}

export function VisibilitySwitch({ listId, visibility }: VisibilitySwitchProps): React.JSX.Element {
  const t = useTranslate()
  const switchId = useId()
  const setVisibility = useSetListVisibility(listId)
  const [requested, setRequested] = useState<ListVisibility | null>(null)
  const isPublic = isListPublic(visibility)
  const Icon = isPublic ? GlobeIcon : LockIcon
  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="inline-flex shrink-0 items-center gap-2 rounded-pill bg-inverse py-1 pr-1.5 pl-2.5 text-on-inverse">
            <Icon aria-hidden="true" className="size-3.5" />
            <label htmlFor={switchId} className="cursor-pointer text-xs font-bold">
              {t('share.visibility.public')}
            </label>
            <Switch
              id={switchId}
              checked={isPublic}
              disabled={setVisibility.isPending}
              onCheckedChange={(isChecked) => {
                setRequested(isChecked ? ListVisibilities.PUBLIC : ListVisibilities.PRIVATE)
              }}
            />
          </span>
        </TooltipTrigger>
        <TooltipContent>
          {t(isPublic ? 'share.visibility.public_hint' : 'share.visibility.private_hint')}
        </TooltipContent>
      </Tooltip>
      <VisibilityConfirm
        requested={requested}
        onClose={() => {
          setRequested(null)
        }}
        onConfirm={(nextVisibility) => {
          setRequested(null)
          setVisibility.mutate(nextVisibility, {
            onSuccess: (list) => {
              notifyVisibilityChanged(list.visibility)
            },
          })
        }}
      />
    </>
  )
}

interface VisibilityConfirmProps {
  requested: ListVisibility | null
  onClose: () => void
  onConfirm: (visibility: ListVisibility) => void
}

function VisibilityConfirm({
  requested,
  onClose,
  onConfirm,
}: VisibilityConfirmProps): React.JSX.Element {
  const t = useTranslate()
  const [shown, setShown] = useState(requested)
  if (requested !== null && requested !== shown) setShown(requested)
  const isMakingPublic = shown !== null && isListPublic(shown)
  return (
    <ConfirmDialog
      open={requested !== null}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={t(
        isMakingPublic ? 'share.visibility.confirm_public' : 'share.visibility.confirm_private',
      )}
      description={t(
        isMakingPublic
          ? 'share.visibility.confirm_public_description'
          : 'share.visibility.confirm_private_description',
      )}
      confirmLabel={t(
        isMakingPublic ? 'share.visibility.make_public' : 'share.visibility.make_private',
      )}
      cancelLabel={null}
      tone={ConfirmTones.DEFAULT}
      isPending={false}
      onConfirm={() => {
        if (requested !== null) onConfirm(requested)
      }}
    />
  )
}

function notifyVisibilityChanged(visibility: ListVisibility): void {
  if (isListPublic(visibility)) {
    notifySuccess({
      title: translate('share.visibility.made_public'),
      description: translate('share.visibility.made_public_description'),
    })
    return
  }
  notifySuccess({ title: translate('share.visibility.made_private') })
}
