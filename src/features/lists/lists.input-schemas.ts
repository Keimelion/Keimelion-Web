import { z } from 'zod'

const createdListIdSchema = z.guid()

export function parseCreatedListId(value: string | null): string | null {
  const parsed = createdListIdSchema.safeParse(value)
  return parsed.success ? parsed.data : null
}
