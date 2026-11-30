import { z } from 'zod'
import { collaboratorsAcceptInviteRequestSchema } from '@keimelion/sdk/schemas'

const PENDING_INVITE_KEY = 'keimelion_pending_invite'
const PENDING_INVITE_LIFETIME_MS = 24 * 60 * 60 * 1000

export const inviteTokenSchema = collaboratorsAcceptInviteRequestSchema.shape.token.min(1)

const pendingInviteSchema = z.object({
  token: inviteTokenSchema,
  savedAt: z.number(),
})

export function readPendingInviteToken(): string | null {
  const pendingInvite = parsePendingInvite(localStorage.getItem(PENDING_INVITE_KEY))
  if (pendingInvite === null || isExpired(pendingInvite.savedAt)) {
    forgetPendingInviteToken()
    return null
  }
  return pendingInvite.token
}

export function savePendingInviteToken(token: string): void {
  localStorage.setItem(PENDING_INVITE_KEY, JSON.stringify({ token, savedAt: Date.now() }))
}

export function forgetPendingInviteToken(): void {
  localStorage.removeItem(PENDING_INVITE_KEY)
}

export function hasPendingInvite(): boolean {
  return readPendingInviteToken() !== null
}

function parsePendingInvite(
  rawPendingInvite: string | null,
): z.infer<typeof pendingInviteSchema> | null {
  if (rawPendingInvite === null) return null
  try {
    const parsed = pendingInviteSchema.safeParse(JSON.parse(rawPendingInvite))
    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
}

function isExpired(savedAt: number): boolean {
  return Date.now() - savedAt > PENDING_INVITE_LIFETIME_MS
}
