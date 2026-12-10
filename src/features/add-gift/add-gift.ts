import { ErrorCode, SupportedCurrencies } from '@keimelion/sdk/enums'
import type { SupportedCurrency } from '@keimelion/sdk/enums'
import { listItemAlreadyExistsMetadataSchema } from '@keimelion/sdk/schemas'
import type {
  ListItemAlreadyExistsMetadataParsed,
  ListsAddProductRequestInput,
  ListsAddProductRequestParsed,
} from '@keimelion/sdk/schemas'
import {
  AUTH_FORM_ROOT_ERROR,
  findRejectedField,
  resolveRequestErrorId,
} from '@/features/auth/auth-form-errors'
import type { AuthFormError } from '@/features/auth/auth-form-errors'
import { MIN_QUANTITY_DESIRED, parseProductUrl } from '@/features/add-gift/add-gift.input-schemas'
import type { GiftFormOutput, GiftFormValues } from '@/features/add-gift/add-gift.input-schemas'
import type { ListItemChanges } from '@/features/item-sheet/item-sheet'
import type { PublicListItem } from '@/features/public-list/public-list'
import { hasErrorCode } from '@/lib/api-errors'
import { translate } from '@/lib/i18n/translate'
import type { MessageId } from '@/lib/i18n/messages'

export type ItemDraft = ListsAddProductRequestParsed

export type AlreadyInList = ListItemAlreadyExistsMetadataParsed

export interface AlreadyInListMatch {
  existing: AlreadyInList
  name: string
  requestedQuantity: number
}

export const AddGiftIntents = {
  DEFAULT: 'default',
  LINK: 'link',
} as const

export type AddGiftIntent =
  { type: typeof AddGiftIntents.DEFAULT } | { type: typeof AddGiftIntents.LINK; sourceUrl: string }

export const DEFAULT_ADD_GIFT_INTENT: AddGiftIntent = { type: AddGiftIntents.DEFAULT }

export function readIntentLink(intent: AddGiftIntent): string | null {
  return intent.type === AddGiftIntents.LINK ? intent.sourceUrl : null
}

const WWW_PREFIX = 'www.'

export function isUnreadableDraft(draft: ItemDraft, sourceUrl: string): boolean {
  if (draft.imageUrl !== undefined || draft.price !== undefined) return false
  const host = new URL(draft.sourceUrl ?? sourceUrl).hostname
  return [host, host.replace(WWW_PREFIX, '')].includes(draft.name)
}

export function getShopHost(sourceUrl: string): string {
  return new URL(sourceUrl).hostname.replace(WWW_PREFIX, '')
}

export const GiftFormModes = {
  CREATE: 'create',
  EDIT: 'edit',
} as const

export type GiftFormMode =
  | {
      type: typeof GiftFormModes.CREATE
      initialLink: string | null
      onAlreadyInList: (match: AlreadyInListMatch) => void
    }
  | { type: typeof GiftFormModes.EDIT; listItem: PublicListItem; onRemove: () => void }

export function buildGiftFormDefaults(
  mode: GiftFormMode,
  defaultCurrency: SupportedCurrency,
): GiftFormValues {
  if (mode.type === GiftFormModes.CREATE) return { ...EMPTY_GIFT_FORM, currency: defaultCurrency }
  const { listItem } = mode
  return {
    ...EMPTY_GIFT_FORM,
    currency: defaultCurrency,
    name: listItem.name,
    quantityDesired: listItem.quantityDesired,
    creatorNote: listItem.creatorNote ?? '',
    sourceUrl: listItem.customUrl ?? '',
  }
}

export const FilledFields = {
  PHOTO: 'photo',
  NAME: 'name',
  PRICE: 'price',
  CATEGORIES: 'categories',
  TAGS: 'tags',
  DESCRIPTION: 'description',
} as const

export type FilledField = (typeof FilledFields)[keyof typeof FilledFields]

export function listFilledFields(draft: ItemDraft): readonly FilledField[] {
  const filled: Record<FilledField, boolean> = {
    photo: (draft.imageUrl ?? null) !== null,
    name: draft.name !== '',
    price: (draft.price ?? null) !== null,
    categories: (draft.categories ?? []).length > 0,
    tags: (draft.tags ?? []).length > 0,
    description: (draft.description ?? '') !== '',
  }
  return Object.values(FilledFields).filter((field) => filled[field])
}

export function fillFromDraft(values: GiftFormValues, draft: ItemDraft): GiftFormValues {
  return {
    ...values,
    name: draft.name,
    price: draft.price ?? '',
    currency: draft.currency,
    sourceUrl: draft.sourceUrl ?? values.sourceUrl,
    imageUrl: draft.imageUrl ?? null,
    photo: null,
    gtin: draft.gtin ?? null,
    categories: draft.categories ?? [],
    tags: draft.tags ?? [],
    description: draft.description ?? '',
  }
}

const EMPTY_GIFT_FORM: GiftFormValues = {
  name: '',
  price: '',
  currency: SupportedCurrencies.EUR,
  sourceUrl: '',
  imageUrl: null,
  photo: null,
  gtin: null,
  quantityDesired: MIN_QUANTITY_DESIRED,
  categories: [],
  tags: [],
  description: '',
  creatorNote: '',
}

export interface AddGiftRequest {
  product: ListsAddProductRequestInput
  photo: File | null
}

export function toAddGiftRequest(values: GiftFormOutput): AddGiftRequest {
  const product: ListsAddProductRequestInput = {
    name: values.name,
    currency: values.currency,
    quantityDesired: values.quantityDesired,
    creatorNote: values.creatorNote === '' ? null : values.creatorNote,
    ...(values.price === '' ? {} : { price: values.price }),
    ...(values.sourceUrl === '' ? {} : { sourceUrl: values.sourceUrl }),
    ...(values.imageUrl === null || values.photo !== null ? {} : { imageUrl: values.imageUrl }),
    ...(values.gtin === null ? {} : { gtin: values.gtin }),
    ...(values.description === '' ? {} : { description: values.description }),
    ...(values.tags.length === 0 ? {} : { tags: values.tags }),
    ...(values.categories.length === 0 ? {} : { categories: values.categories }),
  }
  return { product, photo: values.photo }
}

export function toListItemChanges(
  values: GiftFormOutput,
  listItem: PublicListItem,
): ListItemChanges {
  return {
    customName: values.name === listItem.item.name ? null : values.name,
    quantityDesired: values.quantityDesired,
    creatorNote: values.creatorNote === '' ? null : values.creatorNote,
    customUrl: parseProductUrl(values.sourceUrl),
  }
}

export function readAlreadyInList(error: unknown): AlreadyInList | null {
  if (!hasErrorCode(error, ErrorCode.LIST_ITEM_ALREADY_EXISTS)) return null
  const parsed = listItemAlreadyExistsMetadataSchema.safeParse(error.metadata)
  return parsed.success ? parsed.data : null
}

const GIFT_FORM_FIELDS = [
  'name',
  'price',
  'sourceUrl',
  'categories',
  'tags',
  'description',
  'creatorNote',
] as const

type GiftFormField = (typeof GIFT_FORM_FIELDS)[number] | 'photo'

const REJECTED_FIELD_MESSAGE_IDS: Readonly<Record<(typeof GIFT_FORM_FIELDS)[number], MessageId>> = {
  name: 'add_gift.form.name_required',
  price: 'add_gift.form.price_invalid',
  sourceUrl: 'add_gift.link.invalid',
  categories: 'add_gift.details.categories_invalid',
  tags: 'add_gift.details.tags_invalid',
  description: 'add_gift.details.description_invalid',
  creatorNote: 'add_gift.form.note_invalid',
}

export function resolveGiftFormError(error: unknown): AuthFormError<GiftFormField> {
  const rejectedField = findRejectedField(error, GIFT_FORM_FIELDS)
  if (rejectedField !== null) {
    return { field: rejectedField, message: translate(REJECTED_FIELD_MESSAGE_IDS[rejectedField]) }
  }
  if (hasErrorCode(error, ErrorCode.CATEGORY_NOT_FOUND)) {
    return { field: 'categories', message: translate('add_gift.details.categories_invalid') }
  }
  if (hasErrorCode(error, ErrorCode.INVALID_IMAGE)) {
    return { field: 'photo', message: translate('add_gift.photo.invalid_type') }
  }
  if (hasErrorCode(error, ErrorCode.INVALID_IMAGE_TYPE)) {
    return { field: 'photo', message: translate('add_gift.photo.invalid_type') }
  }
  if (hasErrorCode(error, ErrorCode.PAYLOAD_TOO_LARGE)) {
    return { field: 'photo', message: translate('add_gift.photo.too_large') }
  }
  if (hasErrorCode(error, ErrorCode.TAG_INVALID_NAME)) {
    return { field: 'tags', message: translate('add_gift.details.tags_invalid') }
  }
  if (hasErrorCode(error, ErrorCode.FORBIDDEN)) {
    return { field: AUTH_FORM_ROOT_ERROR, message: translate('add_gift.errors.forbidden') }
  }
  if (hasErrorCode(error, ErrorCode.NOT_FOUND)) {
    return { field: AUTH_FORM_ROOT_ERROR, message: translate('add_gift.errors.not_found') }
  }
  return { field: AUTH_FORM_ROOT_ERROR, message: translate(resolveRequestErrorId(error)) }
}
