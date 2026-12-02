import { z } from 'zod'

const listIdSchema = z.guid()

export function parseListId(value: string): string | null {
  const parsed = listIdSchema.safeParse(value)
  return parsed.success ? parsed.data : null
}
