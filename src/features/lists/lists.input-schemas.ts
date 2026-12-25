import {
  MAX_LIST_DESCRIPTION_LENGTH,
  MAX_LIST_EVENT_DATE,
  MAX_LIST_PERSONAL_NOTE_LENGTH,
  MAX_LIST_TITLE_LENGTH,
  MAX_TAG_NAME_LENGTH,
  MAX_TAGS_PER_RESOURCE,
  MIN_LIST_EVENT_DATE,
} from '@keimelion/sdk/schemas'
import { z } from 'zod'
import { translate } from '@/lib/i18n/translate'

const guidParamSchema = z.guid()

export function parseCreatedListId(value: string | null): string | null {
  return parseGuidParam(value)
}

export function parseNewListOccasionTypeId(value: string | null): string | null {
  return parseGuidParam(value)
}

function parseGuidParam(value: string | null): string | null {
  const parsed = guidParamSchema.safeParse(value)
  return parsed.success ? parsed.data : null
}

const CALENDAR_DATE_LENGTH = 10

export function toListEventDate(calendarDate: Date): string {
  return calendarDate.toISOString().slice(0, CALENDAR_DATE_LENGTH)
}

function isWithinEventDateRange(calendarDate: Date): boolean {
  const eventDate = toListEventDate(calendarDate)
  return eventDate >= MIN_LIST_EVENT_DATE && eventDate <= MAX_LIST_EVENT_DATE
}

export const listFormInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { error: () => translate('lists.form.title_required') })
    .max(MAX_LIST_TITLE_LENGTH, {
      error: () => translate('lists.form.title_too_long', { max: MAX_LIST_TITLE_LENGTH }),
    }),
  occasionTypeId: z.guid().nullable(),
  eventDate: z
    .date()
    .refine(isWithinEventDateRange, { error: () => translate('lists.form.date_out_of_range') })
    .nullable(),
  tags: z.array(z.string().trim().min(1).max(MAX_TAG_NAME_LENGTH)).max(MAX_TAGS_PER_RESOURCE, {
    error: () => translate('lists.form.tags_too_many', { max: MAX_TAGS_PER_RESOURCE }),
  }),
  description: z
    .string()
    .trim()
    .max(MAX_LIST_DESCRIPTION_LENGTH, {
      error: () =>
        translate('lists.form.description_too_long', { max: MAX_LIST_DESCRIPTION_LENGTH }),
    }),
  personalNote: z
    .string()
    .trim()
    .max(MAX_LIST_PERSONAL_NOTE_LENGTH, {
      error: () =>
        translate('lists.form.personal_note_too_long', { max: MAX_LIST_PERSONAL_NOTE_LENGTH }),
    }),
})

export type ListFormInput = z.infer<typeof listFormInputSchema>
