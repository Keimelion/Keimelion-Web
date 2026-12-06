import { ApiError, ClientErrorCode } from '@keimelion/sdk/client'
import { ErrorCode } from '@keimelion/sdk/enums'
import { MAX_LIST_TITLE_LENGTH } from '@keimelion/sdk/schemas'
import { AUTH_FORM_ROOT_ERROR, findRejectedField } from '@/features/auth/auth-form-errors'
import type { AuthFormError } from '@/features/auth/auth-form-errors'
import type { DuplicateListFormInput } from '@/features/lists/lists.input-schemas'
import { translate } from '@/lib/i18n/translate'
import type { MessageId } from '@/lib/i18n/messages'
import type { TranslateFn } from '@/lib/i18n/use-translate'

type DuplicateListFormField = keyof DuplicateListFormInput

const DUPLICATE_LIST_FORM_FIELDS: readonly DuplicateListFormField[] = ['title']

export function buildCopyTitle(title: string, t: TranslateFn): string {
  const suffixLength = t('lists.duplicate.copy_title', { title: '' }).length
  const titleRoom = MAX_LIST_TITLE_LENGTH - suffixLength
  return t('lists.duplicate.copy_title', { title: shortenWithinLength(title, titleRoom).trimEnd() })
}

function shortenWithinLength(text: string, maxLength: number): string {
  const characters = Array.from(text)
  const firstOverflowIndex = characters.findIndex(
    (_, index) => characters.slice(0, index + 1).join('').length > maxLength,
  )
  if (firstOverflowIndex === -1) return text
  return characters.slice(0, firstOverflowIndex).join('')
}

export function resolveDuplicateListErrorId(error: Error): MessageId {
  if (!(error instanceof ApiError)) return 'lists.duplicate.error_unexpected'
  switch (error.code) {
    case ErrorCode.NOT_FOUND:
      return 'lists.duplicate.error_not_found'
    case ErrorCode.RATE_LIMIT_EXCEEDED:
      return 'lists.duplicate.error_rate_limit'
    case ClientErrorCode.NETWORK_ERROR:
    case ClientErrorCode.TIMEOUT:
      return 'lists.duplicate.error_connection'
    default:
      return 'lists.duplicate.error_unexpected'
  }
}

export function resolveDuplicateListFormError(error: Error): AuthFormError<DuplicateListFormField> {
  const rejectedField = findRejectedField(error, DUPLICATE_LIST_FORM_FIELDS)
  if (rejectedField !== null) {
    return { field: rejectedField, message: translate('lists.form.title_invalid') }
  }
  return { field: AUTH_FORM_ROOT_ERROR, message: translate(resolveDuplicateListErrorId(error)) }
}
