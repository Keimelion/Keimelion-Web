import type { AuthProvider, ExternalProvider } from '@keimelion/sdk/enums'
import type { UserDetailParsed } from '@keimelion/sdk/schemas'

const PASSWORD_AUTH_PROVIDER = 'email' satisfies AuthProvider

export function findExternalProvider({ authProvider }: UserDetailParsed): ExternalProvider | null {
  return authProvider === PASSWORD_AUTH_PROVIDER ? null : authProvider
}

export function hasPassword(user: UserDetailParsed): boolean {
  return findExternalProvider(user) === null
}
