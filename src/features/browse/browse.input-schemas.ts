import { z } from 'zod'

const addItemIdParamSchema = z.guid()

export function parseAddItemIdParam(value: string | null): string | null {
  const parsed = addItemIdParamSchema.safeParse(value)
  return parsed.success ? parsed.data : null
}
