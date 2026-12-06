'use client'

import { useRouter } from 'next/navigation'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { AddAccesses } from '@/features/browse/hooks/use-add-access'
import type { AddAccess } from '@/features/browse/hooks/use-add-access'
import type { AddToListTarget, ItemToAdd } from '@/features/browse/hooks/use-add-to-list'
import { buildListPath } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { translate } from '@/lib/i18n/translate'
import { notifySuccess } from '@/lib/notify'
import { ConfirmEmailCallout } from './confirm-email-callout'
import { ListPicker } from './list-picker'
import { PickerError } from './picker-error'
import { PickerSkeleton } from './picker-skeleton'
import { SignupGate } from './signup-gate'

interface AddToListViewProps {
  item: ItemToAdd
  alreadyInListIds: readonly string[]
  addAccess: AddAccess
  signupReturnPath: string
  onAdded: () => void
}

export function AddToListView({
  item,
  alreadyInListIds,
  addAccess,
  signupReturnPath,
  onAdded,
}: AddToListViewProps): React.JSX.Element {
  if (addAccess === AddAccesses.SIGNUP_GATE) return <SignupGate returnPath={signupReturnPath} />
  if (addAccess === AddAccesses.CONFIRM_EMAIL) return <ConfirmEmailCallout />
  return <SignedInPicker item={item} alreadyInListIds={alreadyInListIds} onAdded={onAdded} />
}

interface SignedInPickerProps {
  item: ItemToAdd
  alreadyInListIds: readonly string[]
  onAdded: () => void
}

function SignedInPicker({
  item,
  alreadyInListIds,
  onAdded,
}: SignedInPickerProps): React.JSX.Element {
  const t = useTranslate()
  const router = useRouter()
  const userQuery = useCurrentUser()
  if (userQuery.data === undefined) {
    return userQuery.isError ? (
      <PickerError message={t('browse.picker.lists_error')} />
    ) : (
      <PickerSkeleton />
    )
  }
  const showAddedToast = (list: AddToListTarget): void => {
    onAdded()
    notifySuccess({
      title: translate('browse.added.title', { title: list.title }),
      action: {
        label: translate('browse.added.see_list'),
        onClick: () => {
          router.push(buildListPath(list.id))
        },
      },
    })
  }
  return (
    <ListPicker
      item={item}
      alreadyInListIds={alreadyInListIds}
      userId={userQuery.data.id}
      onAdded={showAddedToast}
    />
  )
}
