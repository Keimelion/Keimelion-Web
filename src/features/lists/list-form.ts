import { ErrorCode } from '@keimelion/sdk/enums'
import type {
  ListDetailParsed,
  ListsCreateRequestInput,
  ListsUpdateRequestInput,
} from '@keimelion/sdk/schemas'
import {
  AUTH_FORM_ROOT_ERROR,
  findRejectedField,
  resolveRequestErrorId,
} from '@/features/auth/auth-form-errors'
import type { AuthFormError } from '@/features/auth/auth-form-errors'
import { REMOVED_COVER, toListEventDate } from '@/features/lists/lists.input-schemas'
import type { ListFormInput } from '@/features/lists/lists.input-schemas'
import { hasErrorCode } from '@/lib/api-errors'
import { translate } from '@/lib/i18n/translate'
import type { MessageId } from '@/lib/i18n/messages'
import { resolvePhotoErrorId } from '@/lib/photo-upload'

export const ListFormModes = {
  CREATE: 'create',
  EDIT: 'edit',
} as const

interface CreateListFormMode {
  type: typeof ListFormModes.CREATE
  occasionTypeId: string | null
  onCreated: (list: ListDetailParsed) => void
}

interface EditListFormMode {
  type: typeof ListFormModes.EDIT
  list: ListDetailParsed
  isOwner: boolean
  onSaved: () => void
  onDeleted: () => void
}

export type ListFormMode = CreateListFormMode | EditListFormMode

const LIST_FORM_FIELDS = [
  'title',
  'occasionTypeId',
  'eventDate',
  'tags',
  'description',
  'personalNote',
] as const

type ListFormField = (typeof LIST_FORM_FIELDS)[number]

const REJECTED_FIELD_MESSAGE_IDS: Readonly<Record<ListFormField, MessageId>> = {
  title: 'lists.form.title_invalid',
  occasionTypeId: 'lists.form.occasion_unavailable',
  eventDate: 'lists.form.date_out_of_range',
  tags: 'lists.form.tags_invalid',
  description: 'lists.form.description_invalid',
  personalNote: 'lists.form.personal_note_invalid',
}

const EMPTY_LIST_FORM: ListFormInput = {
  title: '',
  occasionTypeId: null,
  eventDate: null,
  tags: [],
  description: '',
  personalNote: '',
  coverChange: null,
}

export function buildListFormDefaults(mode: ListFormMode): ListFormInput {
  if (mode.type === ListFormModes.CREATE) {
    return { ...EMPTY_LIST_FORM, occasionTypeId: mode.occasionTypeId }
  }
  const { list } = mode
  return {
    title: list.title,
    occasionTypeId: list.occasionTypeId,
    eventDate: list.eventDate === null ? null : new Date(list.eventDate),
    tags: list.tags.map(({ name }) => name),
    description: list.description ?? '',
    personalNote: list.personalNote ?? '',
    coverChange: null,
  }
}

export function toCreateListRequest(values: ListFormInput): ListsCreateRequestInput {
  return {
    title: values.title,
    occasionTypeId: values.occasionTypeId,
    eventDate: values.eventDate === null ? null : toListEventDate(values.eventDate),
    tags: values.tags,
    description: values.description === '' ? null : values.description,
  }
}

export function toUpdateListRequest(
  values: ListFormInput,
  isOwner: boolean,
): ListsUpdateRequestInput {
  const { occasionTypeId, eventDate, ...editorChanges } = toCreateListRequest(values)
  if (!isOwner) return editorChanges
  const personalNote = values.personalNote === '' ? null : values.personalNote
  const ownerChanges = { ...editorChanges, occasionTypeId, eventDate, personalNote }
  if (values.coverChange !== REMOVED_COVER) return ownerChanges
  return { ...ownerChanges, clearCoverImage: true }
}

export function pickNewCoverImage({ coverChange }: ListFormInput): File | null {
  return coverChange === REMOVED_COVER ? null : coverChange
}

export function resolveListFormError(error: unknown): AuthFormError<ListFormField | 'coverChange'> {
  const photoErrorId = resolvePhotoErrorId(error)
  if (photoErrorId !== null) return { field: 'coverChange', message: translate(photoErrorId) }
  const rejectedField = findRejectedField(error, LIST_FORM_FIELDS)
  if (rejectedField !== null) {
    return { field: rejectedField, message: translate(REJECTED_FIELD_MESSAGE_IDS[rejectedField]) }
  }
  if (hasErrorCode(error, ErrorCode.TAG_INVALID_NAME)) {
    return { field: 'tags', message: translate('lists.form.tags_invalid') }
  }
  if (hasErrorCode(error, ErrorCode.FORBIDDEN)) {
    return { field: AUTH_FORM_ROOT_ERROR, message: translate('lists.form.error_forbidden') }
  }
  if (hasErrorCode(error, ErrorCode.NOT_FOUND)) {
    return { field: AUTH_FORM_ROOT_ERROR, message: translate('lists.form.error_not_found') }
  }
  return { field: AUTH_FORM_ROOT_ERROR, message: translate(resolveRequestErrorId(error)) }
}
