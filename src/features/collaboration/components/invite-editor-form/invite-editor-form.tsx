'use client'

import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormDescription,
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
              <FormLabel className="text-[15px] font-bold text-ink">
                {t('collaboration.invite.label')}
              </FormLabel>
              <FormDescription>{t('collaboration.invite.help')}</FormDescription>
              <div className="relative">
                <FormControl>
                  <Input
                    type="email"
                    autoComplete="off"
                    placeholder={t('collaboration.invite.placeholder')}
                    readOnly={isPending}
                    className="rounded-pill pr-28"
                    {...field}
                  />
                </FormControl>
                <Button
                  type="submit"
                  size="sm"
                  isLoading={isPending}
                  className="absolute top-1/2 right-1.5 h-10 -translate-y-1/2"
                >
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
