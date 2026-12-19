import type { UserDetailParsed } from '@keimelion/sdk/schemas'

type UserIdentity = Pick<UserDetailParsed, 'username' | 'email'>

export function getUserDisplayName(user: UserIdentity): string {
  return user.username ?? user.email
}

export function getUserInitial(user: UserIdentity): string | null {
  const [firstCharacter] = Array.from(getUserDisplayName(user))
  return firstCharacter?.toLocaleUpperCase() ?? null
}
