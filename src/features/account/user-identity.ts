import type { UserDetailParsed } from '@keimelion/sdk/schemas'

type UserIdentity = Pick<UserDetailParsed, 'firstName' | 'lastName' | 'username' | 'email'>

type UserGivenName = Pick<UserDetailParsed, 'firstName' | 'username'>

const EMAIL_LOCAL_PART_SEPARATOR = '@'
const NAME_SEPARATOR = ' '

export function getUserDisplayName(user: UserIdentity): string {
  const names = [user.firstName, user.lastName].filter((name) => name !== null)
  if (names.length > 0) return names.join(NAME_SEPARATOR)
  return user.username ?? getEmailLocalPart(user.email)
}

export function getUserGivenName(user: UserGivenName): string | null {
  return user.firstName ?? user.username
}

export function getUserInitial(user: UserIdentity): string | null {
  const [firstCharacter] = Array.from(getUserDisplayName(user))
  return firstCharacter?.toLocaleUpperCase() ?? null
}

function getEmailLocalPart(email: string): string {
  const [localPart] = email.split(EMAIL_LOCAL_PART_SEPARATOR)
  return localPart === undefined || localPart === '' ? email : localPart
}
