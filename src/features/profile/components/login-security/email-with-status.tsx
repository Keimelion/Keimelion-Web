'use client'

import { CheckIcon, CloseIcon } from '@/components/icons'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

interface EmailWithStatusProps {
  email: string
  isConfirmed: boolean
}

export function EmailWithStatus({ email, isConfirmed }: EmailWithStatusProps): React.JSX.Element {
  const t = useTranslate()
  const Icon = isConfirmed ? CheckIcon : CloseIcon
  return (
    <span>
      {email}
      <span
        className={cn(
          'relative -top-1.5 ml-0.5 inline-flex size-3 items-center justify-center rounded-pill align-middle',
          isConfirmed ? 'bg-success text-on-success' : 'bg-warning text-on-warning',
        )}
      >
        <Icon className="size-2" />
        <span className="sr-only">
          {t(isConfirmed ? 'profile.email.confirmed' : 'profile.email.unconfirmed')}
        </span>
      </span>
    </span>
  )
}
