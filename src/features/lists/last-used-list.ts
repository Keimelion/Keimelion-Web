import { z } from 'zod'
import { notifyStorageSubscribers } from '@/lib/subscribe-to-storage'

const LAST_USED_LIST_KEY_PREFIX = 'keimelion_last_used_list:'

const lastUsedListIdSchema = z.guid()

export function readLastUsedListId(userId: string): string | null {
  try {
    const parsed = lastUsedListIdSchema.safeParse(
      localStorage.getItem(buildLastUsedListKey(userId)),
    )
    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
}

export function rememberLastUsedList(userId: string, listId: string): void {
  if (readLastUsedListId(userId) === listId) return
  try {
    localStorage.setItem(buildLastUsedListKey(userId), listId)
  } catch (error) {
    if (!(error instanceof DOMException)) throw error
    return
  }
  notifyStorageSubscribers()
}

function buildLastUsedListKey(userId: string): string {
  return `${LAST_USED_LIST_KEY_PREFIX}${userId}`
}
