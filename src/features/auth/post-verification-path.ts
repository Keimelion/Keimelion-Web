import { AppPaths } from '@/lib/app-paths'
import { buildLoginPath } from '@/lib/login-return-path'
import { hasPendingInvite } from '@/lib/pending-invite'

export function resolvePostVerificationPath(verifiedUserId: string | null): string {
  return hasPendingInvite(verifiedUserId) ? AppPaths.ACCEPT_LIST_INVITE : AppPaths.LISTS
}

export function resolvePostVerificationLoginPath(verifiedUserId: string | null): string {
  return hasPendingInvite(verifiedUserId)
    ? buildLoginPath(AppPaths.ACCEPT_LIST_INVITE)
    : AppPaths.LOGIN
}
