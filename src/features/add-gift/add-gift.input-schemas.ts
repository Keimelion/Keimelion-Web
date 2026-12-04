import { SupportedCurrencies } from '@keimelion/sdk/enums'
import {
  itemSourcePriceSchema,
  itemSourceUrlSchema,
  MAX_CATEGORIES_PER_ITEM,
  MAX_CREATOR_NOTE_LENGTH,
  MAX_ITEM_DESCRIPTION_LENGTH,
  MAX_ITEM_NAME_LENGTH,
  MAX_QUANTITY_DESIRED,
  MAX_TAG_NAME_LENGTH,
  MAX_TAGS_PER_RESOURCE,
} from '@keimelion/sdk/schemas'
import { z } from 'zod'
import { translate } from '@/lib/i18n/translate'

export const MIN_QUANTITY_DESIRED = 1

export const MAX_PHOTO_BYTES = 10_000_000

export const PHOTO_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const

const HTTPS_PREFIX = 'https://'
const INSECURE_PREFIX_PATTERN = /^http:\/\//i
const SCHEME_PATTERN = /^[a-z][a-z\d+.-]*:/i
const PASTED_LINK_PATTERN = /^https?:\/\/\S+$/i
const DECIMAL_COMMA_PATTERN = /,/g
const HOST_DOT = '.'

export function parseProductUrl(rawValue: string): string | null {
  const trimmed = rawValue.trim()
  if (trimmed === '') return null
  const withScheme = SCHEME_PATTERN.test(trimmed) ? trimmed : `${HTTPS_PREFIX}${trimmed}`
  const secured = withScheme.replace(INSECURE_PREFIX_PATTERN, HTTPS_PREFIX)
  const parsed = itemSourceUrlSchema.safeParse(secured)
  if (!parsed.success || !new URL(parsed.data).hostname.includes(HOST_DOT)) return null
  return parsed.data
}

export function parsePastedProductUrl(text: string): string | null {
  const trimmed = text.trim()
  if (!PASTED_LINK_PATTERN.test(trimmed)) return null
  return parseProductUrl(trimmed)
}

export const productUrlInputSchema = z.object({
  url: z.string().refine((value) => parseProductUrl(value) !== null, {
    error: () => translate('add_gift.link.invalid'),
  }),
})

export type ProductUrlInput = z.infer<typeof productUrlInputSchema>

const priceSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(DECIMAL_COMMA_PATTERN, '.'))
  .refine((value) => value === '' || itemSourcePriceSchema.safeParse(value).success, {
    error: () => translate('add_gift.form.price_invalid'),
  })

export const optionalProductUrlSchema = z
  .string()
  .trim()
  .refine((value) => value === '' || parseProductUrl(value) !== null, {
    error: () => translate('add_gift.link.invalid'),
  })

const photoSchema = z
  .file()
  .mime([...PHOTO_MIME_TYPES], { error: () => translate('add_gift.photo.invalid_type') })
  .max(MAX_PHOTO_BYTES, { error: () => translate('add_gift.photo.too_large') })
  .nullable()

export const giftNameSchema = z
  .string()
  .trim()
  .min(1, { error: () => translate('add_gift.form.name_required') })
  .max(MAX_ITEM_NAME_LENGTH, {
    error: () => translate('add_gift.form.name_too_long', { max: MAX_ITEM_NAME_LENGTH }),
  })

export const creatorNoteSchema = z
  .string()
  .trim()
  .max(MAX_CREATOR_NOTE_LENGTH, {
    error: () => translate('add_gift.form.note_too_long', { max: MAX_CREATOR_NOTE_LENGTH }),
  })

export const giftFormInputSchema = z.object({
  name: giftNameSchema,
  price: priceSchema,
  currency: z.enum(SupportedCurrencies),
  sourceUrl: optionalProductUrlSchema,
  imageUrl: z.string().nullable(),
  photo: photoSchema,
  gtin: z.string().nullable(),
  quantityDesired: z.number().int().min(MIN_QUANTITY_DESIRED).max(MAX_QUANTITY_DESIRED),
  categories: z.array(z.guid()).max(MAX_CATEGORIES_PER_ITEM),
  tags: z.array(z.string().trim().min(1).max(MAX_TAG_NAME_LENGTH)).max(MAX_TAGS_PER_RESOURCE, {
    error: () => translate('add_gift.details.tags_too_many', { max: MAX_TAGS_PER_RESOURCE }),
  }),
  description: z
    .string()
    .trim()
    .max(MAX_ITEM_DESCRIPTION_LENGTH, {
      error: () =>
        translate('add_gift.details.description_too_long', { max: MAX_ITEM_DESCRIPTION_LENGTH }),
    }),
  creatorNote: creatorNoteSchema,
})

export type GiftFormValues = z.input<typeof giftFormInputSchema>

export type GiftFormOutput = z.output<typeof giftFormInputSchema>
