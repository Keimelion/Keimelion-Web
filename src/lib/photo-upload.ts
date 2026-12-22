import { ErrorCode } from '@keimelion/sdk/enums'
import { z } from 'zod'
import { hasErrorCode } from '@/lib/api-errors'
import type { MessageId } from '@/lib/i18n/messages'
import { translate } from '@/lib/i18n/translate'

export const MAX_PHOTO_BYTES = 10_000_000

const PHOTO_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const

export const PHOTO_ACCEPT = PHOTO_MIME_TYPES.join(',')

export const photoFileSchema = z
  .file()
  .mime([...PHOTO_MIME_TYPES], { error: () => translate('common.photo.invalid_type') })
  .max(MAX_PHOTO_BYTES, { error: () => translate('common.photo.too_large') })

export function resolvePhotoErrorId(error: unknown): MessageId | null {
  if (hasErrorCode(error, ErrorCode.INVALID_IMAGE)) return 'common.photo.invalid_type'
  if (hasErrorCode(error, ErrorCode.INVALID_IMAGE_TYPE)) return 'common.photo.invalid_type'
  if (hasErrorCode(error, ErrorCode.PAYLOAD_TOO_LARGE)) return 'common.photo.too_large'
  return null
}
