import type { AuthProvider } from '@keimelion/sdk/enums'
import type { UserDetailParsed } from '@keimelion/sdk/schemas'

const PASSWORD_AUTH_PROVIDER = 'email' satisfies AuthProvider

export function hasPassword(user: UserDetailParsed): boolean {
  return user.authProvider === PASSWORD_AUTH_PROVIDER
}
