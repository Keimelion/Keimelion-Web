import { notifyStorageSubscribers } from '@/lib/subscribe-to-storage'

const REMINDED_USER_IDS_KEY = 'keimelion_reminded_user_ids'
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
  const stored = localStorage.getItem(REMINDED_USER_IDS_KEY) ?? ''
  return stored.split(USER_ID_SEPARATOR).filter((userId) => userId !== '')
}

function writeUserIds(userIds: string[]): void {
  localStorage.setItem(REMINDED_USER_IDS_KEY, userIds.join(USER_ID_SEPARATOR))
  if (userIds.length === 0) localStorage.removeItem(REMINDED_USER_IDS_KEY)
  notifyStorageSubscribers()
}
