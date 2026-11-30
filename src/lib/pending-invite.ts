const PENDING_INVITE_TOKEN_KEY = 'keimelion_pending_invite_token'

export function readPendingInviteToken(): string | null {
  return localStorage.getItem(PENDING_INVITE_TOKEN_KEY)
}

export function savePendingInviteToken(token: string): void {
  localStorage.setItem(PENDING_INVITE_TOKEN_KEY, token)
}

export function forgetPendingInviteToken(): void {
  localStorage.removeItem(PENDING_INVITE_TOKEN_KEY)
}

export function hasPendingInvite(): boolean {
  return readPendingInviteToken() !== null
}
