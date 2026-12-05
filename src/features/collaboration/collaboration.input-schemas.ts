import { z } from 'zod'
import { inviteTokenSchema } from '@/lib/pending-invite'
import { translate } from '@/lib/i18n/translate'
import { readLinkToken } from '@/lib/url-fragment'

export const inviteEditorInputSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: () => translate('collaboration.invite.email_invalid') })),
})

export type InviteEditorInput = z.infer<typeof inviteEditorInputSchema>

export function parseInviteToken(urlFragment: string): string | null {
  const parsed = inviteTokenSchema.safeParse(readLinkToken(urlFragment))
  return parsed.success ? parsed.data : null
}
