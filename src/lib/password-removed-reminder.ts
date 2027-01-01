import { notifyStorageSubscribers } from '@/lib/subscribe-to-storage'

const PASSWORD_REMOVED_KEY = 'keimelion_password_removed'
const USER_ID_SEPARATOR = ' '

export function hasPasswordRemovedReminder(userId: string): boolean {
  return readUserIds().includes(userId)
}

export function rememberPasswordRemoved(userId: string): void {
  writeUserIds([...new Set([...readUserIds(), userId])])
}

export function forgetPasswordRemoved(userId: string): void {
  writeUserIds(readUserIds().filter((rememberedId) => rememberedId !== userId))
}

function readUserIds(): string[] {
  const stored = localStorage.getItem(PASSWORD_REMOVED_KEY) ?? ''
  return stored.split(USER_ID_SEPARATOR).filter((userId) => userId !== '')
}

function writeUserIds(userIds: string[]): void {
  localStorage.setItem(PASSWORD_REMOVED_KEY, userIds.join(USER_ID_SEPARATOR))
  if (userIds.length === 0) localStorage.removeItem(PASSWORD_REMOVED_KEY)
  notifyStorageSubscribers()
}
