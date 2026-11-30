'use client'

import { ApiError } from '@keimelion/sdk/client'
import { ErrorCode } from '@keimelion/sdk/enums'
import { useResendCooldown } from '@/features/auth/hooks/use-resend-cooldown'
import { useResendVerification } from '@/features/auth/hooks/use-resend-verification'
import type { MessageId } from '@/lib/i18n/messages'

interface ResendVerificationAction {
  resend: (email: string) => void
  isPending: boolean
  remainingSeconds: number
  outcomeId: MessageId | null
}

export function useResendVerificationAction(): ResendVerificationAction {
  const resendMutation = useResendVerification()
  const { remainingSeconds, startCooldown } = useResendCooldown()
  return {
    resend: (email) => {
      resendMutation.mutate({ email }, { onSuccess: startCooldown })
    },
    isPending: resendMutation.isPending,
    remainingSeconds,
    outcomeId: resolveOutcomeId(resendMutation.isSuccess, resendMutation.error),
  }
}

function resolveOutcomeId(isSuccess: boolean, error: Error | null): MessageId | null {
  if (isSuccess) return 'auth.resend_verification.sent'
  if (error === null) return null
  if (error instanceof ApiError && error.code === ErrorCode.RATE_LIMIT_EXCEEDED) {
    return 'auth.resend_verification.too_many_attempts'
  }
  return 'auth.resend_verification.failed'
}
