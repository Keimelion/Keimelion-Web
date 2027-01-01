'use client'

import type { ExternalProvider } from '@keimelion/sdk/enums'
import { FeedbackIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { EXTERNAL_PROVIDER_DETAILS } from '@/features/auth/external-providers'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'

interface FailureMessageIds {
  title: MessageId
  description: MessageId
  action: MessageId
}

const ACCOUNT_IN_USE_MESSAGE_IDS: FailureMessageIds = {
  title: 'profile.linked_accounts.in_use_title',
  description: 'profile.linked_accounts.in_use_description',
  action: 'profile.linked_accounts.in_use_action',
}

const NO_ANSWER_MESSAGE_IDS: FailureMessageIds = {
  title: 'profile.linked_accounts.no_answer_title',
  description: 'profile.linked_accounts.no_answer_description',
  action: 'profile.linked_accounts.no_answer_action',
}

interface LinkFailureAlertProps {
  provider: ExternalProvider
  isAccountInUse: boolean
  isLeaving: boolean
  onRetry: () => void
}

export function LinkFailureAlert({
  provider,
  isAccountInUse,
  isLeaving,
  onRetry,
}: LinkFailureAlertProps): React.JSX.Element {
  const t = useTranslate()
  const { title, description, action } = isAccountInUse
    ? ACCOUNT_IN_USE_MESSAGE_IDS
    : NO_ANSWER_MESSAGE_IDS
  const values = { provider: EXTERNAL_PROVIDER_DETAILS[provider].name }
  return (
    <div
      role="alert"
      className="flex gap-[11px] rounded-[18px] bg-brand-soft px-4 py-[13px] text-[15px] leading-[21px] text-on-brand-soft lg:mt-4"
    >
      <FeedbackIcon className="mt-px" />
      <div className="flex min-w-0 flex-col items-start gap-1">
        <p className="font-bold">{t(title, values)}</p>
        <p>{t(description, values)}</p>
        <Button
          variant="ghost"
          size="sm"
          className="mt-2 text-on-brand-soft shadow-[inset_0_0_0_1.5px_currentColor] hover:bg-transparent hover:underline"
          isLoading={isLeaving}
          onClick={onRetry}
        >
          {t(action)}
        </Button>
      </div>
    </div>
  )
}
