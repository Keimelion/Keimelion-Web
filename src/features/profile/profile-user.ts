import type { AuthProvider, OauthProvider } from '@keimelion/sdk/enums'
import type { UserDetailParsed } from '@keimelion/sdk/schemas'

const PASSWORD_AUTH_PROVIDER = 'email' satisfies AuthProvider

export function findOauthProvider({ authProvider }: UserDetailParsed): OauthProvider | null {
  return authProvider === PASSWORD_AUTH_PROVIDER ? null : authProvider
}

export function hasPassword(user: UserDetailParsed): boolean {
  return findOauthProvider(user) === null
}
