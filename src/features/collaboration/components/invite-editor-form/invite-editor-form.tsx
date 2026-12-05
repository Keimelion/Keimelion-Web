'use client'

import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { useInviteEditorForm } from '@/features/collaboration/hooks/use-invite-editor-form'
import { useTranslate } from '@/lib/i18n/use-translate'

interface InviteEditorFormProps {
  listId: string
}

export function InviteEditorForm({ listId }: InviteEditorFormProps): React.JSX.Element {
  const t = useTranslate()
  const { form, submit, isPending } = useInviteEditorForm(listId)
  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={(event) => {
          void form.handleSubmit(submit)(event)
        }}
      >
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-[15px] font-bold text-ink lg:text-sm">
                {t('collaboration.invite.label')}
              </FormLabel>
              <div className="flex items-start gap-2">
                <FormControl>
                  <Input
                    type="email"
                    autoComplete="off"
                    placeholder={t('collaboration.invite.placeholder')}
                    disabled={isPending}
                    className="min-w-0 flex-1"
                    {...field}
                  />
                </FormControl>
                <Button type="submit" isLoading={isPending} className="shrink-0">
                  {t('collaboration.invite.submit')}
                </Button>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
      </form>
    </Form>
  )
}
