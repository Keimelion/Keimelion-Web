'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { ErrorCode } from '@keimelion/sdk/enums'
import { clearSession } from '@/data-access/_shared/auth-storage'
import { confirmEmailChange } from '@/data-access/users/users.api'
import { resolveRequestErrorId } from '@/features/auth/auth-form-errors'
import { parseEmailChangeToken } from '@/features/auth/auth.input-schemas'
import { hasErrorCode } from '@/lib/api-errors'
import type { MessageId } from '@/lib/i18n/messages'
import { takeUrlFragment } from '@/lib/url-fragment'

export const EmailChangeStatuses = {
  TO_CONFIRM: 'to_confirm',
  CHANGED: 'changed',
  INVALID_LINK: 'invalid_link',
  ADDRESS_TAKEN: 'address_taken',
} as const

export type EmailChangeStatus = (typeof EmailChangeStatuses)[keyof typeof EmailChangeStatuses]

interface EmailChangeLink {
  status: EmailChangeStatus
  errorId: MessageId | null
  isPending: boolean
  confirm: () => void
}

interface LinkToken {
  isRead: boolean
  token: string | null
}

const UNREAD_TOKEN: LinkToken = { isRead: false, token: null }

export function useEmailChangeLink(): EmailChangeLink {
  const queryClient = useQueryClient()
  const { isRead, token } = useLinkToken()
  const confirmation = useMutation({
    mutationFn: confirmEmailChange,
    meta: { silent: true },
    onSuccess: () => {
      clearSession()
      queryClient.clear()
    },
  })
  const status = resolveStatus({
    isTokenMissing: isRead && token === null,
    isSuccess: confirmation.isSuccess,
    error: confirmation.error,
  })
  const hasRetryableError = confirmation.error !== null && status === EmailChangeStatuses.TO_CONFIRM
  return {
    status,
    errorId: hasRetryableError ? resolveRequestErrorId(confirmation.error) : null,
    isPending: !isRead || confirmation.isPending,
    confirm: () => {
      if (token !== null) confirmation.mutate({ token })
    },
  }
}

function useLinkToken(): LinkToken {
  const [linkToken, setLinkToken] = useState<LinkToken>(UNREAD_TOKEN)
  const hasReadUrlRef = useRef(false)

  useEffect(() => {
    if (hasReadUrlRef.current) return
    hasReadUrlRef.current = true
    setLinkToken({ isRead: true, token: parseEmailChangeToken(takeUrlFragment()) })
  }, [])

  return linkToken
}

interface ConfirmationState {
  isTokenMissing: boolean
  isSuccess: boolean
  error: Error | null
}

function resolveStatus({ isTokenMissing, isSuccess, error }: ConfirmationState): EmailChangeStatus {
  if (isSuccess) return EmailChangeStatuses.CHANGED
  if (isTokenMissing || hasErrorCode(error, ErrorCode.INVALID_EMAIL_CHANGE_TOKEN)) {
    return EmailChangeStatuses.INVALID_LINK
  }
  if (hasErrorCode(error, ErrorCode.CONFLICT)) return EmailChangeStatuses.ADDRESS_TAKEN
  return EmailChangeStatuses.TO_CONFIRM
}
