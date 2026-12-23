'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { useCreateList } from '@/features/lists/hooks/use-create-list'
import { useUpdateList } from '@/features/lists/hooks/use-update-list'
import {
  buildListFormDefaults,
  ListFormModes,
  pickNewCoverImage,
  resolveListFormError,
  toCreateListRequest,
  toUpdateListRequest,
} from '@/features/lists/list-form'
import type { ListFormMode } from '@/features/lists/list-form'
import { listFormInputSchema } from '@/features/lists/lists.input-schemas'
import type { ListFormInput } from '@/features/lists/lists.input-schemas'

interface ListFormState {
  form: UseFormReturn<ListFormInput>
  submit: (values: ListFormInput) => void
  isPending: boolean
}

export function useListForm(mode: ListFormMode): ListFormState {
  const createList = useCreateList()
  const updateList = useUpdateList()
  const form = useForm<ListFormInput>({
    resolver: zodResolver(listFormInputSchema),
    mode: 'onTouched',
    defaultValues: buildListFormDefaults(mode),
  })
  const showError = (error: Error): void => {
    const { field, message } = resolveListFormError(error)
    form.setError(field, { message }, { shouldFocus: true })
  }
  const submit = (values: ListFormInput): void => {
    if (mode.type === ListFormModes.CREATE) {
      createList.mutate(toCreateListRequest(values), {
        onSuccess: (list) => {
          mode.onCreated(list)
        },
        onError: showError,
      })
      return
    }
    updateList.mutate(
      {
        listId: mode.list.id,
        changes: toUpdateListRequest(values, mode.isOwner),
        coverImage: pickNewCoverImage(values),
      },
      {
        onSuccess: () => {
          mode.onSaved()
        },
        onError: showError,
      },
    )
  }
  return {
    form,
    submit,
    isPending: createList.isPending || createList.isSuccess || updateList.isPending,
  }
}
