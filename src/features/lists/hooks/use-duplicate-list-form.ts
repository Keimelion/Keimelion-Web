'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import type { ListDetailParsed } from '@keimelion/sdk/schemas'
import { useForm } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { buildCopyTitle, resolveDuplicateListFormError } from '@/features/lists/duplicate-list'
import { useDuplicateList } from '@/features/lists/hooks/use-duplicate-list'
import { duplicateListFormInputSchema } from '@/features/lists/lists.input-schemas'
import type { DuplicateListFormInput } from '@/features/lists/lists.input-schemas'
import { useTranslate } from '@/lib/i18n/use-translate'

interface DuplicateListFormSource {
  listId: string
  listTitle: string
  onDuplicated: (list: ListDetailParsed) => void
}

interface DuplicateListForm {
  form: UseFormReturn<DuplicateListFormInput>
  submit: (values: DuplicateListFormInput) => void
  isPending: boolean
}

export function useDuplicateListForm({
  listId,
  listTitle,
  onDuplicated,
}: DuplicateListFormSource): DuplicateListForm {
  const t = useTranslate()
  const duplicate = useDuplicateList()
  const form = useForm<DuplicateListFormInput>({
    resolver: zodResolver(duplicateListFormInputSchema),
    mode: 'onTouched',
    defaultValues: { title: buildCopyTitle(listTitle, t) },
  })
  const submit = ({ title }: DuplicateListFormInput): void => {
    duplicate.mutate(
      { listId, title },
      {
        onSuccess: onDuplicated,
        onError: (error) => {
          const { field, message } = resolveDuplicateListFormError(error)
          form.setError(field, { message }, { shouldFocus: true })
        },
      },
    )
  }
  return { form, submit, isPending: duplicate.isPending || duplicate.isSuccess }
}
