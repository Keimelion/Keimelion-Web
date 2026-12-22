'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import type { ListDetailParsed } from '@keimelion/sdk/schemas'
import { AddAccesses, useAddAccess } from '@/features/browse/hooks/use-add-access'
import type { AddAccess } from '@/features/browse/hooks/use-add-access'
import { resolveDuplicateListErrorId } from '@/features/lists/duplicate-list'
import { useCreateList } from '@/features/lists/hooks/use-create-list'
import { useDuplicateList } from '@/features/lists/hooks/use-duplicate-list'
import { useUpdateList } from '@/features/lists/hooks/use-update-list'
import { toCreateListRequest } from '@/features/lists/list-form'
import type { ListFormInput } from '@/features/lists/lists.input-schemas'
import { toListEventDate } from '@/features/lists/lists.input-schemas'
import { isSessionEnded } from '@/lib/api-errors'
import { buildCreatedListPath, START_FROM_LIST_PARAM } from '@/lib/app-paths'
import { translate } from '@/lib/i18n/translate'
import { notifyError, notifySuccess } from '@/lib/notify'
import { useConsumedSearchParam } from '@/lib/use-consumed-search-param'

export interface ExampleStart {
  values: ListFormInput
  isTakingGifts: boolean
}

export interface StartFromExampleState {
  access: AddAccess
  isSheetOpen: boolean
  isStarting: boolean
  open: () => void
  start: (exampleStart: ExampleStart) => void
  closeSheet: () => void
}

export function useStartFromExample(listId: string): StartFromExampleState {
  const access = useAddAccess()
  const router = useRouter()
  const duplicate = useDuplicateList()
  const createList = useCreateList()
  const updateList = useUpdateList()
  const resumedListId = useConsumedSearchParam(START_FROM_LIST_PARAM)
  const [isResumePending, setIsResumePending] = useState(resumedListId === listId)
  const [isOpenedByVisitor, setIsOpenedByVisitor] = useState(false)
  const [isStarting, setIsStarting] = useState(false)
  const isSheetOpen = isOpenedByVisitor || (isResumePending && access !== AddAccesses.SIGNUP_GATE)
  const closeSheet = (): void => {
    setIsResumePending(false)
    setIsOpenedByVisitor(false)
  }
  const createFromExample = async ({
    values,
    isTakingGifts,
  }: ExampleStart): Promise<ListDetailParsed> => {
    if (!isTakingGifts) return createList.mutateAsync(toCreateListRequest(values))
    const copy = await duplicate.mutateAsync({ listId, title: values.title })
    if (values.eventDate === null) return copy
    try {
      return await updateList.mutateAsync({
        listId: copy.id,
        changes: { eventDate: toListEventDate(values.eventDate) },
      })
    } catch {
      return copy
    }
  }
  const start = async (exampleStart: ExampleStart): Promise<void> => {
    setIsStarting(true)
    try {
      const list = await createFromExample(exampleStart)
      notifySuccess({ title: translate('lists.duplicate.done', { title: list.title }) })
      router.push(buildCreatedListPath(list.id))
    } catch (error) {
      setIsStarting(false)
      closeSheet()
      if (isSessionEnded(error)) return
      notifyError({
        title: translate('lists.duplicate.failed'),
        description: translate(resolveDuplicateListErrorId(error)),
      })
    }
  }
  return {
    access,
    isSheetOpen,
    isStarting,
    open: () => {
      setIsOpenedByVisitor(true)
    },
    start: (exampleStart) => {
      void start(exampleStart)
    },
    closeSheet,
  }
}
