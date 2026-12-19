import { z } from 'zod'
import { collaboratorsAcceptInviteRequestSchema } from '@keimelion/sdk/schemas'
import { AppPaths } from '@/lib/app-paths'

const PENDING_INVITE_KEY = 'keimelion_pending_invite'
const PENDING_INVITE_LIFETIME_MS = 24 * 60 * 60 * 1000

export const inviteTokenSchema = collaboratorsAcceptInviteRequestSchema.shape.token.min(1)

const pendingInviteSchema = z.object({
  token: inviteTokenSchema,
  ownerId: z.string().nullable(),
  invitedEmail: z.string().nullable().catch(null),
  savedAt: z.number(),
})

type PendingInvite = z.infer<typeof pendingInviteSchema>

export function rememberInvitedEmail(invitedEmail: string): void {
  const pendingInvite = readStoredPendingInvite()
  if (pendingInvite === null) return
  storePendingInvite({ ...pendingInvite, invitedEmail })
}

export function handOverPendingInvite(invitedEmail: string): void {
  const pendingInvite = readStoredPendingInvite()
  if (pendingInvite === null) return
  storePendingInvite({ ...pendingInvite, ownerId: null, invitedEmail })
}

export function readInvitedEmailFor(returnPath: string | null): string {
  if (returnPath !== AppPaths.ACCEPT_LIST_INVITE) return ''
  return readStoredPendingInvite()?.invitedEmail ?? ''
}

export function readPendingInviteToken(viewerId: string | null): string | null {
  const pendingInvite = readStoredPendingInvite()
  if (pendingInvite === null) return null
  if (!isVisibleTo(pendingInvite, viewerId)) return null
  return pendingInvite.token
}

export function savePendingInviteToken(token: string, ownerId: string | null): void {
  storePendingInvite({ token, ownerId, invitedEmail: null, savedAt: Date.now() })
}

export function forgetPendingInviteToken(): void {
  localStorage.removeItem(PENDING_INVITE_KEY)
}

export function hasPendingInvite(viewerId: string | null): boolean {
  return readPendingInviteToken(viewerId) !== null
}

function readStoredPendingInvite(): PendingInvite | null {
  const pendingInvite = parsePendingInvite(localStorage.getItem(PENDING_INVITE_KEY))
  if (pendingInvite === null || isExpired(pendingInvite.savedAt)) {
    forgetPendingInviteToken()
    return null
  }
  return pendingInvite
}

function storePendingInvite(pendingInvite: PendingInvite): void {
  localStorage.setItem(PENDING_INVITE_KEY, JSON.stringify(pendingInvite))
}

function isVisibleTo(pendingInvite: PendingInvite, viewerId: string | null): boolean {
  return pendingInvite.ownerId === null || pendingInvite.ownerId === viewerId
}

function parsePendingInvite(rawPendingInvite: string | null): PendingInvite | null {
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
