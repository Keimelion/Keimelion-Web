'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import type { ListDetailParsed } from '@keimelion/sdk/schemas'
import { AddAccesses, useAddAccess } from '@/features/browse/hooks/use-add-access'
import type { AddAccess } from '@/features/browse/hooks/use-add-access'
import { useConsumedSearchParam } from '@/lib/use-consumed-search-param'
import { resolveDuplicateListErrorId } from '@/features/lists/duplicate-list'
import { useDuplicateList } from '@/features/lists/hooks/use-duplicate-list'
import { isSessionEnded } from '@/lib/api-errors'
import { buildCreatedListPath, START_FROM_LIST_PARAM } from '@/lib/app-paths'
import { translate } from '@/lib/i18n/translate'
import { notifyError, notifySuccess } from '@/lib/notify'

export interface StartFromExampleState {
  access: AddAccess
  isSheetOpen: boolean
  isStarting: boolean
  start: () => void
  closeSheet: () => void
}

export function useStartFromExample(listId: string): StartFromExampleState {
  const access = useAddAccess()
  const router = useRouter()
  const duplicate = useDuplicateList()
  const resumedListId = useConsumedSearchParam(START_FROM_LIST_PARAM)
  const [isResumePending, setIsResumePending] = useState(resumedListId === listId)
  const [isOpenedByVisitor, setIsOpenedByVisitor] = useState(false)
  const isSheetOpen = isOpenedByVisitor || (isResumePending && access !== AddAccesses.SIGNUP_GATE)
  const closeSheet = (): void => {
    setIsResumePending(false)
    setIsOpenedByVisitor(false)
  }
  const openCopy = (copy: ListDetailParsed): void => {
    notifySuccess({ title: translate('lists.duplicate.done', { title: copy.title }) })
    router.push(buildCreatedListPath(copy.id))
  }
  const duplicateExample = (): void => {
    duplicate.mutate(
      { listId, title: null },
      {
        onSuccess: openCopy,
        onError: (error) => {
          closeSheet()
          if (isSessionEnded(error)) return
          notifyError({
            title: translate('lists.duplicate.failed'),
            description: translate(resolveDuplicateListErrorId(error)),
          })
        },
      },
    )
  }
  return {
    access,
    isSheetOpen,
    isStarting: duplicate.isPending || duplicate.isSuccess,
    start: () => {
      if (access === AddAccesses.LIST_PICKER) {
        duplicateExample()
        return
      }
      setIsOpenedByVisitor(true)
    },
    closeSheet,
  }
}
