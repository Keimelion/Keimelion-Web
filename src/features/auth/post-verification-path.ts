import { AppPaths } from '@/lib/app-paths'
import { buildLoginPath } from '@/lib/login-return-path'
import { hasPendingInvite } from '@/lib/pending-invite'

export function resolvePostVerificationPath(): string {
  return hasPendingInvite() ? AppPaths.ACCEPT_LIST_INVITE : AppPaths.LISTS
}

export function resolvePostVerificationLoginPath(): string {
  return hasPendingInvite() ? buildLoginPath(AppPaths.ACCEPT_LIST_INVITE) : AppPaths.LOGIN
}
