import { collaboratorsAcceptInviteRequestSchema } from '@keimelion/sdk/schemas'
import { readLinkToken } from '@/features/auth/auth.input-schemas'

const inviteTokenSchema = collaboratorsAcceptInviteRequestSchema.shape.token.min(1)

export function parseInviteToken(urlFragment: string): string | null {
  return parseStoredInviteToken(readLinkToken(urlFragment))
}

export function parseStoredInviteToken(storedToken: string | null): string | null {
  const parsed = inviteTokenSchema.safeParse(storedToken)
  return parsed.success ? parsed.data : null
}
