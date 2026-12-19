'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { resolveMemberActionErrorId } from '@/features/collaboration/collaboration-errors'
import { inviteEditorInputSchema } from '@/features/collaboration/collaboration.input-schemas'
import type { InviteEditorInput } from '@/features/collaboration/collaboration.input-schemas'
import { useInviteEditor } from '@/features/collaboration/hooks/use-invite-editor'
import { translate } from '@/lib/i18n/translate'

interface InviteEditorForm {
  form: UseFormReturn<InviteEditorInput>
  submit: (values: InviteEditorInput) => void
  isPending: boolean
}

export function useInviteEditorForm(listId: string): InviteEditorForm {
  const invite = useInviteEditor(listId)
  const form = useForm<InviteEditorInput>({
    resolver: zodResolver(inviteEditorInputSchema),
    mode: 'onSubmit',
    defaultValues: { email: '' },
  })
  const submit = ({ email }: InviteEditorInput): void => {
    invite.mutate(email, {
      onSuccess: () => {
        form.reset()
      },
      onError: (error) => {
        form.setError(
          'email',
          { message: translate(resolveMemberActionErrorId(error)) },
          { shouldFocus: true },
        )
      },
    })
  }
  return { form, submit, isPending: invite.isPending }
}
