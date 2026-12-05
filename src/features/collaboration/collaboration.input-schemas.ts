import { inviteTokenSchema } from '@/lib/pending-invite'
import { readLinkToken } from '@/lib/url-fragment'

export function parseInviteToken(urlFragment: string): string | null {
  const parsed = inviteTokenSchema.safeParse(readLinkToken(urlFragment))
  return parsed.success ? parsed.data : null
}
