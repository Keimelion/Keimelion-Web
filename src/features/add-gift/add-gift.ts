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
import { MIN_QUANTITY_DESIRED } from '@/features/add-gift/add-gift.input-schemas'
import type { GiftFormOutput, GiftFormValues } from '@/features/add-gift/add-gift.input-schemas'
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
  BY_HAND: 'by-hand',
  LINK: 'link',
} as const

export type AddGiftIntent =
  | { type: typeof AddGiftIntents.DEFAULT }
  | { type: typeof AddGiftIntents.BY_HAND }
  | { type: typeof AddGiftIntents.LINK; sourceUrl: string }

export const DEFAULT_ADD_GIFT_INTENT: AddGiftIntent = { type: AddGiftIntents.DEFAULT }

export const BY_HAND_ADD_GIFT_INTENT: AddGiftIntent = { type: AddGiftIntents.BY_HAND }

export const AddGiftSteps = {
  CHOOSE: 'choose',
  LINK: 'link',
  READING: 'reading',
  PREVIEW: 'preview',
  BY_HAND: 'by-hand',
  ALREADY_IN_LIST: 'already-in-list',
} as const

export type AddGiftStep =
  | { type: typeof AddGiftSteps.CHOOSE }
  | { type: typeof AddGiftSteps.LINK }
  | { type: typeof AddGiftSteps.READING; sourceUrl: string }
  | { type: typeof AddGiftSteps.PREVIEW; draft: ItemDraft }
  | { type: typeof AddGiftSteps.BY_HAND; sourceUrl: string | null; hasReadFailed: boolean }
  | ({ type: typeof AddGiftSteps.ALREADY_IN_LIST } & AlreadyInListMatch)

export const AddGiftTabs = {
  LINK: 'link',
  BY_HAND: 'by-hand',
} as const

export type AddGiftTab = (typeof AddGiftTabs)[keyof typeof AddGiftTabs]

export function resolveInitialStep(intent: AddGiftIntent, isDesktop: boolean): AddGiftStep {
  if (intent.type === AddGiftIntents.LINK)
    return { type: AddGiftSteps.READING, sourceUrl: intent.sourceUrl }
  if (intent.type === AddGiftIntents.BY_HAND) {
    return { type: AddGiftSteps.BY_HAND, sourceUrl: null, hasReadFailed: false }
  }
  return isDesktop ? { type: AddGiftSteps.LINK } : { type: AddGiftSteps.CHOOSE }
}

export function resolveStepTab(step: AddGiftStep): AddGiftTab | null {
  switch (step.type) {
    case AddGiftSteps.LINK:
    case AddGiftSteps.READING:
    case AddGiftSteps.PREVIEW:
      return AddGiftTabs.LINK
    case AddGiftSteps.BY_HAND:
      return AddGiftTabs.BY_HAND
    default:
      return null
  }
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
  LINK: 'link',
  BY_HAND: 'by-hand',
} as const

export type GiftFormMode =
  | { type: typeof GiftFormModes.LINK; draft: ItemDraft }
  | { type: typeof GiftFormModes.BY_HAND; sourceUrl: string | null; hasReadFailed: boolean }

export function buildGiftFormDefaults(
  mode: GiftFormMode,
  defaultCurrency: SupportedCurrency,
): GiftFormValues {
  if (mode.type === GiftFormModes.BY_HAND) {
    return { ...EMPTY_GIFT_FORM, currency: defaultCurrency, sourceUrl: mode.sourceUrl ?? '' }
  }
  const { draft } = mode
  return {
    ...EMPTY_GIFT_FORM,
    name: draft.name,
    price: draft.price ?? '',
    currency: draft.currency,
    sourceUrl: draft.sourceUrl ?? '',
    imageUrl: draft.imageUrl ?? null,
    gtin: draft.gtin ?? null,
    quantityDesired: draft.quantityDesired ?? MIN_QUANTITY_DESIRED,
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
